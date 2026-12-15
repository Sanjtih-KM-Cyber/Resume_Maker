import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

interface PdfLivePreviewProps {
  blob: Blob | null;
  /** Called with the measured page count every time a new document is rendered. */
  onPageCount?: (count: number) => void;
}

export const PdfLivePreview: React.FC<PdfLivePreviewProps> = ({ blob, onPageCount }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [numPages, setNumPages] = useState(0);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);

  // Keep the latest callback without re-running the load effect.
  const onPageCountRef = useRef(onPageCount);
  useEffect(() => {
    onPageCountRef.current = onPageCount;
  }, [onPageCount]);

  useEffect(() => {
    let isMounted = true;
    const loadPdf = async () => {
      if (!blob || !containerRef.current) return;
      try {
        setLoading(true);
        const arrayBuffer = await blob.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
        const pdf = await loadingTask.promise;
        if (!isMounted) return;
        setPdfDoc(pdf);
        setNumPages(pdf.numPages);
        // Report even when the count is unchanged: the caller needs to know
        // that a fresh measurement of the new document is available.
        onPageCountRef.current?.(pdf.numPages);
      } catch (err) {
        console.error('Error loading PDF:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadPdf();
    return () => {
      isMounted = false;
    };
  }, [blob]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full flex flex-col items-center p-4 md:p-8 bg-slate-100/70 dark:bg-black/10"
      style={{ height: '100%', overflowY: 'auto' }}
    >
      {/* Only on the first load: re-renders keep the previous page visible
          instead of flashing a spinner over it. */}
      {loading && !pdfDoc && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/40 dark:bg-black/30 z-10">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {/* Keyed off the rendered document, not the blob: BlobProvider emits null
          while rebuilding, and that must not unmount the pages. */}
      {numPages === 0 ? (
        <div className="text-slate-500 my-auto">Generating Preview...</div>
      ) : (
        <div className="flex flex-col gap-8 w-full max-w-4xl items-center pb-20">
          {Array.from({ length: numPages }, (_, i) => (
            <PdfPage key={i + 1} pageNumber={i + 1} pdfDoc={pdfDoc} containerRef={containerRef} />
          ))}
        </div>
      )}
    </div>
  );
};

interface PdfPageProps {
  pageNumber: number;
  pdfDoc: pdfjsLib.PDFDocumentProxy | null;
  containerRef: React.RefObject<HTMLDivElement>;
}

/**
 * Renders one page. The canvas is only created once the page scrolls near the
 * viewport, so long documents don't rasterize everything up front.
 */
const PdfPage: React.FC<PdfPageProps> = ({ pageNumber, pdfDoc, containerRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [slotWidth, setSlotWidth] = useState(0);

  // The canvas must match its slot exactly, or the browser rescales it (blur).
  useEffect(() => {
    const node = wrapperRef.current;
    if (!node) return;

    const observer = new ResizeObserver((entries) => {
      const next = Math.floor(entries[0].contentRect.width);
      setSlotWidth((prev) => (Math.abs(prev - next) > 1 ? next : prev));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (visible) return;
    const node = wrapperRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setVisible(true);
      },
      { root: containerRef.current, rootMargin: '600px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, containerRef]);

  useEffect(() => {
    if (!visible || !pdfDoc || !canvasRef.current || !containerRef.current) return;

    let renderTask: pdfjsLib.RenderTask | null = null;
    let isMounted = true;

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (!isMounted) return;

        // Measure the page slot itself. Using the padded container width made
        // the canvas wider than its parent, so the browser scaled it down (blur).
        const availableWidth =
          slotWidth || wrapperRef.current?.clientWidth || containerRef.current!.clientWidth;
        const viewportUnscaled = page.getViewport({ scale: 1 });
        const scale = availableWidth / viewportUnscaled.width;

        const viewport = page.getViewport({ scale: scale > 0 ? scale : 1 });

        const canvas = canvasRef.current!;
        const context = canvas.getContext('2d');
        if (!context) return;

        const outputScale = window.devicePixelRatio || 1;
        const targetWidth = Math.floor(viewport.width * outputScale);
        const targetHeight = Math.floor(viewport.height * outputScale);

        // Assigning width/height clears the canvas (visible flash). Only do it
        // when the size actually changes.
        if (canvas.width !== targetWidth) canvas.width = targetWidth;
        if (canvas.height !== targetHeight) canvas.height = targetHeight;
        canvas.style.width = Math.floor(viewport.width) + 'px';
        canvas.style.height = Math.floor(viewport.height) + 'px';

        const transform =
          outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined;

        const renderContext: Parameters<typeof page.render>[0] = {
          canvas,
          canvasContext: context,
          viewport,
          ...(transform ? { transform } : {}),
        };

        renderTask = page.render(renderContext);
        await renderTask.promise;
      } catch (err) {
        if ((err as Error).name !== 'RenderingCancelledException') {
          console.error('Error rendering PDF page:', err);
        }
      }
    };

    renderPage();
    return () => {
      isMounted = false;
      if (renderTask) renderTask.cancel();
    };
  }, [visible, pdfDoc, pageNumber, containerRef, slotWidth]);

  return (
    <div ref={wrapperRef} className="w-full flex justify-center">
      {visible ? (
        <canvas ref={canvasRef} className="bg-white max-w-full" />
      ) : (
        <div
          className="w-full max-w-[816px] aspect-[210/297] bg-white"
          aria-hidden="true"
        />
      )}
    </div>
  );
};

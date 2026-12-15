import { useMemo } from 'react';
import { BlobProvider } from '@react-pdf/renderer';
import type { ResumeData } from '../../shared/resume';
import { ResumeDocument } from '../utils/pdfTemplates';
import { PdfLivePreview } from './PdfLivePreview';

interface PdfPreviewPanelProps {
  data: ResumeData;
  templateId: string;
  fontFamily?: string;
  /** Bumped when a font finishes registering, to force a re-render. */
  fontVersion?: number;
  onPageCount?: (count: number) => void;
}

/**
 * Owns the heavy react-pdf dependency. Loaded lazily so the editor shell stays
 * small; `PdfLivePreview` virtualizes page rendering.
 */
export const PdfPreviewPanel = ({ data, templateId, fontFamily, fontVersion, onPageCount }: PdfPreviewPanelProps) => {
  // BlobProvider regenerates the PDF whenever the document element identity
  // changes - so keep it stable across unrelated re-renders.
  const document = useMemo(() => {
    // fontVersion is a signal, not an input: it forces a rebuild once the font loads.
    void fontVersion;
    return <ResumeDocument data={data} templateId={templateId} fontFamily={fontFamily} />;
  }, [data, templateId, fontFamily, fontVersion]);

  return (
    <BlobProvider document={document}>
      {({ blob }) => <PdfLivePreview blob={blob} onPageCount={onPageCount} />}
    </BlobProvider>
  );
};

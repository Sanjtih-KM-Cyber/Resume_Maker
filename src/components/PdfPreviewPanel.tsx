import { BlobProvider } from '@react-pdf/renderer';
import type { ResumeData } from '../../shared/resume';
import { ResumeDocument } from '../utils/pdfTemplates';
import { PdfLivePreview } from './PdfLivePreview';

interface PdfPreviewPanelProps {
  data: ResumeData;
  templateId: string;
  onPageCount?: (count: number) => void;
}

/**
 * Owns the heavy react-pdf dependency. Loaded lazily so the editor shell stays
 * small; `PdfLivePreview` virtualizes page rendering.
 */
export const PdfPreviewPanel = ({ data, templateId, onPageCount }: PdfPreviewPanelProps) => (
  <BlobProvider document={<ResumeDocument data={data} templateId={templateId} />}>
    {({ blob }) => <PdfLivePreview blob={blob} onPageCount={onPageCount} />}
  </BlobProvider>
);

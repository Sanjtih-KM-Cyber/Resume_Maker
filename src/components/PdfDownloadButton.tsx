import { useMemo } from 'react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { Download } from 'lucide-react';
import type { ResumeData } from '../../shared/resume';
import { ResumeDocument } from '../utils/pdfTemplates';

interface PdfDownloadButtonProps {
  data: ResumeData;
  templateId: string;
  fileName: string;
  fontFamily?: string;
  fontVersion?: number;
}

export const PdfDownloadButton = ({ data, templateId, fileName, fontFamily, fontVersion }: PdfDownloadButtonProps) => {
  const document = useMemo(() => {
    void fontVersion; // rebuild once the font finishes loading
    return <ResumeDocument data={data} templateId={templateId} fontFamily={fontFamily} />;
  }, [data, templateId, fontFamily, fontVersion]);

  return (
    <PDFDownloadLink document={document} fileName={fileName} className="flex-1">
      {({ loading }) => (
        <button
          type="button"
          disabled={loading}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white dark:bg-indigo-600 dark:hover:bg-indigo-500 font-semibold shadow-lg py-3 rounded-xl flex items-center justify-center gap-2 transition-all h-full disabled:opacity-60 disabled:cursor-wait"
        >
          {loading ? (
            'Preparing PDF...'
          ) : (
            <>
              <Download className="w-5 h-5" />
              Download Final ATS PDF
            </>
          )}
        </button>
      )}
    </PDFDownloadLink>
  );
};

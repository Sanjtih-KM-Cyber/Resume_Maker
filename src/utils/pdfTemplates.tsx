import { Document } from '@react-pdf/renderer';
import type { ResumeData } from '../types';
import { resolveTemplate } from './templates/customTemplates';
import { LAYOUTS } from './templates/layouts';
import { resolveFontFamily } from './pdfFonts';

/**
 * Renders one resume with the selected template.
 * A template is just a layout + a theme from the catalog - there is no
 * per-template component to maintain.
 */
export const ResumeDocument = ({
  data,
  templateId,
  fontFamily,
}: {
  data: ResumeData;
  templateId: string;
  /** Optional body-font override (falls back safely when unavailable). */
  fontFamily?: string;
}) => {
  const definition = resolveTemplate(templateId);
  const Layout = LAYOUTS[definition.layout];

  const resolvedFont = fontFamily ? resolveFontFamily(fontFamily) : definition.theme.fontFamily;
  const theme =
    resolvedFont === definition.theme.fontFamily
      ? definition.theme
      : { ...definition.theme, fontFamily: resolvedFont as typeof definition.theme.fontFamily };

  return (
    <Document>
      <Layout data={data} theme={theme} />
    </Document>
  );
};

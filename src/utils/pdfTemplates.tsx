import { Document } from '@react-pdf/renderer';
import type { ResumeData } from '../types';
import { resolveTemplate } from './templates/customTemplates';
import { LAYOUTS } from './templates/layouts';

/**
 * Renders one resume with the selected template.
 * A template is just a layout + a theme from the catalog - there is no
 * per-template component to maintain.
 */
export const ResumeDocument = ({
  data,
  templateId,
}: {
  data: ResumeData;
  templateId: string;
}) => {
  const definition = resolveTemplate(templateId);
  const Layout = LAYOUTS[definition.layout];

  return (
    <Document>
      <Layout data={data} theme={definition.theme} />
    </Document>
  );
};

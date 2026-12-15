import { renderToBuffer } from '@react-pdf/renderer';
import { ResumeDocument } from '../src/utils/pdfTemplates';
import {
  findDuplicateTemplates,
  getTemplate,
  TEMPLATE_CATALOG,
  TEMPLATE_COUNT,
  TEMPLATE_GROUPS,
} from '../src/utils/templates/catalog';
import { LAYOUTS } from '../src/utils/templates/layouts';
import {
  CustomTemplateFileSchema,
  createCustomTemplate,
  resolveTemplate,
  setCustomTemplates,
} from '../src/utils/templates/customTemplates';
import type { TemplateId } from '../src/types';
import type { ResumeData } from '../shared/resume';

/**
 * Snapshot-style check for the template catalog:
 * - no duplicate layout+theme combinations
 * - every group is non-empty and every entry appears exactly once
 * - every template renders to a valid, non-empty PDF
 * - an unknown id falls back instead of producing a blank document
 */

const fixture: ResumeData = {
  contactInfo: {
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: '+44 20 5555 0100',
    location: 'London, UK',
    targetTitle: 'Staff Platform Engineer',
  },
  professionalSummary:
    'Platform engineer with 10 years of experience scaling distributed systems and leading cross-functional teams.',
  skills: {
    coreExpertise: ['Distributed Systems', 'Platform Strategy'],
    technicalTools: ['TypeScript', 'Go', 'Kubernetes', 'PostgreSQL'],
    methodologies: ['Agile', 'Incident Command', 'Design Reviews'],
  },
  workExperience: [
    {
      id: 'w1',
      company: 'Acme Corp',
      roleTitle: 'Senior Engineer',
      dates: 'Jan 2020 - Present',
      location: 'Remote',
      bullets: [
        'Cut p95 latency by 40% by redesigning the request pipeline for 12M daily requests.',
        'Led a team of 5 engineers and shipped 3 platform migrations with zero downtime.',
      ],
    },
    {
      id: 'w2',
      company: 'Old Co',
      roleTitle: 'Engineer',
      dates: '2016 - 2019',
      location: 'London',
      bullets: ['Built internal tooling used by 200 people.'],
    },
  ],
  education: [
    { institution: 'University of London', degree: 'BSc Computer Science', graduationYear: '2016' },
  ],
  certifications: ['AWS Solutions Architect'],
  projects: [{ title: 'Open Source Logger', description: 'A structured logging library with 2k stars.' }],
  languages: ['English', 'French'],
  preferences: { showPhoto: false, showCertifications: true, showProjects: true, showLanguages: true },
};

const countPages = (buffer: Buffer): number => {
  const text = buffer.toString('latin1');
  const pages = text.match(/\/Type\s*\/Page[^s]/g);
  return pages ? pages.length : 0;
};

export async function checkTemplates(): Promise<number> {
  let failures = 0;
  const check = (condition: boolean, message: string) => {
    if (condition) {
      console.log('ok -', message);
    } else {
      failures += 1;
      console.error('FAIL -', message);
    }
  };

  // Registry integrity.
  const duplicates = findDuplicateTemplates();
  check(duplicates.length === 0, `no duplicate layout+theme combos${duplicates.length ? ` (${duplicates.join('; ')})` : ''}`);

  const grouped = TEMPLATE_GROUPS.reduce((total, group) => total + group.templates.length, 0);
  check(grouped === TEMPLATE_COUNT, `every template belongs to exactly one group (${grouped}/${TEMPLATE_COUNT})`);
  check(TEMPLATE_GROUPS.every((group) => group.templates.length > 0), 'no empty groups');
  check(
    Object.values(TEMPLATE_CATALOG).every((definition) => Boolean(LAYOUTS[definition.layout])),
    'every template points at a real layout'
  );

  // Fallback for stale ids.
  check(getTemplate('does-not-exist' as TemplateId).name === getTemplate('reverse-chronological').name, 'unknown template id falls back to the default');

  // User-uploaded (custom) templates.
  check(
    !CustomTemplateFileSchema.safeParse({ name: '', layout: 'nope', accent: 'red', sidebar: 'blue' }).success,
    'invalid custom template spec is rejected'
  );

  const customSpec = CustomTemplateFileSchema.parse({
    name: 'Eval Custom',
    layout: 'sidebar',
    accent: '#0f766e',
    sidebar: '#f0fdfa',
  });
  const custom = createCustomTemplate(customSpec);
  setCustomTemplates([custom]);
  check(resolveTemplate(custom.id).name === 'Eval Custom', 'custom template resolves by id');

  try {
    const buffer = await renderToBuffer(<ResumeDocument data={fixture} templateId={custom.id} />);
    check(
      buffer.subarray(0, 5).toString() === '%PDF-' && countPages(buffer) >= 1,
      `custom template renders - ${countPages(buffer)} page(s)`
    );
  } catch (error) {
    failures += 1;
    console.error('FAIL - custom template threw:', error);
  }
  setCustomTemplates([]);

  // Render every template.
  const ids = Object.keys(TEMPLATE_CATALOG) as TemplateId[];
  for (const id of ids) {
    const definition = TEMPLATE_CATALOG[id];
    try {
      const buffer = await renderToBuffer(<ResumeDocument data={fixture} templateId={id} />);
      const validPdf = buffer.subarray(0, 5).toString() === '%PDF-';
      const pages = countPages(buffer);
      check(
        validPdf && buffer.length > 500 && pages >= 1,
        `${id} (${definition.layout}/${definition.theme.id}) renders - ${pages} page(s), ${Math.round(buffer.length / 1024)} KB`
      );
    } catch (error) {
      failures += 1;
      console.error(`FAIL - ${id} threw:`, error);
    }
  }

  return failures;
}

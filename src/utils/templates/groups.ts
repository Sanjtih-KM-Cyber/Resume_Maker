import type { TemplateLayoutId } from './types';

/** Structural families, in the order the picker shows them. */
export const LAYOUT_ORDER: TemplateLayoutId[] = [
  'classic',
  'banner',
  'sidebar',
  'split',
  'grid',
  'editorial',
  'centered',
  'masthead',
  'monogram',
  'rail',
  'timeline',
  'gutter',
  'banded',
  'cards',
  'infographic',
  'compact',
];

export const LAYOUT_META: Record<TemplateLayoutId, { name: string; description: string }> = {
  classic: { name: 'SINGLE COLUMN', description: 'One clean column. The safest format for any ATS.' },
  banner: { name: 'HEADER BAND', description: 'A full-width colored masthead above the content.' },
  sidebar: { name: 'TINTED SIDEBAR', description: 'A colored side column for contact, skills and education.' },
  split: { name: 'ASIDE SPLIT', description: 'History on the left, supporting details in a right aside.' },
  grid: { name: 'SPLIT GRID', description: 'A two-column body with a bordered split.' },
  editorial: { name: 'EDITORIAL', description: 'Centered, typography-first layouts.' },
  centered: { name: 'CENTERED MINIMAL', description: 'Symmetrical and quiet, with no rules.' },
  masthead: { name: 'MASTHEAD', description: 'A newspaper-style nameplate and double rules.' },
  monogram: { name: 'MONOGRAM', description: 'An initials mark above a centered header.' },
  rail: { name: 'ACCENT RAIL', description: 'A full-height color rail down the left edge.' },
  timeline: { name: 'TIMELINE', description: 'Experience drawn as a chronological spine.' },
  gutter: { name: 'LABEL GUTTER', description: 'Section labels in a left gutter, content on the right.' },
  banded: { name: 'SECTIONED BANDS', description: 'Each section sits on its own tinted band.' },
  cards: { name: 'MODULAR CARDS', description: 'Each section is its own rounded card.' },
  infographic: { name: 'INFOGRAPHIC', description: 'A metric strip summarizes the career at a glance.' },
  compact: { name: 'COMPACT / ATS', description: 'Dense, parser-friendly, one-page oriented.' },
};

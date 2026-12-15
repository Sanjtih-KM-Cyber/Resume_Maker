import type { TemplateTheme } from './types';

const base = {
  fontFamily: 'Helvetica' as const,
  headingFontFamily: 'Helvetica-Bold' as const,
  headingTransform: 'uppercase' as const,
  headingLetterSpacing: 1.2,
  sectionStyle: 'rule' as const,
  bullet: 'dot' as const,
  nameTransform: 'none' as const,
  photo: false,
  name: '#0f172a',
  text: '#1e293b',
  muted: '#64748b',
  rule: '#cbd5e1',
  headerText: '#ffffff',
};

type ThemeOptions = Partial<TemplateTheme> & { sidebar: string };

const theme = (id: string, accent: string, { sidebar, ...options }: ThemeOptions): TemplateTheme => ({
  ...base,
  id,
  accent,
  headerBackground: accent,
  sidebarBackground: sidebar,
  ...options,
});

/**
 * Visual presets only. Any theme can be combined with any layout, which is
 * what keeps the catalog free of duplicated template code.
 */
export const themes = {
  slate: theme('slate', '#334155', { sidebar: '#f1f5f9' }),
  navy: theme('navy', '#1e3a8a', { sidebar: '#eef2ff', sectionStyle: 'bar' }),
  emerald: theme('emerald', '#047857', { sidebar: '#ecfdf5', sectionStyle: 'bar', bullet: 'square' }),
  crimson: theme('crimson', '#9f1239', { sidebar: '#fff1f2', sectionStyle: 'underline' }),
  amber: theme('amber', '#b45309', { sidebar: '#fffbeb', sectionStyle: 'rule' }),
  violet: theme('violet', '#6d28d9', { sidebar: '#f5f3ff', sectionStyle: 'underline', bullet: 'arrow' }),
  teal: theme('teal', '#0f766e', { sidebar: '#f0fdfa', sectionStyle: 'bar' }),
  rose: theme('rose', '#be123c', { sidebar: '#fff1f2', sectionStyle: 'plain' }),
  monochrome: theme('monochrome', '#111827', { sidebar: '#f4f4f5', sectionStyle: 'rule', bullet: 'dash' }),
  forest: theme('forest', '#065f46', {
    sidebar: '#f0fdf4',
    fontFamily: 'Times-Roman',
    headingFontFamily: 'Times-Bold',
    sectionStyle: 'underline',
    nameTransform: 'upper',
  }),
  azure: theme('azure', '#0369a1', { sidebar: '#f0f9ff', sectionStyle: 'bar' }),
  coral: theme('coral', '#c2410c', { sidebar: '#fff7ed', sectionStyle: 'rule' }),
  gold: theme('gold', '#92400e', {
    sidebar: '#fefce8',
    fontFamily: 'Times-Roman',
    headingFontFamily: 'Times-Bold',
    headingLetterSpacing: 2,
    sectionStyle: 'double',
    nameTransform: 'upper',
  }),
  graphite: theme('graphite', '#374151', {
    sidebar: '#f3f4f6',
    fontFamily: 'Courier',
    headingFontFamily: 'Courier-Bold',
    headingLetterSpacing: 0,
    sectionStyle: 'plain',
    bullet: 'square',
  }),
  mint: theme('mint', '#0d9488', { sidebar: '#f0fdfa', sectionStyle: 'plain' }),
  indigo: theme('indigo', '#4338ca', { sidebar: '#eef2ff', sectionStyle: 'bar' }),
  photoIndigo: theme('photo-indigo', '#3730a3', { sidebar: '#eef2ff', photo: true }),
  photoRose: theme('photo-rose', '#9d174d', { sidebar: '#fdf2f8', photo: true }),
  photoSlate: theme('photo-slate', '#1f2937', { sidebar: '#f3f4f6', photo: true }),
  tag: theme('tag', '#0f766e', { sidebar: '#f0fdfa', sectionStyle: 'tag', headingTransform: 'none', headingLetterSpacing: 0.4 }),
  dossier: theme('dossier', '#7c2d12', { sidebar: '#fff7ed', sectionStyle: 'double', fontFamily: 'Times-Roman', headingFontFamily: 'Times-Bold' }),
} satisfies Record<string, TemplateTheme>;

export type ThemeId = keyof typeof themes;

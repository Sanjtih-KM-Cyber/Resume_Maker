import { z } from 'zod';
import type { TemplateId } from '../../types';
import type { TemplateDefinition, TemplateTheme } from './types';
import { getTemplate } from './catalog';

/**
 * User-uploaded templates.
 *
 * The on-disk format is deliberately small and friendly (a handful of colors
 * and choices), and is turned into a full theme at render time. Custom
 * templates live in localStorage and never touch the server.
 */

const HexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex color like #0f766e');

export const CustomTemplateFileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(60),
  description: z.string().trim().max(160).optional(),
  layout: z.enum([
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
    'compact',
  ]),
  accent: HexColor,
  sidebar: HexColor,
  font: z.enum(['Helvetica', 'Times-Roman', 'Courier']).default('Helvetica'),
  sectionStyle: z.enum(['rule', 'bar', 'underline', 'plain']).default('rule'),
  photo: z.boolean().default(false),
});

export type CustomTemplateFile = z.infer<typeof CustomTemplateFileSchema>;

export interface CustomTemplate {
  id: string;
  spec: CustomTemplateFile;
  createdAt: number;
}

const STORAGE_KEY = 'resumeai.customTemplates.v1';
export const CUSTOM_TEMPLATE_PREFIX = 'custom:';

const headingFont = (font: CustomTemplateFile['font']): TemplateTheme['headingFontFamily'] =>
  font === 'Times-Roman' ? 'Times-Bold' : font === 'Courier' ? 'Courier-Bold' : 'Helvetica-Bold';

export const buildTheme = (spec: CustomTemplateFile, id: string): TemplateTheme => ({
  id: `custom-${id}`,
  accent: spec.accent,
  name: '#0f172a',
  text: '#1e293b',
  muted: '#64748b',
  rule: '#cbd5e1',
  headerBackground: spec.accent,
  headerText: '#ffffff',
  sidebarBackground: spec.sidebar,
  fontFamily: spec.font,
  headingFontFamily: headingFont(spec.font),
  headingTransform: 'uppercase',
  headingLetterSpacing: 1.2,
  sectionStyle: spec.sectionStyle,
  bullet: 'dot',
  nameTransform: 'none',
  sectionOrder: 'standard',
  headerAlign: 'left',
  photo: spec.photo,
});

export const customToDefinition = (custom: CustomTemplate): TemplateDefinition => ({
  name: custom.spec.name,
  description: custom.spec.description || 'Your own layout and palette.',
  layout: custom.spec.layout,
  theme: buildTheme(custom.spec, custom.id),
});

export const createCustomTemplate = (spec: CustomTemplateFile): CustomTemplate => ({
  id: `${CUSTOM_TEMPLATE_PREFIX}${crypto.randomUUID()}`,
  spec,
  createdAt: Date.now(),
});

// ---------------------------------------------------------------------------
// Store (localStorage + in-memory cache + subscriptions)
// ---------------------------------------------------------------------------

let cache: CustomTemplate[] | null = null;
const listeners = new Set<() => void>();

const readStorage = (): CustomTemplate[] => {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry: unknown): CustomTemplate[] => {
      if (typeof entry !== 'object' || entry === null) return [];
      const record = entry as { id?: unknown; spec?: unknown; createdAt?: unknown };
      const spec = CustomTemplateFileSchema.safeParse(record.spec);
      if (!spec.success || typeof record.id !== 'string') return [];
      return [{ id: record.id, spec: spec.data, createdAt: Number(record.createdAt) || 0 }];
    });
  } catch {
    return [];
  }
};

const writeStorage = (templates: CustomTemplate[]) => {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
  } catch {
    // Quota / private mode: the in-memory cache still works for this session.
  }
};

export const getCustomTemplates = (): CustomTemplate[] => {
  if (cache === null) cache = readStorage();
  return cache;
};

export const setCustomTemplates = (next: CustomTemplate[]): void => {
  cache = next;
  writeStorage(next);
  listeners.forEach((listener) => listener());
};

export const subscribeCustomTemplates = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Resolves a built-in or custom template id, falling back to the default. */
export const resolveTemplate = (id: string): TemplateDefinition => {
  const custom = getCustomTemplates().find((template) => template.id === id);
  return custom ? customToDefinition(custom) : getTemplate(id as TemplateId);
};

export const exportCustomTemplate = (custom: CustomTemplate): string =>
  JSON.stringify(custom.spec, null, 2);

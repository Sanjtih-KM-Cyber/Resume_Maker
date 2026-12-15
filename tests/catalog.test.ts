import { describe, expect, it } from 'vitest';
import {
  TEMPLATE_CATALOG,
  TEMPLATE_COUNT,
  TEMPLATE_GROUPS,
  findDuplicateTemplates,
  getTemplate,
} from '../src/utils/templates/catalog';
import { LAYOUTS } from '../src/utils/templates/layouts';
import { CustomTemplateFileSchema, buildTheme } from '../src/utils/templates/customTemplates';
import type { TemplateId } from '../src/types';

describe('template catalog', () => {
  it('has no duplicate layout+theme combinations', () => {
    expect(findDuplicateTemplates()).toEqual([]);
  });

  it('assigns every template to exactly one non-empty group', () => {
    const grouped = TEMPLATE_GROUPS.reduce((total, group) => total + group.templates.length, 0);
    expect(grouped).toBe(TEMPLATE_COUNT);
    expect(TEMPLATE_GROUPS.every((group) => group.templates.length > 0)).toBe(true);
  });

  it('only references real layouts', () => {
    for (const definition of Object.values(TEMPLATE_CATALOG)) {
      expect(LAYOUTS[definition.layout]).toBeDefined();
    }
  });

  it('falls back to the default for an unknown id', () => {
    expect(getTemplate('does-not-exist' as TemplateId).name).toBe(
      getTemplate('reverse-chronological').name
    );
  });
});

describe('custom template specs', () => {
  it('accepts a minimal spec and fills defaults', () => {
    const parsed = CustomTemplateFileSchema.parse({
      name: 'My Brand',
      layout: 'sidebar',
      accent: '#0f766e',
      sidebar: '#f0fdfa',
    });
    expect(parsed.font).toBe('Helvetica');
    expect(parsed.sectionStyle).toBe('rule');
  });

  it('rejects invalid colors and layouts', () => {
    expect(
      CustomTemplateFileSchema.safeParse({
        name: 'Bad',
        layout: 'nope',
        accent: 'red',
        sidebar: '#ffffff',
      }).success
    ).toBe(false);
  });

  it('builds a complete theme', () => {
    const spec = CustomTemplateFileSchema.parse({
      name: 'Serif',
      layout: 'editorial',
      accent: '#6d28d9',
      sidebar: '#f5f3ff',
      font: 'Times-Roman',
    });
    const theme = buildTheme(spec, 'custom:1');
    expect(theme.fontFamily).toBe('Times-Roman');
    expect(theme.headingFontFamily).toBe('Times-Bold');
    expect(theme.accent).toBe('#6d28d9');
  });
});

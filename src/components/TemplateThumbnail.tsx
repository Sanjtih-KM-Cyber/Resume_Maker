import type { TemplateTheme } from '../utils/templates/types';

/** Tiny wireframe built from a template's own palette. */
export const TemplateThumbnail = ({ theme }: { theme: TemplateTheme }) => (
  <div
    className="w-full h-20 rounded-lg border border-slate-200/50 dark:border-slate-700/50 mb-3 overflow-hidden"
    style={{ backgroundColor: theme.sidebarBackground }}
    aria-hidden="true"
  >
    <div style={{ backgroundColor: theme.accent, height: 12 }} />
    <div className="p-2">
      <div style={{ backgroundColor: theme.name, height: 4, width: '55%', opacity: 0.8, marginBottom: 4 }} />
      <div style={{ backgroundColor: theme.muted, height: 2, width: '85%', opacity: 0.5, marginBottom: 3 }} />
      <div style={{ backgroundColor: theme.muted, height: 2, width: '75%', opacity: 0.5, marginBottom: 3 }} />
      <div style={{ backgroundColor: theme.muted, height: 2, width: '80%', opacity: 0.5 }} />
    </div>
  </div>
);

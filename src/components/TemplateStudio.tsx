import React, { useRef, useState } from 'react';
import { ChevronUp, Download, Plus, Trash2, Upload } from 'lucide-react';
import {
  CustomTemplateFileSchema,
  buildTheme,
  customToDefinition,
  exportCustomTemplate,
  type CustomTemplate,
  type CustomTemplateFile,
} from '../utils/templates/customTemplates';
import { useCustomTemplates } from '../hooks/useCustomTemplates';
import { useToast } from './ToastProvider';
import { TemplateThumbnail } from './TemplateThumbnail';
import type { TemplateLayoutId } from '../utils/templates/types';

const LAYOUT_OPTIONS: { value: TemplateLayoutId; label: string }[] = [
  { value: 'classic', label: 'Classic — single column' },
  { value: 'sidebar', label: 'Sidebar — two column' },
  { value: 'banner', label: 'Banner header' },
  { value: 'editorial', label: 'Editorial — centered' },
  { value: 'compact', label: 'Compact / ATS' },
  { value: 'grid', label: 'Grid — split body' },
];

const DEFAULT_SPEC: CustomTemplateFile = {
  name: '',
  layout: 'classic',
  accent: '#0f766e',
  sidebar: '#f0fdfa',
  font: 'Helvetica',
  sectionStyle: 'rule',
  photo: false,
};

interface TemplateStudioProps {
  selected: string;
  onSelect: (id: string) => void;
}

/**
 * Create / import / export / delete the user's own templates.
 * Everything is stored locally; nothing is sent to the server.
 */
export const TemplateStudio = ({ selected, onSelect }: TemplateStudioProps) => {
  const { templates, add, remove } = useCustomTemplates();
  const toast = useToast();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [spec, setSpec] = useState<CustomTemplateFile>(DEFAULT_SPEC);
  const [error, setError] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const update = <K extends keyof CustomTemplateFile>(key: K, value: CustomTemplateFile[K]) =>
    setSpec((prev) => ({ ...prev, [key]: value }));

  const handleCreate = () => {
    const parsed = CustomTemplateFileSchema.safeParse(spec);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'That template is not valid.');
      return;
    }

    const created = add(parsed.data);
    onSelect(created.id);
    setSpec(DEFAULT_SPEC);
    setError(null);
    setIsFormOpen(false);
    toast('Template created and selected.', 'success');
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const parsed = CustomTemplateFileSchema.parse(JSON.parse(await file.text()));
      const created = add(parsed);
      onSelect(created.id);
      toast(`Imported "${parsed.name}".`, 'success');
    } catch (importError) {
      const message =
        importError instanceof SyntaxError
          ? 'That file is not valid JSON.'
          : importError instanceof Error
            ? importError.message
            : 'Could not import that template file.';
      toast(message, 'error');
    }
  };

  const handleExport = (template: CustomTemplate) => {
    const blob = new Blob([exportCustomTemplate(template)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${template.spec.name.replace(/\s+/g, '_') || 'template'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleRemove = (template: CustomTemplate) => {
    if (confirmingId !== template.id) {
      setConfirmingId(template.id);
      return;
    }

    remove(template.id);
    setConfirmingId(null);
    if (selected === template.id) onSelect('reverse-chronological');
    toast('Template deleted.', 'info');
  };

  const previewTheme = buildTheme(spec, 'preview');

  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 p-4 bg-slate-50 dark:bg-slate-800/50">
        <div>
          <h2 className="font-bold text-slate-800 dark:text-slate-200 text-sm md:text-base tracking-wide">
            MY TEMPLATES
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {templates.length} custom · design one or import a JSON file
          </p>
        </div>
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImport}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 text-[10px] uppercase font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" /> Import
          </button>
          <button
            type="button"
            onClick={() => setIsFormOpen((open) => !open)}
            aria-expanded={isFormOpen}
            className="flex items-center gap-1 text-[10px] uppercase font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/40 border border-indigo-200 dark:border-indigo-800/50 px-2 py-1.5 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors"
          >
            {isFormOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />} New
          </button>
        </div>
      </div>

      {isFormOpen && (
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="studio-name" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Template name
              </label>
              <input
                id="studio-name"
                type="text"
                value={spec.name}
                onChange={(event) => update('name', event.target.value)}
                placeholder="e.g. My Brand Resume"
                className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="studio-layout" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Layout
              </label>
              <select
                id="studio-layout"
                value={spec.layout}
                onChange={(event) => update('layout', event.target.value as TemplateLayoutId)}
                className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {LAYOUT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="studio-font" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Font
              </label>
              <select
                id="studio-font"
                value={spec.font}
                onChange={(event) => update('font', event.target.value as CustomTemplateFile['font'])}
                className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="Helvetica">Helvetica (sans)</option>
                <option value="Times-Roman">Times (serif)</option>
                <option value="Courier">Courier (mono)</option>
              </select>
            </div>

            <div>
              <label htmlFor="studio-accent" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Accent color
              </label>
              <input
                id="studio-accent"
                type="color"
                value={spec.accent}
                onChange={(event) => update('accent', event.target.value)}
                className="w-full h-9 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer"
              />
            </div>

            <div>
              <label htmlFor="studio-sidebar" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Background / sidebar
              </label>
              <input
                id="studio-sidebar"
                type="color"
                value={spec.sidebar}
                onChange={(event) => update('sidebar', event.target.value)}
                className="w-full h-9 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer"
              />
            </div>

            <div>
              <label htmlFor="studio-section" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Section headings
              </label>
              <select
                id="studio-section"
                value={spec.sectionStyle}
                onChange={(event) => update('sectionStyle', event.target.value as CustomTemplateFile['sectionStyle'])}
                className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="rule">Thin rule</option>
                <option value="bar">Accent bar</option>
                <option value="underline">Underline</option>
                <option value="plain">Plain</option>
              </select>
            </div>

            <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 p-2 rounded-md border border-slate-200 dark:border-slate-700">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Show photo</span>
              <input
                type="checkbox"
                checked={spec.photo}
                onChange={(event) => update('photo', event.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="studio-description" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Description (optional)
              </label>
              <input
                id="studio-description"
                type="text"
                value={spec.description ?? ''}
                onChange={(event) => update('description', event.target.value)}
                placeholder="Short note shown in the picker"
                className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Preview</p>
              <TemplateThumbnail theme={previewTheme} layout={spec.layout} />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => { setIsFormOpen(false); setError(null); }}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreate}
                className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
              >
                Create template
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
          )}
        </div>
      )}

      {templates.length > 0 && (
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {templates.map((template) => {
            const definition = customToDefinition(template);
            const isSelected = selected === template.id;

            return (
              <div
                key={template.id}
                className={`rounded-xl border-2 p-3 transition-all ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/20 dark:border-indigo-500 shadow-md'
                    : 'border-slate-100 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-600'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(template.id)}
                  aria-pressed={isSelected}
                  className="w-full text-left"
                >
                  <TemplateThumbnail theme={definition.theme} layout={definition.layout} />
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate">
                      {definition.name}
                    </h3>
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 dark:text-slate-500 shrink-0">
                      {definition.layout}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {definition.description}
                  </p>
                </button>

                <div className="flex justify-end gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => handleExport(template)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    aria-label={`Export ${definition.name}`}
                    title="Export JSON"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(template)}
                    className={`px-2 py-1 rounded text-[10px] font-semibold transition-colors ${
                      confirmingId === template.id
                        ? 'bg-rose-600 text-white'
                        : 'text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30'
                    }`}
                    aria-label={`Delete ${definition.name}`}
                  >
                    {confirmingId === template.id ? 'Confirm?' : <Trash2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

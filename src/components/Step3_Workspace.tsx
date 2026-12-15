import React, { lazy, Suspense, useDeferredValue, useEffect, useRef, useState } from 'react';
import type { ResumeData, WorkspaceTab } from '../types';
import { useResumeEditor } from '../state/resumeEditor';
import { saveWorkspace } from '../state/persistence';
import { useResumeActions } from '../hooks/useResumeActions';
import { useCopilot } from '../hooks/useCopilot';
import { useOutreach } from '../hooks/useOutreach';
import { usePdfPageBudget } from '../hooks/usePdfPageBudget';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useToast } from './ToastProvider';
import { ErrorBoundary } from './ErrorBoundary';
import { TemplatePicker } from './TemplatePicker';
import { LinkedInSync } from './LinkedInSync';
import { BuzzwordRadar } from './BuzzwordRadar';
import { CopilotPanel } from './workspace/CopilotPanel';
import { OutreachPanel } from './workspace/OutreachPanel';
import { ExperienceEditor } from './workspace/ExperienceEditor';
import { SectionRegenerateButton } from './workspace/SectionRegenerateButton';
import { ToggleSwitch } from './workspace/ToggleSwitch';
import { AtsScoreCard } from './workspace/AtsScoreCard';
import { rephraseBullet } from '../api/resume';
import { FONT_OPTIONS, registerPdfFont } from '../utils/pdfFonts';
import { motion } from 'motion/react';
import { Redo2, Undo2 } from 'lucide-react';

// Heavy PDF stack lives in its own chunks.
const PdfPreviewPanel = lazy(() =>
  import('./PdfPreviewPanel').then((module) => ({ default: module.PdfPreviewPanel }))
);
const PdfDownloadButton = lazy(() =>
  import('./PdfDownloadButton').then((module) => ({ default: module.PdfDownloadButton }))
);

interface Step3Props {
  initialData: ResumeData;
  initialTemplate?: string;
  initialFontFamily?: string;
  /** Controlled from the app shell (sidebar / bottom nav). */
  activeTab?: WorkspaceTab;
  onTabChange?: (tab: WorkspaceTab) => void;
}

const TAB_LABELS: Record<WorkspaceTab, string> = {
  details: 'Edit Content & Settings',
  templates: 'Change Template',
  copilot: 'Resume Copilot',
  outreach: 'Outreach Copilot',
};

/** Outreach lives in the dashboard nav, so it is not a tab here. */
const STRIP_TABS = ['details', 'templates', 'copilot'] as const;

export const Step3_Workspace: React.FC<Step3Props> = ({
  initialData,
  initialTemplate,
  initialFontFamily,
  activeTab: controlledTab,
  onTabChange,
}) => {
  // Single source of truth: the editor reducer owns the document and history.
  const editor = useResumeEditor({
    ...initialData,
    preferences: {
      showPhoto: true,
      showCertifications: true,
      showProjects: true,
      showLanguages: true,
      ...initialData.preferences,
    },
  });
  const data = editor.data;

  const [template, setTemplate] = useState<string>(initialTemplate ?? 'reverse-chronological');
  const [fontFamily, setFontFamily] = useState(initialFontFamily ?? '');
  const [fontVersion, setFontVersion] = useState(0);
  const [internalTab, setInternalTab] = useState<WorkspaceTab>('details');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab: WorkspaceTab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };
  const [polishing, setPolishing] = useState<Record<string, boolean>>({});
  const toast = useToast();

  const actions = useResumeActions(data, editor);
  const copilot = useCopilot(data, editor.commit, () => setActiveTab('copilot'));
  const outreach = useOutreach(data);
  const { measurement, pageTarget, chooseTarget, handlePageCount } = usePdfPageBudget(data, editor.commit);

  // The PDF only re-renders once typing settles.
  const previewData = useDebouncedValue(data, 400);
  // Template/font switches update the picker instantly, while the heavy PDF
  // rebuild happens at a lower priority.
  const previewTemplate = useDeferredValue(template);
  const previewFont = useDeferredValue(fontFamily);

  // Register the chosen body font once; bump the version when it is ready so
  // the preview rebuilds with the real font instead of the fallback.
  useEffect(() => {
    if (!fontFamily) return;
    let cancelled = false;
    registerPdfFont(fontFamily).then((ok) => {
      if (ok && !cancelled) setFontVersion((version) => version + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [fontFamily]);

  // Autosave: 500ms debounce, plus a flush on unmount.
  const latestWorkspace = useRef({ data, template, fontFamily });

  useEffect(() => {
    latestWorkspace.current = { data, template, fontFamily };
    const id = setTimeout(() => saveWorkspace(latestWorkspace.current), 500);
    return () => clearTimeout(id);
  }, [data, template, fontFamily]);

  useEffect(() => () => { saveWorkspace(latestWorkspace.current); }, []);

  const polishBullet = async (workIndex: number, bulletIndex: number, text: string) => {
    if (!text.trim()) return;

    const key = `${workIndex}-${bulletIndex}`;
    setPolishing((prev) => ({ ...prev, [key]: true }));

    try {
      const result = await rephraseBullet({
        bullet: text,
        roleTitle: data.workExperience[workIndex].roleTitle,
        company: data.workExperience[workIndex].company,
        targetRole: data.contactInfo.targetTitle,
      });

      const newWork = structuredClone(data.workExperience);
      newWork[workIndex].bullets[bulletIndex] = result.polishedBullet;
      editor.commit({ ...data, workExperience: newWork });
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Failed to polish the bullet.', 'error');
    } finally {
      setPolishing((prev) => ({ ...prev, [key]: false }));
    }
  };

  const regenerateDisabled = !!copilot.regenerating || !!copilot.proposal;

  /** Adds a missing job keyword to the tools list (deduped). */
  const addKeyword = (keyword: string) => {
    const current = data.skills?.technicalTools ?? [];
    if (current.some((skill) => skill.toLowerCase() === keyword.toLowerCase())) return;
    actions.updateSkillCategory('technicalTools', [...current, keyword].join(', '));
  };

  return (
    <div className="flex flex-col lg:flex-row h-full overflow-hidden glass rounded-[2rem]">
      {/* LEFT: editing */}
      <div className="w-full lg:w-1/2 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-transparent relative h-[55vh] lg:h-auto">
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-transparent justify-between items-center">
          <div className="flex flex-1 gap-1 p-2" role="tablist" aria-label="Workspace sections">
            {STRIP_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2.5 px-2 text-sm font-semibold rounded-full transition-all m3-press ${
                  activeTab === tab
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {TAB_LABELS[tab]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 pr-4">
            <button
              type="button"
              onClick={editor.undo}
              disabled={!editor.canUndo}
              className="p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md disabled:opacity-30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              title="Undo"
              aria-label="Undo"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={editor.redo}
              disabled={!editor.canRedo}
              className="p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md disabled:opacity-30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              title="Redo"
              aria-label="Redo"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col">
          {activeTab === 'templates' ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <label htmlFor="body-font" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Body font
                </label>
                <select
                  id="body-font"
                  value={fontFamily}
                  onChange={(event) => setFontFamily(event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Template default</option>
                  {FONT_OPTIONS.map((font) => (
                    <option key={font.id} value={font.family}>{font.label}</option>
                  ))}
                </select>
                <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                  Changes the body text of the PDF. Headings keep the template's style.
                </p>
              </div>

              <TemplatePicker selected={template} onSelect={setTemplate} />
            </motion.div>
          ) : activeTab === 'outreach' ? (
            <OutreachPanel outreach={outreach} />
          ) : activeTab === 'copilot' ? (
            <CopilotPanel copilot={copilot} onClose={() => setActiveTab('details')} />
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <AtsScoreCard
                data={data}
                onAddKeyword={addKeyword}
                onOptimize={copilot.tailor}
                onBoost={() => {
                  setActiveTab('copilot');
                  copilot.send(
                    'Strengthen my weakest ATS areas: rewrite bullets so they quantify impact (numbers, %, $, scale) using only facts already in the document. Do not invent metrics, and do not remove entries.'
                  );
                }}
                optimizing={copilot.regenerating === 'tailor'}
                disabled={regenerateDisabled}
              />

              {/* CONDITIONAL SECTIONS */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-indigo-100 dark:border-indigo-900/50 shadow-sm border-t-4 border-t-indigo-600">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 mb-4">
                  Conditional Sections
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <ToggleSwitch label="Profile Photo" checked={data.preferences?.showPhoto ?? true} onChange={() => actions.togglePreference('showPhoto')} />
                  <ToggleSwitch label="Certifications" checked={data.preferences?.showCertifications ?? true} onChange={() => actions.togglePreference('showCertifications')} />
                  <ToggleSwitch label="Projects" checked={data.preferences?.showProjects ?? true} onChange={() => actions.togglePreference('showProjects')} />
                  <ToggleSwitch label="Languages" checked={data.preferences?.showLanguages ?? true} onChange={() => actions.togglePreference('showLanguages')} />
                </div>
                <div className="mt-4 p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300 text-xs rounded-lg flex items-start gap-2 border border-indigo-100 dark:border-indigo-800/50">
                  <span className="shrink-0 mt-0.5">ℹ️</span>
                  <span>Toggling off a section immediately removes it from the PDF renderer to ensure strict ATS compliance.</span>
                </div>
              </div>

              {/* CONTACT INFO */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 mb-4">
                  Contact Info
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Full Name</label>
                    <input type="text" value={data.contactInfo.fullName || ''} onChange={(e) => actions.updateContact('fullName', e.target.value)} onBlur={actions.checkpoint} className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Target Title</label>
                    <input type="text" value={data.contactInfo.targetTitle || ''} onChange={(e) => actions.updateContact('targetTitle', e.target.value)} onBlur={actions.checkpoint} className="w-full text-sm p-2 border border-indigo-200 dark:border-indigo-800/50 rounded-md font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 outline-none focus:ring-1 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Email</label>
                    <input type="email" value={data.contactInfo.email || ''} onChange={(e) => actions.updateContact('email', e.target.value)} onBlur={actions.checkpoint} className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Phone</label>
                    <input type="text" value={data.contactInfo.phone || ''} onChange={(e) => actions.updateContact('phone', e.target.value)} onBlur={actions.checkpoint} className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Location</label>
                    <input type="text" value={data.contactInfo.location || ''} onChange={(e) => actions.updateContact('location', e.target.value)} onBlur={actions.checkpoint} className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500" />
                  </div>

                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Professional Summary</label>
                      <SectionRegenerateButton
                        loading={copilot.regenerating === 'summary'}
                        disabled={regenerateDisabled}
                        onClick={() => copilot.regenerate({ type: 'summary' })}
                        label="Regenerate"
                      />
                    </div>
                    <textarea value={data.professionalSummary || ''} onChange={(e) => actions.updateRootString('professionalSummary', e.target.value)} onBlur={actions.checkpoint} className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500 h-24 resize-none" />
                    <BuzzwordRadar textToScan={data.professionalSummary || ''} />
                  </div>

                  <div className="col-span-1">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">LinkedIn URL</label>
                    <input type="text" value={data.linkedinUrl || ''} onChange={(e) => actions.updateRootString('linkedinUrl', e.target.value)} onBlur={actions.checkpoint} className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500" />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Portfolio URL</label>
                    <input type="text" value={data.portfolioUrl || ''} onChange={(e) => actions.updateRootString('portfolioUrl', e.target.value)} onBlur={actions.checkpoint} className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500" />
                  </div>
                </div>
              </div>

              <LinkedInSync data={data} />

              {/* SKILLS */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 mb-4">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white">Contextual Skills</h3>
                  <SectionRegenerateButton
                    loading={copilot.regenerating === 'skills'}
                    disabled={regenerateDisabled}
                    onClick={() => copilot.regenerate({ type: 'skills' })}
                    label="Regenerate"
                  />
                </div>
                <div className="space-y-4">
                  {([
                    ['coreExpertise', 'Core Expertise'],
                    ['technicalTools', 'Technical Tools'],
                    ['methodologies', 'Methodologies'],
                  ] as const).map(([category, label]) => (
                    <div key={category}>
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">{label} (Comma separated)</label>
                      <textarea value={data.skills?.[category]?.join(', ') || ''} onChange={(e) => actions.updateSkillCategory(category, e.target.value)} onBlur={actions.checkpoint} className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500 resize-none h-16" />
                    </div>
                  ))}
                </div>
              </div>

              <ExperienceEditor
                data={data}
                actions={actions}
                polishing={polishing}
                onPolish={polishBullet}
                selection={copilot.selection}
                onSelect={(selection) => {
                  copilot.setSelection(selection);
                  setActiveTab('copilot');
                }}
                regenerating={copilot.regenerating}
                regenerationDisabled={regenerateDisabled}
                onRegenerate={copilot.regenerate}
              />
            </motion.div>
          )}
        </div>

        {/* DOWNLOAD BAR */}
        <div className="p-4 glass border-x-0 border-b-0 z-10 sticky bottom-0">
          <div className="mb-3 flex items-center justify-between gap-3 text-xs">
            <span className="text-slate-500 dark:text-slate-400" aria-live="polite">
              {pageTarget !== null
                ? `Fitting… ${measurement.count}/${pageTarget} pages`
                : measurement.count > 0
                  ? `${measurement.count} page${measurement.count === 1 ? '' : 's'}`
                  : 'Measuring…'}
            </span>
            <label className="flex items-center gap-2">
              <span className="text-slate-500 dark:text-slate-400">Page budget</span>
              <select
                value={pageTarget ?? ''}
                onChange={(e) => chooseTarget(e.target.value ? Number(e.target.value) : null)}
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-slate-700 dark:text-slate-200 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <option value="">Off</option>
                <option value="1">Fit to 1 page</option>
                <option value="2">Fit to 2 pages</option>
                <option value="3">Fit to 3 pages</option>
              </select>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Suspense fallback={<div className="flex-1 h-[46px] rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />}>
              <PdfDownloadButton
                data={data}
                templateId={template}
                fontFamily={fontFamily || undefined}
                fontVersion={fontVersion}
                fileName={`${data.contactInfo.fullName?.replace(/ /g, '_') || 'Resume'}_Resume.pdf`}
              />
            </Suspense>
          </div>
        </div>
      </div>

      {/* RIGHT: preview + copilot */}
      <div className="w-full lg:w-1/2 bg-slate-100/60 dark:bg-black/20 relative h-[60vh] lg:h-auto border-t lg:border-t-0 border-slate-300 dark:border-slate-800 overflow-hidden">
        <ErrorBoundary variant="panel">
          <Suspense fallback={<div className="h-full w-full flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">Loading document engine…</div>}>
            <PdfPreviewPanel data={previewData} templateId={previewTemplate} fontFamily={previewFont || undefined} fontVersion={fontVersion} onPageCount={handlePageCount} />
          </Suspense>
        </ErrorBoundary>

      </div>
    </div>
  );
};

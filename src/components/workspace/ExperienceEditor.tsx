import { Crosshair, Trash2 } from 'lucide-react';
import type { ResumeData } from '../../../shared/resume';
import type { ResumeActions } from '../../hooks/useResumeActions';
import type { BulletSelection } from '../../hooks/useCopilot';
import type { SectionTarget } from '../../api/resume';
import { MetricsSheet } from '../MetricsSheet';
import { BuzzwordRadar } from '../BuzzwordRadar';
import { SectionRegenerateButton } from './SectionRegenerateButton';

interface ExperienceEditorProps {
  data: ResumeData;
  actions: ResumeActions;
  polishing: Record<string, boolean>;
  onPolish: (workIndex: number, bulletIndex: number, text: string) => void;
  selection: BulletSelection | null;
  onSelect: (selection: BulletSelection) => void;
  regenerating: string | null;
  regenerationDisabled: boolean;
  onRegenerate: (section: SectionTarget) => void;
}

export const ExperienceEditor = ({
  data,
  actions,
  polishing,
  onPolish,
  selection,
  onSelect,
  regenerating,
  regenerationDisabled,
  onRegenerate,
}: ExperienceEditorProps) => (
  <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
    <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2 mb-4">
      <h3 className="text-lg font-bold text-slate-800 dark:text-white">Work Experience (X-Y-Z Format)</h3>
      <button
        type="button"
        onClick={actions.addCompany}
        className="text-xs bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 font-semibold px-3 py-1.5 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors"
      >
        + Add Company
      </button>
    </div>

    {(data.workExperience || []).length === 0 && (
      <div className="rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-5 mb-4 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
        No work experience yet. Add internships, freelance or part-time work here - or leave it empty if
        you are a fresher: your projects and education are already in the document.
      </div>
    )}

    {(data.workExperience || []).map((wk, i) => (
      <div
        key={wk.id ?? i}
        className="mb-6 pb-6 border-b border-slate-100 dark:border-slate-800 last:border-0 last:mb-0 last:pb-0 relative"
      >
        <button
          type="button"
          onClick={() => actions.removeCompany(i)}
          className="absolute -top-3 -right-3 text-red-500 bg-red-50 hover:bg-red-100 dark:bg-red-900/30 dark:hover:bg-red-900/50 p-1.5 rounded-full z-10 transition-colors"
          aria-label={`Delete ${wk.company || 'company'}`}
        >
          <Trash2 className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-between gap-2 mb-2">
          <SectionRegenerateButton
            loading={regenerating === `work-${i}`}
            disabled={regenerationDisabled}
            onClick={() => onRegenerate({ type: 'work', workIndex: i })}
            label="Regenerate bullets"
          />
          <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
            <input
              type="checkbox"
              checked={wk.pageBreakBefore || false}
              onChange={(e) => actions.updateWork(i, 'pageBreakBefore', e.target.checked)}
              className="w-3.5 h-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600 cursor-pointer"
            />
            Force Page Break Before This Job
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Company</label>
            <input type="text" value={wk.company || ''} onChange={(e) => actions.updateWork(i, 'company', e.target.value)} onBlur={actions.checkpoint} className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Role Title</label>
            <input type="text" value={wk.roleTitle || ''} onChange={(e) => actions.updateWork(i, 'roleTitle', e.target.value)} onBlur={actions.checkpoint} className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Dates (MM/YYYY)</label>
            <input type="text" value={wk.dates || ''} onChange={(e) => actions.updateWork(i, 'dates', e.target.value)} onBlur={actions.sortTimeline} className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Location</label>
            <input type="text" value={wk.location || ''} onChange={(e) => actions.updateWork(i, 'location', e.target.value)} onBlur={actions.checkpoint} className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-md outline-none focus:ring-1 focus:ring-indigo-500" />
          </div>
        </div>

        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider flex items-center justify-between">
          <span>Impact Bullets</span>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/50">X-Y-Z Certified</span>
        </label>

        <MetricsSheet
          targetRole={data.contactInfo.targetTitle}
          onInject={(metric) => actions.updateWorkHighlight(i, wk.bullets.length, metric)}
        />

        <div className="space-y-4 mt-3">
          {(wk.bullets || []).map((bullet, j) => {
            const key = `${i}-${j}`;
            const isSelected = selection?.workIndex === i && selection?.bulletIndex === j;
            return (
              <div key={j} className="flex flex-col gap-1 group relative">
                <div className="flex gap-2">
                  <span className="text-slate-400 dark:text-slate-500 mt-2">•</span>
                  <textarea
                    value={bullet || ''}
                    onChange={(e) => actions.updateWorkHighlight(i, j, e.target.value)}
                    onBlur={actions.checkpoint}
                    aria-label={`Bullet ${j + 1} for ${wk.company || 'this company'}`}
                    className={`w-full text-sm p-2 pr-28 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 dark:text-white focus:bg-white dark:focus:bg-slate-800 rounded-md resize-none h-20 outline-none focus:ring-1 focus:ring-indigo-500 ${isSelected ? 'ring-2 ring-indigo-400 border-indigo-400' : ''}`}
                  />

                  <div className="absolute right-2 top-2 flex flex-col gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => actions.removeBullet(i, j)}
                      className="p-1 px-2 text-[10px] uppercase font-bold text-red-600 bg-red-100 hover:bg-red-200 dark:bg-red-900/40 dark:hover:bg-red-800/60 dark:text-red-400 rounded transition-colors flex items-center justify-center border border-red-200 dark:border-red-800/50"
                      aria-label="Delete bullet"
                    >
                      🗑️ Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => onPolish(i, j, bullet)}
                      disabled={polishing[key]}
                      className={`p-1 px-2 text-[10px] uppercase font-bold text-indigo-600 bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900/40 dark:hover:bg-indigo-800/60 dark:text-indigo-400 rounded transition-colors flex items-center justify-center border border-indigo-200 dark:border-indigo-800/50 ${polishing[key] ? 'opacity-50 cursor-not-allowed' : ''}`}
                      aria-label="Polish bullet"
                    >
                      {polishing[key] ? '⏳ Wait' : '✨ Polish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelect({ workIndex: i, bulletIndex: j })}
                      className={`p-1 px-2 text-[10px] uppercase font-bold rounded transition-colors flex items-center justify-center border gap-1 ${isSelected ? 'text-white bg-indigo-600 border-indigo-600 hover:bg-indigo-700' : 'text-slate-600 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'}`}
                      aria-label="Scope Copilot to this bullet"
                    >
                      <Crosshair className="w-3 h-3" /> Scope
                    </button>
                  </div>
                </div>

                <div className="pl-5">
                  <BuzzwordRadar textToScan={bullet || ''} />
                </div>
              </div>
            );
          })}

          <div className="pl-5 pt-2">
            <button
              type="button"
              onClick={() => actions.addBullet(i)}
              className="w-full flex items-center justify-center gap-2 p-2 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-md text-sm font-semibold text-slate-500 hover:text-indigo-600 hover:border-indigo-400 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors"
            >
              <span className="text-xl leading-none">+</span> Add Custom Bullet Point
            </button>
          </div>
        </div>
      </div>
    ))}
  </div>
);

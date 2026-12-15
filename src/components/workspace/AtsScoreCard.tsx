import { useMemo, useState } from 'react';
import { CheckCircle2, Gauge, Loader2, Plus, Sparkles, XCircle } from 'lucide-react';
import { scoreResume } from '../../../shared/ats';
import type { ResumeData } from '../../../shared/resume';

interface AtsScoreCardProps {
  data: ResumeData;
  onAddKeyword: (keyword: string) => void;
  onOptimize: (jobDescription: string) => void;
  /** Asks the Copilot to strengthen the weak parts of the score. */
  onBoost: () => void;
  optimizing: boolean;
  disabled: boolean;
}

/** Live, deterministic ATS audit + job-description optimizer entry point. */
export const AtsScoreCard = ({
  data,
  onAddKeyword,
  onOptimize,
  onBoost,
  optimizing,
  disabled,
}: AtsScoreCardProps) => {
  const [jobDescription, setJobDescription] = useState('');
  const report = useMemo(() => scoreResume(data, jobDescription), [data, jobDescription]);

  const scoreColor =
    report.score >= 80
      ? 'text-emerald-600 dark:text-emerald-400'
      : report.score >= 60
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-rose-600 dark:text-rose-400';

  const verdict = report.score >= 80 ? 'Strong' : report.score >= 60 ? 'Needs work' : 'Weak';
  const weakest = [...report.categories].sort(
    (a, b) => b.max - b.score - (a.max - a.score)
  )[0];

  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 mb-4">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Gauge className="w-4 h-4" /> ATS Score
        </h3>
        <span className={`text-2xl font-black ${scoreColor}`} aria-live="polite">
          {report.score}
          <span className="text-xs font-semibold text-slate-400">/100 · {verdict}</span>
        </span>
      </div>

      <div className="space-y-3">
        {report.categories.map((category) => (
          <div key={category.id}>
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span>{category.label}</span>
              <span>
                {category.score}/{category.max}
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{ width: `${category.max ? (category.score / category.max) * 100 : 0}%` }}
              />
            </div>
            {category.suggestions.map((suggestion, index) => (
              <p key={index} className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                {suggestion}
              </p>
            ))}
          </div>
        ))}
      </div>

      <div className="mt-5">
        <button
          type="button"
          onClick={onBoost}
          disabled={disabled || optimizing}
          className="mb-4 w-full flex items-center justify-center gap-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 disabled:opacity-40 disabled:cursor-not-allowed m3-press transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          Improve your score with Copilot{weakest ? ` (${weakest.label.toLowerCase()})` : ''}
        </button>

        <label
          htmlFor="ats-jd"
          className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider"
        >
          Job description (optional)
        </label>
        <textarea
          id="ats-jd"
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
          placeholder="Paste the job posting for a keyword match..."
          className="w-full text-sm p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl outline-none focus:ring-1 focus:ring-indigo-500 h-24 resize-none"
        />

        {report.keywordMatchAvailable && (
          <div className="mt-2 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> {report.matchedKeywords.length} keyword(s) matched
            </div>

            {report.missingKeywords.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400 mb-1">
                  <XCircle className="w-3.5 h-3.5" /> {report.missingKeywords.length} missing - click to add
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {report.missingKeywords.map((keyword) => (
                    <button
                      key={keyword}
                      type="button"
                      onClick={() => onAddKeyword(keyword)}
                      className="flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800/50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors"
                    >
                      {keyword} <Plus className="w-2.5 h-2.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => onOptimize(jobDescription)}
          disabled={!jobDescription.trim() || optimizing || disabled}
          className="mt-3 w-full flex items-center justify-center gap-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 disabled:opacity-40 disabled:cursor-not-allowed m3-press transition-colors"
        >
          {optimizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          Optimize for this job
        </button>
      </div>
    </div>
  );
};

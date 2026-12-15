import { useState } from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';
import { isDestructiveOperation, type ResumeOperation } from '../../shared/resumeOps';
import type { ResumeData } from '../../shared/resume';

interface CopilotProposalProps {
  /** The document the operations were generated against. */
  data: ResumeData;
  explanation: string;
  operations: ResumeOperation[];
  /** True when the document changed after the proposal was generated. */
  stale: boolean;
  onApply: (operations: ResumeOperation[]) => void;
  onDiscard: () => void;
}

interface OperationDescription {
  label: string;
  before?: string;
  after?: string;
  destructive: boolean;
}

const truncate = (value: string, max = 170) =>
  value.length <= max ? value : `${value.slice(0, max)}…`;

const workLabel = (data: ResumeData, workIndex: number) => {
  const work = data.workExperience?.[workIndex];
  if (!work) return `workExperience[${workIndex}]`;
  return `${work.roleTitle || 'Role'} @ ${work.company || 'Company'}`;
};

const bulletText = (data: ResumeData, workIndex: number, bulletIndex: number) =>
  data.workExperience?.[workIndex]?.bullets?.[bulletIndex] ?? '';

const educationLabel = (data: ResumeData, educationIndex: number) => {
  const education = data.education?.[educationIndex];
  if (!education) return `education[${educationIndex}]`;
  return [education.institution, education.degree].filter(Boolean).join(' · ') || `education[${educationIndex}]`;
};

const describe = (data: ResumeData, operation: ResumeOperation): OperationDescription => {
  switch (operation.op) {
    case 'replace_bullet':
      return {
        label: `Rewrite bullet ${operation.bulletIndex + 1} of ${workLabel(data, operation.workIndex)}`,
        before: bulletText(data, operation.workIndex, operation.bulletIndex),
        after: operation.text,
        destructive: false,
      };
    case 'add_bullet':
      return {
        label: `Add a bullet to ${workLabel(data, operation.workIndex)}`,
        after: operation.text,
        destructive: false,
      };
    case 'remove_bullet':
      return {
        label: `Remove bullet ${operation.bulletIndex + 1} of ${workLabel(data, operation.workIndex)}`,
        before: bulletText(data, operation.workIndex, operation.bulletIndex),
        destructive: true,
      };
    case 'add_company':
      return {
        label: 'Add work experience',
        after: `${operation.work.roleTitle || 'Role'} @ ${operation.work.company || 'Company'}`,
        destructive: false,
      };
    case 'remove_company':
      return {
        label: 'Remove work experience',
        before: workLabel(data, operation.workIndex),
        destructive: true,
      };
    case 'reorder_work':
      return {
        label: 'Reorder work experience',
        before: `position ${operation.from + 1}: ${workLabel(data, operation.from)}`,
        after: `moved to position ${operation.to + 1}`,
        destructive: false,
      };
    case 'set_page_break':
      return {
        label: `Page break before ${workLabel(data, operation.workIndex)}`,
        before: data.workExperience?.[operation.workIndex]?.pageBreakBefore ? 'On' : 'Off',
        after: operation.value ? 'On' : 'Off',
        destructive: false,
      };
    case 'rewrite_summary':
      return {
        label: 'Rewrite professional summary',
        before: data.professionalSummary,
        after: operation.text,
        destructive: false,
      };
    case 'set_skills':
      return {
        label: `Update ${operation.category}`,
        before: (data.skills?.[operation.category] ?? []).join(', '),
        after: operation.values.join(', '),
        destructive: false,
      };
    case 'set_contact':
      return {
        label: `Update contact: ${operation.field}`,
        before:
          operation.field === 'linkedinUrl' || operation.field === 'portfolioUrl'
            ? (data[operation.field] ?? '')
            : (data.contactInfo?.[operation.field] ?? ''),
        after: operation.value,
        destructive: false,
      };
    case 'set_education_page_break':
      return {
        label: `Page break before education ${operation.educationIndex + 1}`,
        before: data.education?.[operation.educationIndex]?.pageBreakBefore ? 'On' : 'Off',
        after: operation.value ? 'On' : 'Off',
        destructive: false,
      };
    case 'update_company':
      return {
        label: `Update work entry ${operation.workIndex + 1}`,
        before: workLabel(data, operation.workIndex),
        after:
          [operation.company, operation.roleTitle, operation.dates, operation.location]
            .filter(Boolean)
            .join(' · ') || 'Updated details',
        destructive: false,
      };
    case 'update_education':
      return {
        label: `Update education ${operation.educationIndex + 1}`,
        before: educationLabel(data, operation.educationIndex),
        after:
          [operation.institution, operation.degree, operation.graduationYear]
            .filter(Boolean)
            .join(' · ') || 'Updated details',
        destructive: false,
      };
    case 'add_education':
      return {
        label: 'Add education',
        after:
          [operation.education.institution, operation.education.degree]
            .filter(Boolean)
            .join(' · ') || 'New education entry',
        destructive: false,
      };
    case 'remove_education':
      return {
        label: `Remove education ${operation.educationIndex + 1}`,
        before: educationLabel(data, operation.educationIndex),
        destructive: true,
      };
    case 'set_certifications':
      return {
        label: 'Update certifications',
        before: (data.certifications ?? []).join(', '),
        after: operation.values.join(', '),
        destructive: false,
      };
    case 'set_languages':
      return {
        label: 'Update languages',
        before: (data.languages ?? []).join(', '),
        after: operation.values.join(', '),
        destructive: false,
      };
    case 'set_projects':
      return {
        label: 'Update projects',
        before: (data.projects ?? []).map((project) => project.title).join(', '),
        after: operation.values.map((project) => project.title).join(', '),
        destructive: false,
      };
    default:
      // Safety net so a future operation can never render as undefined.
      return { label: 'Update document', destructive: false };
  }
};

export const CopilotProposal = ({
  data,
  explanation,
  operations,
  stale,
  onApply,
  onDiscard,
}: CopilotProposalProps) => {
  // Destructive operations start unselected: they need an explicit opt-in.
  const [selected, setSelected] = useState<boolean[]>(() =>
    operations.map((operation) => !isDestructiveOperation(operation))
  );

  const selectedCount = selected.filter(Boolean).length;

  const toggle = (index: number) =>
    setSelected((prev) => prev.map((value, i) => (i === index ? !value : value)));

  return (
    <div className="rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/50 dark:bg-indigo-900/20 p-3 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
          Proposed changes · {operations.length}
        </span>
        <button
          type="button"
          onClick={onDiscard}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          aria-label="Discard proposal"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        {explanation || 'Here is what I would change.'}
      </p>

      {stale && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/30 p-2 text-[11px] text-amber-800 dark:text-amber-300">
          <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          The document changed since this was generated. Discard it and ask again.
        </div>
      )}

      <ul className="space-y-2">
        {operations.map((operation, index) => {
          const description = describe(data, operation);
          return (
            <li
              key={index}
              className="flex items-start gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2"
            >
              <input
                type="checkbox"
                checked={selected[index] ?? false}
                onChange={() => toggle(index)}
                className="mt-1 w-3.5 h-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                aria-label={`Apply change ${index + 1}`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                  {description.label}
                  {description.destructive && (
                    <span className="text-[9px] uppercase font-bold text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-900/40 px-1.5 py-0.5 rounded">
                      Deletes content
                    </span>
                  )}
                </div>
                {description.before && (
                  <div className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 line-through break-words">
                    {truncate(description.before)}
                  </div>
                )}
                {description.after && (
                  <div className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400 break-words">
                    → {truncate(description.after)}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onApply(operations.filter((_, index) => selected[index]))}
          disabled={stale || selectedCount === 0}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Check className="w-3.5 h-3.5" />
          Apply {selectedCount} change{selectedCount === 1 ? '' : 's'}
        </button>
        <button
          type="button"
          onClick={onDiscard}
          className="rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 text-xs font-semibold px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Discard
        </button>
      </div>
    </div>
  );
};

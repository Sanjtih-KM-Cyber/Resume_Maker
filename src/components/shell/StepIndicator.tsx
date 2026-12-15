import type { AppStep } from '../../types';

const STEPS: { id: AppStep; label: string; number: number }[] = [
  { id: 'upload', label: 'Upload', number: 1 },
  { id: 'interview', label: 'AI Context', number: 2 },
  { id: 'workspace', label: 'Workspace', number: 3 },
];

/** The 1-2-3 stepper shown while the resume is being built. */
export const StepIndicator = ({ current }: { current: AppStep }) => {
  const currentIndex = STEPS.findIndex((step) => step.id === current);

  return (
    <div className="hidden md:flex items-center gap-2 text-sm font-semibold tracking-wide text-slate-500 dark:text-slate-400">
      {STEPS.map((step, index) => {
        const isActive = step.id === current;
        const isDone = index < currentIndex;

        return (
          <div
            key={step.id}
            aria-current={isActive ? 'step' : undefined}
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 transition-colors ${
              isActive
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'
                : isDone
                  ? 'text-slate-700 dark:text-slate-200'
                  : ''
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                isActive || isDone
                  ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                  : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              {step.number}
            </div>
            {step.label}
          </div>
        );
      })}
    </div>
  );
};

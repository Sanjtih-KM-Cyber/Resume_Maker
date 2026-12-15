import { Loader2, Sparkles } from 'lucide-react';

interface SectionRegenerateButtonProps {
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
  label: string;
}

export const SectionRegenerateButton = ({
  loading,
  disabled,
  onClick,
  label,
}: SectionRegenerateButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="flex items-center gap-1 text-[10px] uppercase font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/40 border border-indigo-200 dark:border-indigo-800/50 px-2 py-1 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
  >
    {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
    {label}
  </button>
);

import { Moon, Sun } from 'lucide-react';

interface TopBarProps {
  title: string;
  subtitle: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

/** Global bar for the workspace shell: context on the left, theme on the right. */
export const TopBar = ({ title, subtitle, theme, onToggleTheme }: TopBarProps) => (
  <header className="glass sticky top-0 z-40 border-x-0 border-t-0 px-4 md:px-6 py-3">
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-base md:text-lg font-bold truncate text-slate-900 dark:text-white">
          {title}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{subtitle}</p>
      </div>

      <button
        type="button"
        onClick={onToggleTheme}
        className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400 m3-press"
        aria-label="Toggle Theme"
      >
        {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
      </button>
    </div>
  </header>
);

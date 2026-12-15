import { useState } from 'react';
import { Moon, Palette, Sun } from 'lucide-react';
import { ACCENT_PRESETS } from '../../theme/palette';

interface TopBarProps {
  title: string;
  subtitle: string;
  seed: string;
  onSeedChange: (seed: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

/** Global bar: context on the left, personalization on the right. */
export const TopBar = ({ title, subtitle, seed, onSeedChange, theme, onToggleTheme }: TopBarProps) => {
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <header className="glass sticky top-0 z-40 border-x-0 border-t-0 px-4 md:px-6 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-base md:text-lg font-bold truncate text-slate-900 dark:text-white">
            {title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{subtitle}</p>
        </div>

        <div className="flex items-center gap-1">
          <div className="relative">
            <button
              type="button"
              onClick={() => setPaletteOpen((open) => !open)}
              aria-label="Change accent color"
              aria-expanded={paletteOpen}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400 m3-press"
            >
              <Palette className="w-5 h-5" />
            </button>

            {paletteOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setPaletteOpen(false)} />
                <div className="absolute right-0 top-12 z-50 glass-strong rounded-3xl p-4 w-48">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-2">
                    Accent
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {ACCENT_PRESETS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => onSeedChange(color)}
                        aria-label={`Use accent ${color}`}
                        className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 m3-press ${
                          seed === color ? 'border-slate-900 dark:border-white' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <label className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    Custom
                    <input
                      type="color"
                      value={seed}
                      onChange={(event) => onSeedChange(event.target.value)}
                      className="h-7 w-10 rounded cursor-pointer border border-slate-200 dark:border-slate-700 bg-transparent"
                    />
                  </label>
                </div>
              </>
            )}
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
      </div>
    </header>
  );
};

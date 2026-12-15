import { Sparkles } from 'lucide-react';
import { NAV_GROUPS, type Destination } from './navigation';

interface AppSidebarProps {
  current: Destination;
  workspaceAvailable: boolean;
  onNavigate: (destination: Destination) => void;
}

/**
 * Persistent web navigation. Solid surface for readability; full labels on
 * large screens, an icon rail on medium ones, hidden on mobile (bottom bar).
 */
export const AppSidebar = ({ current, workspaceAvailable, onNavigate }: AppSidebarProps) => (
  <aside className="hidden md:flex md:flex-col shrink-0 md:w-20 lg:w-64 border-r border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl transition-[width] duration-200">
    <div className="flex items-center gap-2 px-4 h-16 border-b border-slate-200 dark:border-slate-800">
      <Sparkles className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" />
      <span className="hidden lg:inline font-bold text-lg tracking-tight text-slate-800 dark:text-white">
        Resume<span className="text-indigo-600 dark:text-indigo-400">AI</span>
      </span>
    </div>

    <nav className="flex-1 p-3 space-y-6 overflow-y-auto" aria-label="Main">
      {NAV_GROUPS.map((group) => (
        <div key={group.name}>
          <p className="hidden lg:block px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
            {group.name}
          </p>
          <div className="space-y-1">
            {group.items.map((item) => {
              const isActive = current === item.id;
              const isMuted = item.needsWorkspace && !workspaceAvailable;
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  title={item.label}
                  className={`w-full flex items-center gap-3 rounded-full px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 m3-press ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  } ${isMuted && !isActive ? 'opacity-50' : ''}`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="hidden lg:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>

    <div className="hidden lg:block p-4 border-t border-slate-200 dark:border-slate-800">
      <p className="text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
        Your work autosaves locally. Use the workspace undo (Ctrl/⌘ + Z) to step back.
      </p>
    </div>
  </aside>
);

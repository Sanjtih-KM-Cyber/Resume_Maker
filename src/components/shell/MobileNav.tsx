import { NAV_GROUPS, type Destination } from './navigation';

interface MobileNavProps {
  current: Destination;
  workspaceAvailable: boolean;
  onNavigate: (destination: Destination) => void;
}

/** Touch-first bottom navigation for small screens. */
export const MobileNav = ({ current, workspaceAvailable, onNavigate }: MobileNavProps) => (
  <nav
    className="md:hidden fixed bottom-0 inset-x-0 z-50 glass border-x-0 border-b-0 px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))]"
    aria-label="Main"
  >
    <div className="flex items-center justify-around">
      {NAV_GROUPS.flatMap((group) => group.items).map((item) => {
        const isActive = current === item.id;
        const isMuted = item.needsWorkspace && !workspaceAvailable;
        const Icon = item.icon;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex flex-col items-center gap-0.5 rounded-2xl px-4 py-1.5 text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 m3-press ${
              isActive
                ? 'bg-indigo-600 text-white'
                : 'text-slate-500 dark:text-slate-400'
            } ${isMuted && !isActive ? 'opacity-50' : ''}`}
          >
            <Icon className="w-5 h-5" />
            {item.shortLabel}
          </button>
        );
      })}
    </div>
  </nav>
);

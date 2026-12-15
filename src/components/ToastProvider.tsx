import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

type ToastKind = 'error' | 'success' | 'info';

interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

type Notify = (message: string, kind?: ToastKind) => void;

const ToastContext = createContext<Notify>(() => {});

/** Shows a transient notification. Must be used under <ToastProvider>. */
export const useToast = () => useContext(ToastContext);

const ICONS: Record<ToastKind, React.ReactNode> = {
  error: <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />,
  success: <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />,
  info: <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />,
};

const STYLES: Record<ToastKind, string> = {
  error: 'border-rose-200 dark:border-rose-900/60',
  success: 'border-emerald-200 dark:border-emerald-900/60',
  info: 'border-indigo-200 dark:border-indigo-900/60',
};

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback<Notify>(
    (message, kind = 'info') => {
      const id = nextId.current++;
      setToasts((prev) => [...prev, { id, message, kind }]);
      setTimeout(() => dismiss(id), 6000);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-2 rounded-lg border ${STYLES[toast.kind]} bg-white dark:bg-slate-900 p-3 text-sm shadow-lg`}
          >
            {ICONS[toast.kind]}
            <span className="flex-1 text-slate-700 dark:text-slate-200 break-words">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

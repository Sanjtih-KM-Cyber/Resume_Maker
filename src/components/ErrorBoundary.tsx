import React from 'react';

interface Props {
  children: React.ReactNode;
  /** `panel` renders a compact fallback for a sub-area (e.g. the PDF preview). */
  variant?: 'page' | 'panel';
}

interface State {
  error: Error | null;
}

/**
 * Safety net: a render error shows a recoverable screen instead of a white page.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary] Uncaught render error:', error, info.componentStack);
  }

  private reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    if (this.props.variant === 'panel') {
      return (
        <div className="h-full w-full flex flex-col items-center justify-center gap-3 p-6 text-center bg-slate-100 dark:bg-slate-950">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            This panel failed to render
          </p>
          <p className="text-xs text-rose-600 dark:text-rose-400 max-w-sm break-words">{error.message}</p>
          <button
            type="button"
            onClick={this.reset}
            className="px-3 py-1.5 rounded-md bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors"
          >
            Try again
          </button>
        </div>
      );
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
        <div className="max-w-lg w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-8 text-center">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Something went wrong
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            The app hit an unexpected error. You can try again, or reload to start fresh.
          </p>
          <pre className="text-left text-xs bg-slate-100 dark:bg-slate-800 text-rose-700 dark:text-rose-400 rounded-lg p-3 mb-6 overflow-auto max-h-40 whitespace-pre-wrap">
            {error.message}
          </pre>
          <div className="flex gap-3 justify-center">
            <button
              type="button"
              onClick={this.reset}
              className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Reload app
            </button>
          </div>
        </div>
      </div>
    );
  }
}

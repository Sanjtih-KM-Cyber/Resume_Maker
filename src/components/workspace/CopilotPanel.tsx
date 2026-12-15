import { motion } from 'motion/react';
import { Loader2, Send, Sparkles, X } from 'lucide-react';
import type { Copilot } from '../../hooks/useCopilot';
import { CopilotProposal } from '../CopilotProposal';

interface CopilotPanelProps {
  copilot: Copilot;
}

export const CopilotPanel = ({ copilot }: CopilotPanelProps) => {
  const { proposal } = copilot;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
      // Mobile: bottom sheet. Desktop: floating panel inside the preview column.
      className="fixed inset-x-0 bottom-0 z-[60] max-h-[80%] rounded-t-[2rem] sm:absolute sm:inset-auto sm:top-0 sm:right-0 sm:h-full sm:max-h-none sm:w-96 sm:rounded-none glass-strong border-x-0 border-b-0 sm:border-x sm:border-b-0 sm:border-l-0 flex flex-col"
    >
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-transparent">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 dark:text-white text-sm">Resume Copilot</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">AI Refinement Assistant</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => copilot.setIsOpen(false)}
          className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md"
          aria-label="Close Copilot"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl rounded-tl-none shadow-sm text-sm text-slate-700 dark:text-slate-200">
          <p>Hi! I'm your Resume Copilot. I propose changes you can review before applying them.</p>
          <ul className="mt-2 text-xs text-slate-500 dark:text-slate-400 space-y-1 list-disc list-inside">
            <li>"Make my summary sound more executive"</li>
            <li>"Shorten bullet points to fix overflow"</li>
            <li>"Move my last job to page 2"</li>
          </ul>
        </div>

        {copilot.history.map((message, index) => (
          <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] p-3 rounded-xl text-sm shadow-sm ${
                message.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-tr-none'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-tl-none'
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}

        {copilot.isLoading && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl rounded-tl-none shadow-sm text-sm text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
              Refining resume...
            </div>
          </div>
        )}

        {proposal && (
          <CopilotProposal
            data={proposal.base}
            explanation={proposal.explanation}
            operations={proposal.operations}
            stale={copilot.proposalIsStale}
            onApply={copilot.apply}
            onDiscard={copilot.discard}
          />
        )}
      </div>

      <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        {copilot.isSelectionValid && copilot.selection && (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-2 text-xs">
            <span className="truncate text-indigo-800 dark:text-indigo-300">
              Scoped to bullet {copilot.selection.bulletIndex + 1}
            </span>
            <button
              type="button"
              onClick={() => copilot.setSelection(null)}
              className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-200"
              aria-label="Clear scope"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <form onSubmit={copilot.submit} className="relative">
          <textarea
            value={copilot.input}
            onChange={(event) => copilot.setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                copilot.send(copilot.input);
              }
            }}
            placeholder={proposal ? 'Review the proposed changes first…' : 'Ask Copilot (Shift+Enter for new line)...'}
            rows={1}
            aria-label="Message the Resume Copilot"
            className="w-full bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-indigo-300 dark:focus:border-indigo-700 focus:bg-white dark:focus:bg-slate-900 rounded-2xl pl-4 pr-12 py-3 text-sm outline-none transition-all dark:text-white resize-none"
            style={{ minHeight: '44px', maxHeight: '150px' }}
            disabled={copilot.isLoading || !!proposal}
          />
          <button
            type="submit"
            disabled={!copilot.input.trim() || copilot.isLoading || !!proposal}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-indigo-600 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </motion.div>
  );
};

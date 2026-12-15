import { motion } from 'motion/react';
import { Loader2, Mail, MessageSquare, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import type { Outreach } from '../../hooks/useOutreach';

export const OutreachPanel = ({ outreach }: { outreach: Outreach }) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-indigo-100 dark:border-indigo-900/50 shadow-sm border-t-4 border-t-indigo-600">
      <h3 className="text-lg font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 mb-4">
        Outreach Settings
      </h3>

      <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1 mb-6">
        <button
          type="button"
          onClick={() => outreach.setOutreachType('linkedin')}
          className={`flex-1 py-2 text-sm font-medium rounded-md flex items-center justify-center gap-2 transition-all ${
            outreach.outreachType === 'linkedin'
              ? 'bg-white dark:bg-slate-700 shadow text-indigo-700 dark:text-indigo-400'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          LinkedIn DM
        </button>
        <button
          type="button"
          onClick={() => outreach.setOutreachType('email')}
          className={`flex-1 py-2 text-sm font-medium rounded-md flex items-center justify-center gap-2 transition-all ${
            outreach.outreachType === 'email'
              ? 'bg-white dark:bg-slate-700 shadow text-indigo-700 dark:text-indigo-400'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Mail className="w-4 h-4" />
          Cold Email
        </button>
      </div>

      <div className="mb-4">
        <label htmlFor="outreach-jd" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Target Job Description
        </label>
        <textarea
          id="outreach-jd"
          value={outreach.targetJobDescription}
          onChange={(e) => outreach.setTargetJobDescription(e.target.value)}
          placeholder="Paste the job requirements here..."
          className="w-full text-sm p-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 h-32 resize-y"
        />
      </div>

      <button
        type="button"
        onClick={outreach.generate}
        disabled={outreach.isGenerating || !outreach.targetJobDescription.trim()}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {outreach.isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
        Generate Pitch
      </button>
    </div>

    {outreach.result && (
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-3">Generated Pitch</h3>
        <div className="prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-4 rounded-lg border border-slate-100 dark:border-slate-800">
          <ReactMarkdown>{outreach.result}</ReactMarkdown>
        </div>
      </div>
    )}
  </motion.div>
);

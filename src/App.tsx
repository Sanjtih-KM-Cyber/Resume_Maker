/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Step1_Upload } from './components/Step1_Upload';
import { Step2_Interview } from './components/Step2_Interview';
import { Step3_Workspace } from './components/Step3_Workspace';
import { AppStep, ResumeData, InterviewCompany } from './types';
import { analyzeResume, generateResume } from './api/resume';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Sun, Moon } from 'lucide-react';
import { useToast } from './components/ToastProvider';
import { ErrorBoundary } from './components/ErrorBoundary';
import { clearWorkspace, loadWorkspace, type PersistedWorkspace } from './state/persistence';
import { useTheme } from './hooks/useTheme';

export default function App() {
  const [step, setStep] = useState<AppStep>('upload');
  const [extractedData, setExtractedData] = useState<{ resumeText: string; targetRole: string; pictureBase64?: string } | null>(null);
  const [interviewQuestions, setInterviewQuestions] = useState<InterviewCompany[]>([]);
  const [finalResumeData, setFinalResumeData] = useState<ResumeData | null>(null);
  const [savedSession, setSavedSession] = useState<PersistedWorkspace | null>(() => loadWorkspace());
  const [initialTemplate, setInitialTemplate] = useState<string | undefined>(undefined);
  const toast = useToast();
  const { theme, toggle: toggleTheme } = useTheme();

  // Step 1 -> 2: Send data to API to get questions
  const handleUploadComplete = async (resumeText: string, targetRole: string, pictureBase64?: string) => {
    try {
      setExtractedData({ resumeText, targetRole, pictureBase64 });

      const questions = await analyzeResume({ resumeText, targetRole });
      
      if (!questions || questions.length === 0) {
        // Skip interview if no questions generated
        setStep('workspace');
        handleInterviewComplete('No work experiences found requiring follow-up.', { resumeText, targetRole, pictureBase64 });
      } else {
        setInterviewQuestions(questions);
        setStep('interview');
      }
    } catch (err: any) {
      toast(err.message || 'An error occurred during analysis', 'error');
    }
  };

  // Step 2 -> 3: Send answers along with original data to generate structured JSON
  const handleInterviewComplete = async (answers: string, overrideData?: { resumeText: string; targetRole: string; pictureBase64?: string }) => {
    try {
      setStep('workspace'); // Show loading state in workspace initially or block here

      const currentData = overrideData || extractedData;

      const data = await generateResume({
        resumeText: currentData?.resumeText ?? '',
        targetRole: currentData?.targetRole,
        interviewAnswers: answers,
      });
      
      // Inject picture if user attached one
      if (currentData?.pictureBase64) {
        data.profileImageBase64 = currentData.pictureBase64;
      }
      
      setFinalResumeData(data as ResumeData);
      // The workspace autosaves from here on; drop the old snapshot eagerly.
      clearWorkspace();
      setSavedSession(null);
      setInitialTemplate(undefined);
    } catch (err: any) {
      toast(err.message || 'An error occurred during generation', 'error');
      setStep('upload'); // Revert to upload if initial generation fails
    }
  };

  const resumeSavedSession = () => {
    if (!savedSession) return;
    setInitialTemplate(savedSession.template);
    setFinalResumeData(savedSession.data);
    setStep('workspace');
  };

  const discardSavedSession = () => {
    clearWorkspace();
    setSavedSession(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50 font-sans tracking-tight transition-colors duration-200">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-8 py-4 sticky top-0 z-50 transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xl tracking-tighter">
            <Sparkles className="w-6 h-6" />
            Resume<span className="text-slate-800 dark:text-slate-200 font-black">AI</span>
          </div>
          
          <div className="flex items-center gap-8 text-sm font-semibold tracking-wide text-slate-400 dark:text-slate-500 hidden md:flex">
            <div className={`flex items-center gap-2 ${step === 'upload' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-800 dark:text-slate-300'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 'upload' ? 'bg-indigo-600 text-white dark:bg-indigo-500' : 'bg-slate-100 dark:bg-slate-800'}`}>1</div>
              Upload
            </div>
            <div className={`flex items-center gap-2 ${step === 'interview' ? 'text-indigo-600 dark:text-indigo-400' : (step === 'workspace' ? 'text-slate-800 dark:text-slate-300' : '')}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 'interview' ? 'bg-indigo-600 text-white dark:bg-indigo-500' : 'bg-slate-100 dark:bg-slate-800'}`}>2</div>
              AI Context
            </div>
            <div className={`flex items-center gap-2 ${step === 'workspace' ? 'text-indigo-600 dark:text-indigo-400' : ''}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 'workspace' ? 'bg-indigo-600 text-white dark:bg-indigo-500' : 'bg-slate-100 dark:bg-slate-800'}`}>3</div>
              Workspace
            </div>
          </div>

          <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400" aria-label="Toggle Theme">
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 h-[calc(100vh-73px)]">
        <AnimatePresence mode="wait">
          {step === 'upload' && (
            <motion.div key="upload" exit={{ opacity: 0, y: -20 }}>
              {savedSession && (
                <div className="max-w-2xl mx-auto mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50 dark:bg-indigo-900/20 px-4 py-3 text-sm">
                  <span className="text-indigo-800 dark:text-indigo-300">
                    You have a saved workspace{savedSession.updatedAt ? ` from ${new Date(savedSession.updatedAt).toLocaleString()}` : ''}.
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={resumeSavedSession}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
                    >
                      Resume
                    </button>
                    <button
                      onClick={discardSavedSession}
                      className="rounded-lg border border-indigo-300 dark:border-indigo-800 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
                    >
                      Discard
                    </button>
                  </div>
                </div>
              )}
              <Step1_Upload onComplete={handleUploadComplete} />
            </motion.div>
          )}

          {step === 'interview' && (
            <motion.div key="interview" exit={{ opacity: 0, y: -20 }}>
              <Step2_Interview questions={interviewQuestions} onComplete={handleInterviewComplete} />
            </motion.div>
          )}

          {step === 'workspace' && (
            <motion.div key="workspace" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full pb-4">
              {!finalResumeData ? (
                <div className="flex flex-col items-center justify-center py-32 text-center h-[60vh]">
                  <div className="w-10 h-10 border-4 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin mb-6" />
                  <h2 className="text-2xl font-bold mb-2 dark:text-slate-100">Compiling ATS-Optimized Document...</h2>
                  <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                    Analyzing missing metrics, injecting powerful action verbs, and structuring for 90%+ ATS match ratios.
                  </p>
                </div>
              ) : (
                <ErrorBoundary variant="panel">
                  <Step3_Workspace initialData={finalResumeData} initialTemplate={initialTemplate} />
                </ErrorBoundary>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

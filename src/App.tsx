import { useState } from 'react';
import { Step1_Upload } from './components/Step1_Upload';
import { Step2_Interview } from './components/Step2_Interview';
import { Step3_Workspace } from './components/Step3_Workspace';
import { AppStep, ResumeData, InterviewCompany, WorkspaceTab, UploadPayload } from './types';
import { analyzeResume, generateResume } from './api/resume';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Sun, Sparkles } from 'lucide-react';
import { useToast } from './components/ToastProvider';
import { ErrorBoundary } from './components/ErrorBoundary';
import { clearWorkspace, loadWorkspace, type PersistedWorkspace } from './state/persistence';
import { useTheme } from './hooks/useTheme';
import { AppSidebar } from './components/shell/AppSidebar';
import { MobileNav } from './components/shell/MobileNav';
import { TopBar } from './components/shell/TopBar';
import { StepIndicator } from './components/shell/StepIndicator';
import { DESTINATION_COPY, type Destination } from './components/shell/navigation';

export default function App() {
  const [step, setStep] = useState<AppStep>('upload');
  const [extractedData, setExtractedData] = useState<UploadPayload | null>(null);
  const [interviewQuestions, setInterviewQuestions] = useState<InterviewCompany[]>([]);
  const [finalResumeData, setFinalResumeData] = useState<ResumeData | null>(null);
  const [savedSession, setSavedSession] = useState<PersistedWorkspace | null>(() => loadWorkspace());
  const [initialTemplate, setInitialTemplate] = useState<string | undefined>(undefined);
  const [initialFontFamily, setInitialFontFamily] = useState<string | undefined>(undefined);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('details');

  const toast = useToast();
  const { theme, toggle: toggleTheme } = useTheme();

  const destination: Destination =
    step !== 'workspace'
      ? 'build'
      : workspaceTab === 'templates'
        ? 'templates'
        : workspaceTab === 'outreach'
          ? 'outreach'
          : 'workspace';

  const navigate = (next: Destination) => {
    if (next === 'build') {
      setStep('upload');
      return;
    }
    if (!finalResumeData) {
      toast('Generate a resume first: upload it and run the ATS draft.', 'info');
      return;
    }
    setWorkspaceTab(next === 'templates' ? 'templates' : next === 'outreach' ? 'outreach' : 'details');
    setStep('workspace');
  };

  const combinedResumeText = (payload: UploadPayload) =>
    [payload.resumeText, payload.profileText].filter(Boolean).join('\n\n');

  // Step 1 -> 2: analyze the upload and generate interview questions.
  const handleUploadComplete = async (payload: UploadPayload) => {
    try {
      setExtractedData(payload);

      const questions = await analyzeResume({
        resumeText: combinedResumeText(payload),
        targetRole: payload.targetRole,
        experienceLevel: payload.experienceLevel,
      });

      if (!questions || questions.length === 0) {
        // No follow-ups needed: go straight to generation.
        setStep('workspace');
        await handleInterviewComplete('No follow-up questions were needed.');
      } else {
        setInterviewQuestions(questions);
        setStep('interview');
      }
    } catch (err: any) {
      toast(err.message || 'An error occurred during analysis', 'error');
    }
  };

  // Step 2 -> 3: compile the structured resume.
  const handleInterviewComplete = async (answers: string) => {
    try {
      if (!extractedData) throw new Error('Missing upload data. Please upload your resume again.');
      setStep('workspace');

      const data = await generateResume({
        resumeText: combinedResumeText(extractedData),
        targetRole: extractedData.targetRole,
        interviewAnswers: answers,
        experienceLevel: extractedData.experienceLevel,
        targetJobDescription: extractedData.jobDescription,
      });

      if (extractedData.pictureBase64) {
        data.profileImageBase64 = extractedData.pictureBase64;
      }
      // Never lose the LinkedIn URL the user gave us, even if the model dropped it.
      if (!data.linkedinUrl && extractedData.linkedinUrl) {
        data.linkedinUrl = extractedData.linkedinUrl;
      }

      setFinalResumeData(data);
      setWorkspaceTab('details');
      // The workspace autosaves from here on; drop the old snapshot eagerly.
      clearWorkspace();
      setSavedSession(null);
      // Freshers start on an education-forward template.
      setInitialTemplate(extractedData.experienceLevel === 'fresher' ? 'entry-level' : undefined);
      setInitialFontFamily(undefined);
    } catch (err: any) {
      toast(err.message || 'An error occurred during generation', 'error');
      setStep('upload'); // Revert to upload if initial generation fails
    }
  };

  const resumeSavedSession = () => {
    if (!savedSession) return;
    setInitialTemplate(savedSession.template);
    setInitialFontFamily(savedSession.fontFamily);
    setFinalResumeData(savedSession.data);
    setWorkspaceTab('details');
    setStep('workspace');
  };

  const discardSavedSession = () => {
    clearWorkspace();
    setSavedSession(null);
  };

  const themeButton = (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle Theme"
      className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400 m3-press"
    >
      {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
    </button>
  );

  const savedSessionBanner = savedSession && (
    <div className="max-w-2xl mx-auto mb-4 flex flex-wrap items-center justify-between gap-3 glass rounded-3xl px-4 py-3 text-sm">
      <span className="text-slate-700 dark:text-slate-200">
        You have a saved workspace
        {savedSession.updatedAt ? ` from ${new Date(savedSession.updatedAt).toLocaleString()}` : ''}.
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={resumeSavedSession}
          className="rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors m3-press"
        >
          Resume
        </button>
        <button
          type="button"
          onClick={discardSavedSession}
          className="rounded-full border border-slate-300 dark:border-slate-700 px-4 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Discard
        </button>
      </div>
    </div>
  );

  // -------------------------------------------------------------------------
  // Before the resume exists: the simple 1-2-3 flow (no dashboard).
  // -------------------------------------------------------------------------
  if (step !== 'workspace') {
    return (
      <div className="min-h-screen flex flex-col text-slate-900 dark:text-slate-50 font-sans tracking-tight">
        <header className="glass sticky top-0 z-50 border-x-0 border-t-0 px-4 md:px-8 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xl tracking-tighter">
              <Sparkles className="w-6 h-6" />
              Resume<span className="text-slate-800 dark:text-slate-200 font-black">AI</span>
            </div>
            <StepIndicator current={step} />
            {themeButton}
          </div>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-8">
          <AnimatePresence mode="wait">
            {step === 'upload' && (
              <motion.div key="upload" exit={{ opacity: 0, y: -20 }}>
                {savedSessionBanner}
                <Step1_Upload onComplete={handleUploadComplete} />
              </motion.div>
            )}

            {step === 'interview' && (
              <motion.div key="interview" exit={{ opacity: 0, y: -20 }}>
                <Step2_Interview questions={interviewQuestions} onComplete={handleInterviewComplete} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // After the resume exists: the workspace dashboard.
  // -------------------------------------------------------------------------
  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex text-slate-900 dark:text-slate-50 font-sans tracking-tight transition-colors duration-200">
      <AppSidebar
        current={destination}
        workspaceAvailable={!!finalResumeData}
        onNavigate={navigate}
      />

      <div className="flex-1 flex flex-col min-w-0 lg:h-full">
        <TopBar
          title={DESTINATION_COPY[destination].title}
          subtitle={DESTINATION_COPY[destination].subtitle}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <main className="flex-1 min-h-0 overflow-y-auto w-full px-4 md:px-6 py-6 pb-28 md:pb-6">
          <div className="max-w-7xl mx-auto h-full">
            <motion.div
              key="workspace"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full pb-4"
            >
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
                  <Step3_Workspace
                    initialData={finalResumeData}
                    initialTemplate={initialTemplate}
                    initialFontFamily={initialFontFamily}
                    activeTab={workspaceTab}
                    onTabChange={setWorkspaceTab}
                  />
                </ErrorBoundary>
              )}
            </motion.div>
          </div>
        </main>
      </div>

      <MobileNav current={destination} workspaceAvailable={!!finalResumeData} onNavigate={navigate} />
    </div>
  );
}

import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, Briefcase, FileText, FileUp, Linkedin, X } from 'lucide-react';
import { motion } from 'motion/react';
import * as pdfjsLib from 'pdfjs-dist';
import { useToast } from './ToastProvider';
import { importLinkedIn } from '../api/resume';
import type { ExperienceLevel, UploadPayload } from '../types';

// Set up pdf.js worker using Vite's ?url to fetch it directly from node_modules
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

interface Step1Props {
  onComplete: (payload: UploadPayload) => void | Promise<void>;
}

export const Step1_Upload: React.FC<Step1Props> = ({ onComplete }) => {
  const toast = useToast();
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [pictureBase64, setPictureBase64] = useState<string | undefined>();
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('experienced');
  const [isLoading, setIsLoading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionProgress, setExtractionProgress] = useState<{ current: number; total: number } | null>(null);

  // LinkedIn import (optional)
  const [jobUrl, setJobUrl] = useState('');
  const [profileUrl, setProfileUrl] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [profileText, setProfileText] = useState('');
  const [importing, setImporting] = useState<'job' | 'profile' | null>(null);

  const importLink = async (kind: 'job' | 'profile') => {
    const url = (kind === 'job' ? jobUrl : profileUrl).trim();
    if (!url) return;

    setImporting(kind);
    try {
      const page = await importLinkedIn({ url, kind });
      if (kind === 'job') setJobDescription(page.text);
      else setProfileText(page.text);
      toast(`${kind === 'job' ? 'Job posting' : 'Profile'} imported.`, 'success');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Import failed. Paste the text instead.', 'error');
    } finally {
      setImporting(null);
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const resumeUploadRef = useRef<HTMLInputElement>(null);

  const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
  const MAX_RESUME_BYTES = 5 * 1024 * 1024;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast('Please choose an image file (JPG or PNG).', 'error');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast('That image is larger than 2 MB. Please pick a smaller one.', 'error');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPictureBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const extractTextFromPDF = async (buffer: ArrayBuffer) => {
    // Throws on failure: the caller surfaces the error instead of continuing
    // with an empty resume.
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      setExtractionProgress({ current: i, total: pdf.numPages });
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map((item: any) => item.str).join(' ') + '\n\n';
    }
    return text;
  };

  const handleResumeFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    const isText = file.type.startsWith('text/') || /\.(txt|md)$/i.test(file.name);

    if (!isPdf && !isText) {
      toast('Unsupported file. Upload a PDF, TXT or MD file.', 'error');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_RESUME_BYTES) {
      toast('That file is larger than 5 MB.', 'error');
      e.target.value = '';
      return;
    }

    setIsExtracting(true);
    setExtractionProgress(null);
    try {
      const text = isPdf
        ? await extractTextFromPDF(await file.arrayBuffer())
        : await file.text();

      if (!text.trim()) {
        toast('No text found in that file. Scanned PDFs need to be pasted as text.', 'error');
        return;
      }
      setResumeText(text);
    } catch (error) {
      console.error('Error reading resume file:', error);
      toast(
        error instanceof Error
          ? error.message
          : 'Failed to read the file. Please try pasting the text manually.',
        'error'
      );
    } finally {
      setIsExtracting(false);
      setExtractionProgress(null);
      if (resumeUploadRef.current) {
        resumeUploadRef.current.value = '';
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeText.trim() || !targetRole.trim()) return;
    setIsLoading(true);
    try {
      await onComplete({
        resumeText,
        targetRole,
        pictureBase64,
        experienceLevel,
        jobDescription: jobDescription || undefined,
        profileText: profileText || undefined,
        linkedinUrl: profileUrl.trim() || undefined,
      });
    } finally {
      // On success this component unmounts; on failure it must be usable again.
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto"
    >
      <div className="mb-8 text-center mt-4">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
          Give your Resume <span className="text-indigo-600 dark:text-indigo-400"> a new ATS friendly look</span>
        </h1>
        <p className="text-lg text-slate-500 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
          Upload your raw background data and target role. We'll extract, analyze, and generate an ATS-optimized standard formatting.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass rounded-[2rem] p-6 md:p-8 space-y-8">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            Target Role / Job Title
          </label>
          <input
            required
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Senior Frontend Engineer"
            className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all shadow-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Where are you in your career?
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup" aria-label="Experience level">
            {([
              ['experienced', 'I have work experience', 'We interview you about your companies and roles.'],
              ['fresher', 'Fresher / early career', 'We focus on projects, coursework and internships.'],
            ] as const).map(([value, label, hint]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={experienceLevel === value}
                onClick={() => setExperienceLevel(value)}
                className={`rounded-2xl border-2 p-3 text-left transition-colors m3-press ${
                  experienceLevel === value
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 dark:border-indigo-500'
                    : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-slate-600'
                }`}
              >
                <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">{hint}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Paste Current Resume / LinkedIn Data
            </label>
            <div>
              <input
                type="file"
                accept=".pdf,.txt"
                className="hidden"
                ref={resumeUploadRef}
                onChange={handleResumeFileUpload}
              />
              <button
                type="button"
                onClick={() => resumeUploadRef.current?.click()}
                disabled={isExtracting}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-400/60 rounded-full hover:bg-indigo-100 dark:hover:bg-indigo-500/30 transition-colors disabled:opacity-50"
              >
                {isExtracting ? (
                  <>
                    <div className="w-3 h-3 border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin" />
                    {extractionProgress
                      ? `Extracting ${extractionProgress.current}/${extractionProgress.total}...`
                      : 'Extracting...'}
                  </>
                ) : (
                  <>
                    <FileUp className="w-3.5 h-3.5" />
                    Upload PDF / TXT
                  </>
                )}
              </button>
            </div>
          </div>
          <textarea
            required
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your textual resume data here, or use the button above to upload a PDF/TXT file."
            className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all h-64 resize-none shadow-sm font-mono text-sm"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4">
          <p className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
            <Linkedin className="w-4 h-4" />
            Import from LinkedIn (optional)
          </p>

          <div className="mt-3 space-y-3">
            <div className="flex gap-2">
              <input
                type="url"
                value={jobUrl}
                onChange={(e) => setJobUrl(e.target.value)}
                placeholder="Job posting link"
                aria-label="LinkedIn job posting link"
                className="flex-1 min-w-0 px-3 py-2 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-indigo-600"
              />
              <button
                type="button"
                onClick={() => importLink('job')}
                disabled={importing !== null || !jobUrl.trim()}
                className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed m3-press"
              >
                {importing === 'job' ? 'Importing…' : 'Import'}
              </button>
            </div>
            {jobDescription && (
              <div className="flex items-start justify-between gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 p-2 text-[11px] text-emerald-800 dark:text-emerald-300">
                <span className="line-clamp-2">Job description imported · {jobDescription.length} characters</span>
                <button type="button" onClick={() => setJobDescription('')} aria-label="Remove imported job description">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="url"
                value={profileUrl}
                onChange={(e) => setProfileUrl(e.target.value)}
                placeholder="LinkedIn profile link"
                aria-label="LinkedIn profile link"
                className="flex-1 min-w-0 px-3 py-2 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-indigo-600"
              />
              <button
                type="button"
                onClick={() => importLink('profile')}
                disabled={importing !== null || !profileUrl.trim()}
                className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed m3-press"
              >
                {importing === 'profile' ? 'Importing…' : 'Import'}
              </button>
            </div>
            {profileText && (
              <div className="flex items-start justify-between gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 p-2 text-[11px] text-emerald-800 dark:text-emerald-300">
                <span className="line-clamp-2">Profile text imported · {profileText.length} characters</span>
                <button type="button" onClick={() => setProfileText('')} aria-label="Remove imported profile text">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            LinkedIn often blocks anonymous imports. If it fails, paste the text in the box above instead.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center justify-between flex-wrap gap-2">
            <span className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              Profile Picture (Optional)
            </span>
            <span className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-1 rounded-md border border-amber-200 dark:border-amber-800 font-medium">
              ⚠️ ATS Note: Recommended only for EU/ME regions. US/UK parsers may reject.
            </span>
          </label>
          <div className="flex items-center gap-4">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleImageUpload}
            />
            {pictureBase64 ? (
               <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-indigo-100 dark:border-indigo-900 shadow-inner group">
                 <img src={pictureBase64} alt="Profile preview" className="w-full h-full object-cover" />
                 <button 
                  type="button" 
                  onClick={() => setPictureBase64(undefined)}
                  className="absolute inset-0 bg-slate-900/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium backdrop-blur-[2px]"
                 >
                   Remove
                 </button>
               </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-16 h-16 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:border-indigo-500 hover:text-indigo-600 dark:hover:border-indigo-400 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all"
              >
                <Upload className="w-6 h-6" />
              </button>
            )}
            <div className="text-sm text-slate-500 dark:text-slate-400">
              Supports JPG, PNG (Max 2MB)
            </div>
          </div>
        </div>

        <button
          disabled={isLoading || !resumeText.trim() || !targetRole.trim()}
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-full transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg m3-press"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analysis in Progress...
            </>
          ) : (
            'Generate ATS Draft →'
          )}
        </button>
      </form>
    </motion.div>
  );
};


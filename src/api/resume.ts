import { apiPost } from './client';
import type { ExperienceLevel, InterviewCompany, ResumeData } from '../../shared/resume';
import type { ResumeOperation } from '../../shared/resumeOps';

/** The AI edit proposal shape returned by the Copilot endpoints. */
export interface CopilotPayload {
  explanation: string;
  operations: ResumeOperation[];
}

export type CopilotHistoryMessage = { role: 'user' | 'assistant'; content: string };

export type SectionTarget =
  | { type: 'summary' }
  | { type: 'skills' }
  | { type: 'work'; workIndex: number };

export const analyzeResume = (input: {
  resumeText: string;
  targetRole: string;
  experienceLevel: ExperienceLevel;
}) => apiPost<InterviewCompany[]>('/api/analyze', input);

export const generateResume = (input: {
  resumeText: string;
  targetRole?: string;
  interviewAnswers?: string;
  experienceLevel: ExperienceLevel;
  targetJobDescription?: string;
}) => apiPost<ResumeData>('/api/generate', input);

export const runCopilot = (input: {
  resumeData: ResumeData;
  userCommand: string;
  conversationHistory: CopilotHistoryMessage[];
  selection?: { workIndex: number; bulletIndex: number };
}) => apiPost<CopilotPayload>('/api/copilot', input);

export const tailorResume = (input: { resumeData: ResumeData; jobDescription: string }) =>
  apiPost<CopilotPayload>('/api/tailor', input);

export const regenerateSection = (input: {
  resumeData: ResumeData;
  section: SectionTarget;
  targetRole: string;
  instruction: string;
}) => apiPost<CopilotPayload>('/api/regenerate-section', input);

export const generateMetrics = (targetRole: string) =>
  apiPost<string[]>('/api/metrics', { targetRole });

export const generateOutreach = (input: {
  resumeData: {
    name: string;
    targetTitle: string;
    topMetrics: string[];
    coreExpertise: string[];
    technicalTools: string[];
    methodologies: string[];
  };
  targetJobDescription: string;
  outreachType: 'linkedin' | 'email';
}) => apiPost<{ pitch: string }>('/api/generate-outreach', input);

export const syncLinkedIn = (input: { summary: string; title?: string }) =>
  apiPost<{ headline: string; about: string }>('/api/linkedin', input);

export const importLinkedIn = (input: { url: string; kind: 'job' | 'profile' }) =>
  apiPost<{ text: string; title: string; sourceUrl: string }>('/api/import/linkedin', input);

export const rephraseBullet = (input: {
  bullet: string;
  roleTitle: string;
  company: string;
  targetRole: string;
}) => apiPost<{ polishedBullet: string }>('/api/rephrase-bullet', input);

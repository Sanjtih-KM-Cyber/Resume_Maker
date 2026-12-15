// The document model lives in `shared/` so the client and server agree on it.
import type { ExperienceLevel } from '../shared/resume';

export type {
  ContactInfo,
  Education,
  ExperienceLevel,
  InterviewCompany,
  Project,
  ResumeData,
  ResumePreferences,
  SkillCategories,
  WorkExperience,
} from '../shared/resume';

// Templates are defined by the catalog; the id type is derived from it.
export type { TemplateId } from './utils/templates/catalog';

/** What the upload screen hands to the rest of the app. */
export interface UploadPayload {
  resumeText: string;
  targetRole: string;
  pictureBase64?: string;
  experienceLevel: ExperienceLevel;
  /** Optional LinkedIn/job-posting text (F4). */
  jobDescription?: string;
  /** Optional text imported from a LinkedIn profile (F4). */
  profileText?: string;
  /** Profile URL the user imported, kept even if the page text lacks it. */
  linkedinUrl?: string;
}

export type AppStep = 'upload' | 'interview' | 'workspace';

export type WorkspaceTab = 'details' | 'templates' | 'outreach' | 'copilot';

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

export type TemplateId =
  | 'reverse-chronological'
  | 'minimalist'
  | 'executive'
  | 'ats-max'
  | 'one-page-condensed'
  | 'combination-hybrid'
  | 'technical'
  | 'project-focused'
  | 'startup-minimal'
  | 'targeted-precision'
  | 'functional-skills'
  | 'career-changer'
  | 'entry-level'
  | 'internship-academic'
  | 'modern-two-column'
  | 'creative-pic'
  | 'corporate-pic'
  | 'hybrid-sidebar'
  | 'academic-cv'
  | 'portfolio-link-grid'
  | 'modern-navy-sidebar'
  | 'creative-teal-split'
  | 'executive-gold-accent'
  | 'emerald-tech-grid'
  | 'corporate-slate'
  | 'warm-amber'
  | 'royal-purple'
  | 'minimalist-crimson'
  | 'vibrant-azure'
  | 'coral-accent'
  | 'monochrome-minimal'
  | 'forest-green-structure'
  | 'vibrant_creative'
  | 'editorial_modern'
  | 'startup_bold'
  | 'minimal_pop'
  | 'compact_hybrid'
  | 'fresh_canvas'
  | 'boardroom_elite'
  | 'global_enterprise'
  | 'mergers_acquisitions'
  | 'sovereign_governance'
  | 'eminent_authority'
  | 'strategic_scale'
  | 'operational_excellence'
  | 'cross_functional'
  | 'p_l_champion'
  | 'agile_transformation'
  | 'faang_optimized'
  | 'matrix_functional'
  | 'systems_architect'
  | 'algorithmic_clean'
  | 'devops_scale'
  // 2026 collection
  | 'signal-2026'
  | 'mono-grid-2026'
  | 'editorial-serif-2026'
  | 'quiet-luxury-2026'
  | 'kinetic-sidebar-2026'
  | 'terminal-2026'
  | 'aurora-split-2026'
  | 'ledger-2026'
  | 'gutter-signal'
  | 'gutter-mono'
  | 'banded-horizon'
  | 'banded-kiln'
  | 'masthead-press'
  | 'masthead-noir'
  | 'monogram-ivory'
  | 'monogram-aurora';

export type AppStep = 'upload' | 'interview' | 'workspace';

export type WorkspaceTab = 'details' | 'templates' | 'outreach' | 'copilot';

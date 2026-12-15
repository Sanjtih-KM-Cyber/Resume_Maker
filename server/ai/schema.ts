import { z } from 'zod';
import type {
  InterviewCompany as SharedInterviewCompany,
  ResumeData as SharedResumeData,
} from '../../shared/resume';
import { ResumeOperationSchema } from '../../shared/resumeOps';

/**
 * Runtime schemas for everything that crosses the API boundary.
 * The document model itself lives in `shared/resume.ts`; this file adds
 * validation and normalization on top of it.
 */

/** String that tolerates null / numbers, trims, and defaults to ''. */
const text = () =>
  z
    .union([z.string(), z.number(), z.boolean(), z.null()])
    .transform((value) => (value === null ? '' : String(value).trim()))
    .default('');

/** String that must be non-empty (request fields). */
const nonEmptyText = (label: string) =>
  z.string({ error: `${label} is required` }).trim().min(1, `${label} is required`);

/** Array of strings, tolerating null and non-string items. */
const textArray = () =>
  z
    .union([z.array(z.unknown()), z.null()])
    .transform((value) =>
      (value ?? []).map((item) =>
        item === null || item === undefined ? '' : String(item).trim()
      )
    )
    .default([]);

const numeric = () =>
  z
    .union([z.number(), z.string(), z.null()])
    .transform((value) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : 0;
    })
    .default(0);

// ---------------------------------------------------------------------------
// Resume document
// ---------------------------------------------------------------------------

export const ContactInfoSchema = z
  .object({
    fullName: text(),
    email: text(),
    phone: text(),
    location: text(),
    targetTitle: text(),
  })
  .prefault({});

export const WorkExperienceSchema = z.object({
  id: text().optional(),
  company: text(),
  roleTitle: text(),
  dates: text(),
  location: text(),
  bullets: textArray(),
  pageBreakBefore: z.boolean().optional(),
});

export const EducationSchema = z.object({
  institution: text(),
  degree: text(),
  graduationYear: text(),
  pageBreakBefore: z.boolean().optional(),
});

export const ProjectSchema = z.object({
  title: text(),
  description: text(),
});

export const SkillCategoriesSchema = z
  .object({
    coreExpertise: textArray(),
    technicalTools: textArray(),
    methodologies: textArray(),
  })
  .prefault({});

export const PreferencesSchema = z
  .object({
    showPhoto: z.boolean(),
    showCertifications: z.boolean(),
    showProjects: z.boolean(),
    showLanguages: z.boolean(),
  })
  .partial()
  .optional();

export const ResumeDataSchema = z.object({
  contactInfo: ContactInfoSchema,
  professionalSummary: text(),
  skills: SkillCategoriesSchema,
  workExperience: z.array(WorkExperienceSchema).default([]),
  education: z.array(EducationSchema).default([]),
  profileImageBase64: text().optional(),
  linkedinUrl: text().optional(),
  portfolioUrl: text().optional(),
  certifications: textArray().optional(),
  projects: z.array(ProjectSchema).optional(),
  languages: textArray().optional(),
  preferences: PreferencesSchema,
});

export type ResumeData = z.infer<typeof ResumeDataSchema>;

// Compile-time guards: the runtime schema and the shared contract must not drift.
type AssertEqual<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
const _resumeContract: AssertEqual<ResumeData, SharedResumeData> = true;
const _interviewContract: AssertEqual<InterviewCompany, SharedInterviewCompany> = true;
void _resumeContract;
void _interviewContract;

/** A fully-normalized empty document, used as the merge base for generation. */
export const emptyResume = (): ResumeData => ({
  contactInfo: ContactInfoSchema.parse({}),
  professionalSummary: '',
  skills: SkillCategoriesSchema.parse({}),
  workExperience: [],
  education: [],
});

// ---------------------------------------------------------------------------
// Request bodies
// ---------------------------------------------------------------------------

export const ExperienceLevelSchema = z.enum(['fresher', 'experienced']).default('experienced');

export const AnalyzeRequestSchema = z.object({
  resumeText: nonEmptyText('resumeText'),
  targetRole: nonEmptyText('targetRole'),
  experienceLevel: ExperienceLevelSchema,
});

export const GenerateRequestSchema = z.object({
  resumeText: nonEmptyText('resumeText'),
  targetRole: text(),
  interviewAnswers: text(),
  experienceLevel: ExperienceLevelSchema,
  targetJobDescription: text(),
});

export const TailorRequestSchema = z.object({
  resumeData: ResumeDataSchema,
  jobDescription: nonEmptyText('jobDescription'),
});

const isUrl = (value: string) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const ImportUrlRequestSchema = z.object({
  url: z.string().trim().max(2048).refine(isUrl, 'Enter a valid http(s) URL'),
  kind: z.enum(['job', 'profile']).default('job'),
});

export const CopilotHistoryMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: text(),
});

export const CopilotSelectionSchema = z.object({
  workIndex: z.number().int().nonnegative(),
  bulletIndex: z.number().int().nonnegative(),
});

export const CopilotRequestSchema = z.object({
  resumeData: ResumeDataSchema,
  userCommand: nonEmptyText('userCommand'),
  conversationHistory: z.array(CopilotHistoryMessageSchema).max(20).default([]),
  selection: CopilotSelectionSchema.optional(),
});

export const MetricsRequestSchema = z.object({
  targetRole: nonEmptyText('targetRole'),
});

export const OutreachProfileSchema = z.object({
  name: text(),
  targetTitle: text(),
  topMetrics: textArray(),
  coreExpertise: textArray(),
  technicalTools: textArray(),
  methodologies: textArray(),
});

export const OutreachRequestSchema = z.object({
  resumeData: OutreachProfileSchema,
  targetJobDescription: nonEmptyText('targetJobDescription'),
  outreachType: z.enum(['linkedin', 'email']).default('email'),
});

export const LinkedinRequestSchema = z.object({
  summary: nonEmptyText('summary'),
  title: text(),
});

export const RephraseRequestSchema = z.object({
  bullet: nonEmptyText('bullet'),
  roleTitle: nonEmptyText('roleTitle'),
  company: nonEmptyText('company'),
  targetRole: nonEmptyText('targetRole'),
});

// ---------------------------------------------------------------------------
// Model response shapes
// ---------------------------------------------------------------------------

export const InterviewCompanySchema = z.object({
  companyName: text(),
  roleTitle: text(),
  tenureYears: numeric(),
  questions: textArray(),
});

export type InterviewCompany = z.infer<typeof InterviewCompanySchema>;

export const AnalyzeResponseSchema = z.union([
  z.array(InterviewCompanySchema),
  z.object({ results: z.array(InterviewCompanySchema).default([]) }),
]);

export const MetricsResponseSchema = z.object({
  metrics: textArray(),
});

export const LinkedinResponseSchema = z.object({
  headline: text(),
  about: text(),
});

export const CopilotResponseSchema = z.object({
  explanation: text(),
  operations: z.array(ResumeOperationSchema).max(20).default([]),
});

export type CopilotResponse = z.infer<typeof CopilotResponseSchema>;

// ---------------------------------------------------------------------------
// Extraction (stage 1 of the generation pipeline)
// ---------------------------------------------------------------------------

export const ExtractedCompanySchema = z.object({
  companyName: text(),
  roleTitle: text(),
  dates: text(),
  location: text(),
  achievements: textArray(),
  technologies: textArray(),
});

export const ExtractedProjectSchema = z.object({
  title: text(),
  description: text(),
  technologies: textArray(),
});

export const ExtractedResumeSchema = z.object({
  contactInfo: z
    .object({
      fullName: text(),
      email: text(),
      phone: text(),
      location: text(),
      linkedinUrl: text(),
      portfolioUrl: text(),
    })
    .prefault({}),
  companies: z.array(ExtractedCompanySchema).default([]),
  education: z.array(EducationSchema).default([]),
  projects: z.array(ExtractedProjectSchema).default([]),
  skills: textArray(),
  coursework: textArray(),
  awards: textArray(),
  certifications: textArray(),
});

export type ExtractedResume = z.infer<typeof ExtractedResumeSchema>;

// ---------------------------------------------------------------------------
// Section regeneration
// ---------------------------------------------------------------------------

export const RegenerateSectionRequestSchema = z.object({
  resumeData: ResumeDataSchema,
  section: z.discriminatedUnion('type', [
    z.object({ type: z.literal('summary') }),
    z.object({ type: z.literal('skills') }),
    z.object({ type: z.literal('work'), workIndex: z.number().int().nonnegative() }),
  ]),
  targetRole: text(),
  instruction: text(),
});

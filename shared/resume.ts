/**
 * The resume document contract shared by the client and the server.
 * Single source of truth for the data model (the server adds runtime
 * validation on top of these types).
 */

export interface ContactInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  targetTitle: string;
}

export interface WorkExperience {
  /** Stable UI identity. Optional: it is not part of the resume content. */
  id?: string;
  company: string;
  roleTitle: string;
  dates: string;
  location: string;
  bullets: string[];
  pageBreakBefore?: boolean;
}

export interface Education {
  institution: string;
  degree: string;
  graduationYear: string;
  pageBreakBefore?: boolean;
}

export interface Project {
  title: string;
  description: string;
}

export interface SkillCategories {
  coreExpertise: string[];
  technicalTools: string[];
  methodologies: string[];
}

export interface ResumePreferences {
  showPhoto: boolean;
  showCertifications: boolean;
  showProjects: boolean;
  showLanguages: boolean;
}

export interface ResumeData {
  contactInfo: ContactInfo;
  professionalSummary: string;
  skills: SkillCategories;
  workExperience: WorkExperience[];
  education: Education[];

  // Optional fields
  profileImageBase64?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  certifications?: string[];
  projects?: Project[];
  languages?: string[];

  // UI preferences
  preferences?: Partial<ResumePreferences>;
}

export interface InterviewCompany {
  companyName: string;
  roleTitle: string;
  tenureYears: number;
  questions: string[];
}

/** Drives the fresher vs. experienced pipeline. */
export type ExperienceLevel = 'fresher' | 'experienced';

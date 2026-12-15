import type { ResumeData } from '../../../shared/resume';

/** Structural families. A template = one layout + one theme. */
export type TemplateLayoutId =
  | 'classic'
  | 'banner'
  | 'sidebar'
  | 'split'
  | 'grid'
  | 'editorial'
  | 'centered'
  | 'masthead'
  | 'monogram'
  | 'rail'
  | 'timeline'
  | 'gutter'
  | 'banded'
  | 'cards'
  | 'infographic'
  | 'compact';

/** Use-case groups shown in the picker. */
export type TemplateGroupId =
  | 'classic-traditional'
  | 'minimal-clean'
  | 'modern-two-column'
  | 'ats-plain'
  | 'creative-design'
  | 'executive-leadership'
  | 'tech-engineering'
  | 'business-roles'
  | 'academic-healthcare'
  | 'entry-student'
  | 'career-hybrid'
  | 'infographic-specialty';

export interface TemplateTheme {
  id: string;
  /** Headings, rules, small accents. */
  accent: string;
  /** Candidate name. */
  name: string;
  text: string;
  muted: string;
  rule: string;
  headerBackground: string;
  headerText: string;
  sidebarBackground: string;
  fontFamily: 'Helvetica' | 'Times-Roman' | 'Courier';
  headingFontFamily: 'Helvetica-Bold' | 'Times-Bold' | 'Courier-Bold';
  headingTransform: 'uppercase' | 'none';
  headingLetterSpacing: number;
  sectionStyle: 'rule' | 'bar' | 'underline' | 'plain' | 'double' | 'tag';
  bullet: 'dot' | 'dash' | 'square' | 'arrow';
  nameTransform: 'none' | 'upper';
  /** Order of the body sections in single-column layouts. */
  sectionOrder: 'standard' | 'skills-first' | 'education-first' | 'experience-first' | 'summary-last';
  /** Alignment of the left header block. */
  headerAlign: 'left' | 'center';
  /** Render the profile photo when the data has one. */
  photo: boolean;
}

export interface TemplateDefinition {
  name: string;
  description: string;
  /** Absent for user-created templates. */
  group?: TemplateGroupId;
  layout: TemplateLayoutId;
  theme: TemplateTheme;
}

export interface TemplateRenderProps {
  data: ResumeData;
  theme: TemplateTheme;
}

export interface TemplateGroup {
  id: TemplateGroupId;
  name: string;
  description: string;
  templates: { id: string; definition: TemplateDefinition }[];
}

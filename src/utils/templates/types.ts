import type { ResumeData } from '../../../shared/resume';
import type { TemplateId } from '../../types';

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
  | 'compact';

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
  layout: TemplateLayoutId;
  theme: TemplateTheme;
}

export interface TemplateRenderProps {
  data: ResumeData;
  theme: TemplateTheme;
}

/** Groups are structural families: one group per layout. */
export interface TemplateGroup {
  id: TemplateLayoutId;
  name: string;
  description: string;
  templates: { id: TemplateId; definition: TemplateDefinition }[];
}

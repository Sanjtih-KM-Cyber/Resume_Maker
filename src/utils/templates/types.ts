import type { ResumeData } from '../../../shared/resume';
import type { TemplateId } from '../../types';

/** Structural families. A template = one layout + one theme. */
export type TemplateLayoutId =
  | 'classic'
  | 'sidebar'
  | 'banner'
  | 'editorial'
  | 'compact'
  | 'grid'
  | 'timeline'
  | 'centered'
  | 'rail'
  | 'split';

export type TemplateGroupId =
  | 'next-gen'
  | 'core'
  | 'modern'
  | 'executive'
  | 'technical'
  | 'academic'
  | 'columnar';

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
  sectionStyle: 'rule' | 'bar' | 'underline' | 'plain';
  /** Render the profile photo when the data has one. */
  photo: boolean;
}

export interface TemplateDefinition {
  name: string;
  description: string;
  /** Only set for built-in catalog templates. */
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
  templates: { id: TemplateId; definition: TemplateDefinition }[];
}

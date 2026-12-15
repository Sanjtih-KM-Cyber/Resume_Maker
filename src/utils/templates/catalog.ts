import type { TemplateDefinition, TemplateGroup, TemplateGroupId } from './types';
import { themes } from './themes';

/**
 * The single template registry.
 *
 * `TemplateId` is derived from these keys, so adding a template here is the
 * only step needed. A template is a layout + a theme; no template
 * re-implements another, and no two share a layout+theme pair
 * (checked by `findDuplicateTemplates`).
 */

const d = (
  name: string,
  description: string,
  group: TemplateGroupId,
  layout: TemplateDefinition['layout'],
  theme: TemplateDefinition['theme']
): TemplateDefinition => ({ name, description, group, layout, theme });

export const TEMPLATE_CATALOG = {
  // 1. Classic & traditional
  'ivy-league-chronological': d('The Ivy League Chronological', 'Centered serif header, hairline rules, the safest format.', 'classic-traditional', 'classic', themes.gold),
  'wall-street-dense': d('The Wall Street Dense', 'Maximum information, minimum margins, no decoration.', 'classic-traditional', 'compact', themes.monochrome),
  'legal-brief': d('The Legal Brief', 'Court-filing structure with framed rules and small caps.', 'classic-traditional', 'editorial', themes.dossier),
  heritage: d('The Heritage', 'Deep navy rail beside an authoritative serif header.', 'classic-traditional', 'rail', themes.navy),
  'editorial-classic': d('The Editorial Classic', 'Wide margins, a book-like column, narrative paragraphs.', 'classic-traditional', 'editorial', themes.slate),
  'government-federal': d('The Government Federal', 'Structured, form-like and screening-friendly.', 'classic-traditional', 'compact', themes.slate),

  // 2. Minimalist & clean
  'swiss-grid': d('The Swiss Grid', 'Asymmetric grid, lowercase labels, no lines.', 'minimal-clean', 'gutter', themes.indigo),
  whisper: d('The Whisper', 'Ultra-fine type, silver hairlines, lots of air.', 'minimal-clean', 'centered', themes.rose),
  'pure-mono': d('The Pure Mono', 'Pure text hierarchy, zero decoration, very ATS-friendly.', 'minimal-clean', 'compact', themes.graphite),
  'soft-slate': d('The Soft Slate', 'Warm off-white page with softly rounded skill pills.', 'minimal-clean', 'classic', themes.slate),
  nordic: d('The Nordic', 'Centered header over a delicate label column.', 'minimal-clean', 'gutter', themes.slate),
  'single-accent-line': d('The Single Accent Line', 'Black and white plus one deliberate accent.', 'minimal-clean', 'classic', themes.teal),

  // 3. Modern two-column
  'left-sidebar': d('The Left Sidebar', 'Tinted sidebar for contact, skills and education.', 'modern-two-column', 'sidebar', themes.navy),
  'right-rail': d('The Right Rail', 'History first, with a quiet right rail of extras.', 'modern-two-column', 'split', themes.slate),
  'split-header': d('The Split Header', 'Full-width banner, then two balanced columns.', 'modern-two-column', 'banner', themes.indigo),
  'asymmetric-editorial': d('The Asymmetric Editorial', 'Oversized accent headers in a narrow column.', 'modern-two-column', 'split', themes.coral),
  'dual-tone': d('The Dual-Tone', 'A bold side column paired with crisp white body.', 'modern-two-column', 'sidebar', themes.violet),
  'timeline-sidebar': d('The Timeline Sidebar', 'A continuous career spine with milestone nodes.', 'modern-two-column', 'timeline', themes.emerald),
  'icon-skill-sidebar': d('The Icon & Skill Sidebar', 'Icon contact rows and grouped tool stacks.', 'modern-two-column', 'sidebar', themes.amber),

  // 4. ATS-optimized & plain
  'universal-parser': d('The Universal Parser', 'Strictly linear, standard headings, clean dates.', 'ats-plain', 'compact', themes.navy),
  'corporate-standard': d('The Corporate Standard', 'Shaded section bars over a linear document.', 'ats-plain', 'classic', themes.navy),
  'recruiter-scan': d('The Recruiter Scan', 'Bold lead-ins built for the six-second skim.', 'ats-plain', 'classic', themes.amber),
  'keyword-matrix': d('The Keyword Matrix', 'Three-column competency block above the history.', 'ats-plain', 'grid', themes.teal),
  'crisp-doc': d('The Crisp Doc', 'A polished word-processor document, no clutter.', 'ats-plain', 'classic', themes.azure),

  // 5. Creative & design-forward
  'studio-color-block': d('The Studio Color Block', 'Bold geometric banner and an oversized name.', 'creative-design', 'banner', themes.coral),
  'portfolio-showcase': d('The Portfolio Showcase', 'Framed page with portfolio link cards.', 'creative-design', 'grid', themes.rose),
  typographic: d('The Typographic', 'Dramatic serif display paired with compact sans.', 'creative-design', 'editorial', themes.violet),
  'pastel-accent': d('The Pastel Accent', 'Marker-style highlights and diamond bullets.', 'creative-design', 'monogram', themes.mint),
  'modular-card': d('The Modular Card', 'Dashboard-style cards for every section.', 'creative-design', 'cards', themes.slate),
  'hand-drawn-accent': d('The Hand-Drawn Accent', 'Sketch underlines and playful headings.', 'creative-design', 'cards', themes.amber),

  // 6. Executive & leadership
  'executive-formal': d('The Executive Formal', 'Serif letter-like page, scope over tasks.', 'executive-leadership', 'editorial', themes.gold),
  'c-suite': d('The C-Suite', 'Dark header block with a highlight row.', 'executive-leadership', 'banner', themes.monochrome),
  boardroom: d('The Boardroom', 'Multi-page rail for headline KPIs and scope.', 'executive-leadership', 'rail', themes.emerald),
  monograph: d('The Monograph', 'Framed masthead with board and advisory columns.', 'executive-leadership', 'masthead', themes.graphite),
  strategist: d('The Strategist', 'Bold vertical stripe beside the executive summary.', 'executive-leadership', 'classic', themes.crimson),
  director: d('The Director', 'Modern slate-blue headers, two-line role blocks.', 'executive-leadership', 'classic', themes.violet),

  // 7. Tech & engineering
  'developer-terminal': d('The Developer Terminal', 'Code-editor feel with monospace labels.', 'tech-engineering', 'compact', themes.tag),
  'tech-stack-matrix': d('The Tech Stack Matrix', 'Categorized stack tags directly under the header.', 'tech-engineering', 'grid', themes.azure),
  'github-readme': d('The GitHub README', 'Docs-style headings and inline code highlights.', 'tech-engineering', 'gutter', themes.graphite),
  'systems-architect': d('The Systems Architect', 'Asymmetric columns for deep engineering detail.', 'tech-engineering', 'split', themes.azure),
  'startup-engineer': d('The Startup Engineer', 'Energetic one-pager that emphasizes shipping.', 'tech-engineering', 'banner', themes.teal),
  'latex-classic': d('The LaTeX Classic', 'Computer-Modern feel, centered small-caps name.', 'tech-engineering', 'centered', themes.forest),

  // 8. Business roles
  'consulting-case': d('The Consulting Case', 'Action, context, quantified result - every bullet.', 'business-roles', 'classic', themes.emerald),
  'sales-achiever': d('The Sales Achiever', 'A key-achievements box with the big numbers.', 'business-roles', 'banner', themes.crimson),
  'marketing-manager': d('The Marketing Manager', 'Tinted header, campaign highlights, tool tags.', 'business-roles', 'banner', themes.rose),
  'project-manager': d('The Project Manager', 'Certification strip and project-scoped entries.', 'business-roles', 'grid', themes.navy),

  // 9. Academic & healthcare
  scholar: d('The Scholar', 'Multi-page academic CV with numbered sections.', 'academic-healthcare', 'centered', themes.gold),
  'lab-fellow': d('The Lab Fellow', 'Research interests beside lab techniques.', 'academic-healthcare', 'gutter', themes.emerald),
  educator: d('The Educator', 'Teaching experience, curriculum and outcomes first.', 'academic-healthcare', 'classic', themes.forest),
  'clinical-professional': d('The Clinical Professional', 'Licenses up top, clinical units in the body.', 'academic-healthcare', 'sidebar', themes.teal),
  'physician-cv': d('The Physician CV', 'Institutional clarity with licensure box.', 'academic-healthcare', 'masthead', themes.slate),
  'pharmacy-lab-tech': d('The Pharmacy & Lab Tech', 'Equipment and methods in a calm single column.', 'academic-healthcare', 'classic', themes.mint),
  'therapist-counselor': d('The Therapist & Counselor', 'Warm rounded headings, populations served.', 'academic-healthcare', 'centered', themes.coral),

  // 10. Entry-level, student & graduate
  'campus-graduate': d('The Campus Graduate', 'Objective, education, honors, coursework.', 'entry-student', 'compact', themes.indigo),
  'internship-seeker': d('The Internship Seeker', 'Projects and leadership up front, skills aside.', 'entry-student', 'sidebar', themes.rose),
  'first-job': d('The First Job', 'Fills one page naturally without looking sparse.', 'entry-student', 'classic', themes.rose),
  'campus-leader': d('The Campus Leader', 'Clubs, student government and volunteer impact.', 'entry-student', 'banner', themes.mint),
  'bootcamp-graduate': d('The Bootcamp Graduate', 'Skills-first with a capstone portfolio block.', 'entry-student', 'grid', themes.coral),

  // 11. Career change, functional & hybrid
  'skills-first-hybrid': d('The Skills-First Hybrid', 'Competency clusters above a compact history.', 'career-hybrid', 'split', themes.teal),
  'career-pivot': d('The Career Pivot', 'A transferable-competencies box leads the page.', 'career-hybrid', 'banded', themes.indigo),
  'pure-functional': d('The Pure Functional', 'Organized by skill, short history at the bottom.', 'career-hybrid', 'grid', themes.slate),
  'returning-to-work': d('The Returning to Work', 'Profile, upskilling and recent work first.', 'career-hybrid', 'centered', themes.mint),
  'portfolio-career': d('The Portfolio Career', 'Parallel roles as separate compact blocks.', 'career-hybrid', 'banded', themes.violet),

  // 12. Infographic & specialty
  'executive-infographic-strip': d('The Executive Infographic Strip', 'Dashboard strip summarizing a whole career.', 'infographic-specialty', 'infographic', themes.navy),
  'full-infographic': d('The Full Infographic', 'Visually rich, minimal text, bright palette.', 'infographic-specialty', 'infographic', themes.coral),
  'photo-resume': d('The Photo Resume', 'Headshot beside personal details (EU/Asia style).', 'infographic-specialty', 'banner', themes.photoSlate),
  'trades-skilled-labor': d('The Trades & Skilled Labor', 'Licenses, tools and safety record up front.', 'infographic-specialty', 'compact', themes.amber),
  'actor-performer': d('The Actor & Performer', 'Headshot, stats, credits by medium.', 'infographic-specialty', 'banner', themes.photoRose),
} satisfies Record<string, TemplateDefinition>;

export type TemplateId = keyof typeof TEMPLATE_CATALOG;

export const DEFAULT_TEMPLATE_ID: TemplateId = 'ivy-league-chronological';

const ENTRIES = Object.entries(TEMPLATE_CATALOG) as [TemplateId, TemplateDefinition][];

const GROUP_ORDER: TemplateGroupId[] = [
  'classic-traditional',
  'minimal-clean',
  'modern-two-column',
  'ats-plain',
  'creative-design',
  'executive-leadership',
  'tech-engineering',
  'business-roles',
  'academic-healthcare',
  'entry-student',
  'career-hybrid',
  'infographic-specialty',
];

const GROUP_META: Record<TemplateGroupId, { name: string; description: string }> = {
  'classic-traditional': { name: 'CLASSIC & TRADITIONAL', description: 'Timeless single-column formats for any industry.' },
  'minimal-clean': { name: 'MINIMALIST & CLEAN', description: 'White space and type do the work.' },
  'modern-two-column': { name: 'MODERN TWO-COLUMN', description: 'Structured columns for dense content.' },
  'ats-plain': { name: 'ATS-OPTIMIZED & PLAIN', description: 'Built to survive parsers.' },
  'creative-design': { name: 'CREATIVE & DESIGN-FORWARD', description: 'Bold color, cards and editorial type.' },
  'executive-leadership': { name: 'EXECUTIVE & LEADERSHIP', description: 'Authority, scope and premium restraint.' },
  'tech-engineering': { name: 'TECH & ENGINEERING', description: 'Stacks, systems and shipping speed.' },
  'business-roles': { name: 'BUSINESS ROLES', description: 'Consulting, sales, marketing and delivery.' },
  'academic-healthcare': { name: 'ACADEMIC & HEALTHCARE', description: 'Research, clinical and education CVs.' },
  'entry-student': { name: 'ENTRY-LEVEL & STUDENT', description: 'First jobs, internships and campus leadership.' },
  'career-hybrid': { name: 'CAREER CHANGE & HYBRID', description: 'Pivots, returns and portfolio careers.' },
  'infographic-specialty': { name: 'INFOGRAPHIC & SPECIALTY', description: 'Visual summaries and niche formats.' },
};

/** One group per use case, in the order above. */
export const TEMPLATE_GROUPS: TemplateGroup[] = GROUP_ORDER.map((id) => ({
  id,
  ...GROUP_META[id],
  templates: ENTRIES.filter(([, definition]) => definition.group === id).map(
    ([templateId, definition]) => ({ id: templateId, definition })
  ),
}));

/** Runtime fallback for stale ids (e.g. an old saved workspace). */
export const getTemplate = (id: string): TemplateDefinition =>
  (TEMPLATE_CATALOG as Record<string, TemplateDefinition>)[id] ??
  TEMPLATE_CATALOG[DEFAULT_TEMPLATE_ID];

/** Two templates must never be the same layout + theme. Used by the eval harness. */
export function findDuplicateTemplates(): string[] {
  const seen = new Map<string, TemplateId>();
  const duplicates: string[] = [];

  for (const [id, definition] of ENTRIES) {
    const key = `${definition.layout}:${definition.theme.id}`;
    const existing = seen.get(key);
    if (existing) duplicates.push(`${existing} and ${id} both use ${key}`);
    else seen.set(key, id);
  }

  return duplicates;
}

export const TEMPLATE_COUNT = ENTRIES.length;

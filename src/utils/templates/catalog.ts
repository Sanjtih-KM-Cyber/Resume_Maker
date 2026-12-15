import type { TemplateId } from '../../types';
import type { TemplateDefinition, TemplateGroup, TemplateGroupId } from './types';
import { themes } from './themes';

/**
 * The single template registry.
 *
 * Declared as `Record<TemplateId, TemplateDefinition>` so the compiler
 * guarantees every id exists exactly once. A template is a layout + a theme;
 * no template re-implements another.
 */

const define = (
  name: string,
  description: string,
  group: TemplateGroupId,
  layout: TemplateDefinition['layout'],
  theme: TemplateDefinition['theme']
): TemplateDefinition => ({ name, description, group, layout, theme });

export const DEFAULT_TEMPLATE_ID: TemplateId = 'reverse-chronological';

export const TEMPLATE_CATALOG: Record<TemplateId, TemplateDefinition> = {
  // --- 2026 collection -----------------------------------------------------
  'signal-2026': define('Signal', 'One accent rule, lots of air. The quiet 2026 default.', 'next-gen', 'classic', themes.mint),
  'mono-grid-2026': define('Mono Grid', 'Monochrome split grid for dense technical histories.', 'next-gen', 'grid', themes.monochrome),
  'editorial-serif-2026': define('Editorial Serif', 'Magazine-style centered serif with violet accents.', 'next-gen', 'editorial', themes.violet),
  'quiet-luxury-2026': define('Quiet Luxury', 'Gold serif sidebar, generous whitespace, senior roles.', 'next-gen', 'sidebar', themes.gold),
  'kinetic-sidebar-2026': define('Kinetic Sidebar', 'Bold warm sidebar with a strong visual rhythm.', 'next-gen', 'sidebar', themes.coral),
  'terminal-2026': define('Terminal', 'Monospace, plain headings, built for engineers who ship.', 'next-gen', 'compact', themes.graphite),
  'aurora-split-2026': define('Aurora Split', 'Deep indigo banner with a headshot and clean body.', 'next-gen', 'banner', themes.photoIndigo),
  'ledger-2026': define('Ledger', 'Green financial serif in a tight one-page frame.', 'next-gen', 'compact', themes.forest),

  // --- Core & ATS ----------------------------------------------------------
  'reverse-chronological': define('Reverse-Chronological', 'The dependable classic: newest role first.', 'core', 'classic', themes.slate),
  minimalist: define('Minimalist', 'Strict black and white, centered and airy.', 'core', 'centered', themes.monochrome),
  executive: define('Executive', 'Premium serif typography with a full accent rail.', 'core', 'rail', themes.gold),
  'ats-max': define('ATS Max', 'Ultra-plain, keyword-friendly, maximum parse rate.', 'core', 'compact', themes.slate),
  'one-page-condensed': define('One-Page Condensed', 'Tight spacing to fit seven-plus years on one page.', 'core', 'compact', themes.navy),
  'targeted-precision': define('Targeted Precision', 'Headline-first banner mapped to the target role.', 'core', 'banner', themes.indigo),
  'startup-minimal': define('Startup Minimal', 'Geometric and airy without the corporate stiffness.', 'core', 'classic', themes.teal),
  'corporate-slate': define('Corporate Slate', 'Conservative navy headings for enterprise roles.', 'core', 'classic', themes.navy),

  // --- Modern & creative ---------------------------------------------------
  vibrant_creative: define('Vibrant Creative', 'High-energy coral banner for creative roles.', 'modern', 'banner', themes.coral),
  editorial_modern: define('Editorial Modern', 'Asymmetric magazine layout with centered type.', 'modern', 'editorial', themes.slate),
  startup_bold: define('Startup Bold', 'Playful amber band with confident headings.', 'modern', 'banner', themes.amber),
  minimal_pop: define('Minimal Pop', 'Clean base with a single rose accent.', 'modern', 'classic', themes.rose),
  compact_hybrid: define('Compact Hybrid', 'Dense but stylized, good for long histories.', 'modern', 'compact', themes.violet),
  fresh_canvas: define('Fresh Canvas', 'Bright mint band, light and optimistic.', 'modern', 'banner', themes.mint),
  'combination-hybrid': define('Combination Hybrid', 'History on the left, skills matrix on the right.', 'modern', 'split', themes.navy),
  technical: define('Technical', 'Engineering-focused, experience as a timeline.', 'modern', 'timeline', themes.azure),
  'project-focused': define('Project-Focused', 'Project outcomes and tools take the lead.', 'modern', 'grid', themes.teal),
  'creative-pic': define('Creative Pic', 'Rose banner with a circular headshot.', 'modern', 'banner', themes.photoRose),

  // --- Executive & leadership ---------------------------------------------
  boardroom_elite: define('Boardroom Elite', 'High-altitude navy serif with a full accent rail.', 'executive', 'rail', themes.navy),
  global_enterprise: define('Global Enterprise', 'Indigo sidebar for enterprise-scale scope.', 'executive', 'sidebar', themes.indigo),
  mergers_acquisitions: define('Mergers & Acquisitions', 'Deal-focused serif with emerald rules.', 'executive', 'editorial', themes.emerald),
  sovereign_governance: define('Sovereign Governance', 'Generous monochrome margins, governance tone.', 'executive', 'editorial', themes.graphite),
  eminent_authority: define('Eminent Authority', 'Prestigious amber serif for industry veterans.', 'executive', 'editorial', themes.amber),
  strategic_scale: define('Strategic Scale', 'Organizational outcomes in a slate grid.', 'executive', 'grid', themes.slate),
  operational_excellence: define('Operational Excellence', 'Clear emerald rules and metric blocks.', 'executive', 'classic', themes.emerald),
  cross_functional: define('Cross Functional', 'Indigo split view for multi-team leaders.', 'executive', 'split', themes.indigo),
  p_l_champion: define('P&L Champion', 'Emerald banner emphasizing budget and scale.', 'executive', 'banner', themes.emerald),
  agile_transformation: define('Agile Transformation', 'Charcoal matrices with tight spacing.', 'executive', 'compact', themes.emerald),

  // --- Technical & engineering --------------------------------------------
  faang_optimized: define('FAANG Optimized', 'Ultra-dense, highly parsable technical format.', 'technical', 'compact', themes.monochrome),
  matrix_functional: define('Matrix Functional', 'Split panes for very dense tool stacks.', 'technical', 'grid', themes.graphite),
  systems_architect: define('Systems Architect', 'Experience as a timeline with violet accents.', 'technical', 'timeline', themes.violet),
  algorithmic_clean: define('Algorithmic Clean', 'Steel blue accents and a clean code aesthetic.', 'technical', 'classic', themes.azure),
  devops_scale: define('DevOps Scale', 'Infrastructure timeline for long service histories.', 'technical', 'timeline', themes.graphite),
  'executive-gold-accent': define('Executive Gold Accent', 'Classic single column lifted by gold headings.', 'technical', 'classic', themes.gold),
  'emerald-tech-grid': define('Emerald Tech Grid', 'Emerald two-column layout for platform engineers.', 'technical', 'grid', themes.emerald),
  'modern-two-column': define('Modern Two-Column', 'Narrow skills sidebar, wide history column.', 'technical', 'sidebar', themes.slate),
  'creative-teal-split': define('Creative Teal Split', 'Teal-tinted sidebar with a soft split.', 'technical', 'sidebar', themes.teal),
  'hybrid-sidebar': define('Hybrid Sidebar', 'Amber sidebar running the full page height.', 'technical', 'sidebar', themes.amber),

  // --- Academic & specialist ----------------------------------------------
  'academic-cv': define('Academic CV', 'Multi-page serif for publications and grants.', 'academic', 'centered', themes.forest),
  'internship-academic': define('Internship & Academic', 'Teal editorial for early-career candidates.', 'academic', 'editorial', themes.teal),
  'career-changer': define('Career Changer', 'Transferable skills and a transition summary.', 'academic', 'classic', themes.amber),
  'functional-skills': define('Functional Skills', 'Large competency blocks in a rose grid.', 'academic', 'grid', themes.rose),
  'entry-level': define('Entry Level', 'Education-forward, compact and friendly.', 'academic', 'compact', themes.mint),
  'portfolio-link-grid': define('Portfolio Link Grid', 'Clickable links and project showcases.', 'academic', 'grid', themes.amber),

  // --- Two-column & photo --------------------------------------------------
  'modern-navy-sidebar': define('Modern Navy Sidebar', 'Dark navy header with a structured sidebar.', 'columnar', 'sidebar', themes.navy),
  'warm-amber': define('Warm Amber', 'Warm classic tone for people-facing roles.', 'columnar', 'classic', themes.coral),
  'royal-purple': define('Royal Purple', 'Violet banner with a stately feel.', 'columnar', 'banner', themes.violet),
  'minimalist-crimson': define('Minimalist Crimson', 'Crimson accents on a restrained classic layout.', 'columnar', 'classic', themes.crimson),
  'vibrant-azure': define('Vibrant Azure', 'Bright azure band, crisp and modern.', 'columnar', 'banner', themes.azure),
  'coral-accent': define('Coral Accent', 'Crimson banner with warm undertones.', 'columnar', 'banner', themes.crimson),
  'corporate-pic': define('Corporate Pic', 'Slate banner with a square-friendly headshot.', 'columnar', 'banner', themes.photoSlate),
  'monochrome-minimal': define('Monochrome Minimal', 'Monospace headings, centered and quiet.', 'columnar', 'centered', themes.graphite),
  'forest-green-structure': define('Forest Green Structure', 'Green serif with underlined sections.', 'columnar', 'classic', themes.forest),
};

const GROUP_ORDER: TemplateGroupId[] = [
  'next-gen',
  'core',
  'modern',
  'executive',
  'technical',
  'academic',
  'columnar',
];

const GROUP_META: Record<TemplateGroupId, { name: string; description: string }> = {
  'next-gen': { name: '2026 COLLECTION', description: 'New layouts for the 2026 hiring cycle.' },
  core: { name: 'CORE & ATS', description: 'Safe, parsable formats for any application.' },
  modern: { name: 'MODERN & CREATIVE', description: 'Personality without losing readability.' },
  executive: { name: 'EXECUTIVE & LEADERSHIP', description: 'Senior scope, budgets and board-level language.' },
  technical: { name: 'TECHNICAL & ENGINEERING', description: 'Dense stacks, tools and systems work.' },
  academic: { name: 'ACADEMIC & SPECIALIST', description: 'Research, early career and transitions.' },
  columnar: { name: 'TWO-COLUMN & PHOTO', description: 'Structured columns and headshot layouts.' },
};

const ENTRIES = Object.entries(TEMPLATE_CATALOG) as [TemplateId, TemplateDefinition][];

export const TEMPLATE_GROUPS: TemplateGroup[] = GROUP_ORDER.map((id) => ({
  id,
  ...GROUP_META[id],
  templates: ENTRIES.filter(([, definition]) => definition.group === id).map(
    ([templateId, definition]) => ({ id: templateId, definition })
  ),
}));

/** Runtime fallback for stale ids (e.g. an old saved workspace). */
export const getTemplate = (id: TemplateId): TemplateDefinition =>
  TEMPLATE_CATALOG[id] ?? TEMPLATE_CATALOG[DEFAULT_TEMPLATE_ID];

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

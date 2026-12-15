import type { TemplateId } from '../../types';
import type { TemplateDefinition, TemplateGroup } from './types';
import { themes } from './themes';
import { LAYOUT_META, LAYOUT_ORDER } from './groups';

/**
 * The single template registry.
 *
 * Declared as `Record<TemplateId, TemplateDefinition>` so the compiler
 * guarantees every id exists exactly once. A template is a layout + a theme;
 * no template re-implements another, and no two share a layout+theme pair
 * (checked by `findDuplicateTemplates`).
 */

const d = (
  name: string,
  description: string,
  layout: TemplateDefinition['layout'],
  theme: TemplateDefinition['theme']
): TemplateDefinition => ({ name, description, layout, theme });

export const DEFAULT_TEMPLATE_ID: TemplateId = 'reverse-chronological';

export const TEMPLATE_CATALOG: Record<TemplateId, TemplateDefinition> = {
  // --- Single column -------------------------------------------------------
  'reverse-chronological': d('Meridian', 'Calm single column with slate rules. The dependable default.', 'classic', themes.slate),
  'signal-2026': d('Signal', 'Mint accents and lots of air. The quiet 2026 look.', 'classic', themes.mint),
  'startup-minimal': d('Sprout', 'Geometric teal, light and optimistic.', 'classic', themes.teal),
  'corporate-slate': d('Anchor', 'Conservative navy headings for enterprise roles.', 'classic', themes.navy),
  minimal_pop: d('Blush', 'Clean base with a single rose accent.', 'classic', themes.rose),
  operational_excellence: d('Verdant', 'Clear emerald rules and metric blocks.', 'classic', themes.emerald),
  algorithmic_clean: d('Circuit', 'Steel blue accents with a clean code aesthetic.', 'classic', themes.azure),
  'executive-gold-accent': d('Gilt', 'Serif headings with a gold underline.', 'classic', themes.gold),
  'career-changer': d('Pivot', 'Transferable skills and a transition summary.', 'classic', themes.amber),
  'minimalist-crimson': d('Ember', 'Restrained crimson accents, warm and direct.', 'classic', themes.crimson),
  'warm-amber': d('Clay', 'Warm coral tone for people-facing roles.', 'classic', themes.coral),
  'forest-green-structure': d('Evergreen', 'Green serif with underlined sections.', 'classic', themes.forest),

  // --- Header band ---------------------------------------------------------
  vibrant_creative: d('Mosaic', 'High-energy coral band for creative roles.', 'banner', themes.coral),
  startup_bold: d('Spark', 'Playful amber band with confident headings.', 'banner', themes.amber),
  fresh_canvas: d('Dew', 'Bright mint band, light and fresh.', 'banner', themes.mint),
  'creative-pic': d('Portrait', 'Rose band with a circular headshot.', 'banner', themes.photoRose),
  p_l_champion: d('Summit', 'Emerald band emphasizing budget and scale.', 'banner', themes.emerald),
  'royal-purple': d('Regal', 'Violet band with a stately feel.', 'banner', themes.violet),
  'vibrant-azure': d('Cobalt', 'Bright azure band, crisp and modern.', 'banner', themes.azure),
  'corporate-pic': d('Headline', 'Slate band with a headshot for corporate roles.', 'banner', themes.photoSlate),
  'coral-accent': d('Flare', 'Crimson band with warm undertones.', 'banner', themes.crimson),
  'targeted-precision': d('Compass', 'Headline-first band mapped to the target role.', 'banner', themes.indigo),
  'aurora-split-2026': d('Aurora', 'Deep indigo banner with a headshot and clean body.', 'banner', themes.photoIndigo),

  // --- Tinted sidebar ------------------------------------------------------
  'quiet-luxury-2026': d('Atelier', 'Gold serif sidebar with generous whitespace.', 'sidebar', themes.gold),
  'kinetic-sidebar-2026': d('Kinetic', 'Bold warm sidebar with strong rhythm.', 'sidebar', themes.coral),
  global_enterprise: d('Continental', 'Indigo sidebar for enterprise-scale scope.', 'sidebar', themes.indigo),
  'modern-two-column': d('Column', 'Narrow skills sidebar, wide history column.', 'sidebar', themes.slate),
  'creative-teal-split': d('Lagoon', 'Teal-tinted sidebar with a soft split.', 'sidebar', themes.teal),
  'hybrid-sidebar': d('Hearth', 'Amber sidebar running the full page height.', 'sidebar', themes.amber),
  'modern-navy-sidebar': d('Harbor', 'Dark navy header with a structured sidebar.', 'sidebar', themes.navy),

  // --- Aside split ---------------------------------------------------------
  'combination-hybrid': d('Hybrid', 'History left, skills matrix right.', 'split', themes.navy),
  cross_functional: d('Intersect', 'Indigo split view for multi-team leaders.', 'split', themes.indigo),

  // --- Split grid ----------------------------------------------------------
  'mono-grid-2026': d('Mono Grid', 'Monochrome split grid for dense histories.', 'grid', themes.monochrome),
  'project-focused': d('Casefile', 'Project outcomes and tools take the lead.', 'grid', themes.teal),
  strategic_scale: d('Blueprint', 'Organizational outcomes in a slate grid.', 'grid', themes.slate),
  matrix_functional: d('Matrix', 'Split panes for very dense tool stacks.', 'grid', themes.graphite),
  'emerald-tech-grid': d('Stack', 'Emerald two-column layout for platform engineers.', 'grid', themes.emerald),
  'functional-skills': d('Competency', 'Large competency blocks in a rose grid.', 'grid', themes.rose),
  'portfolio-link-grid': d('Showcase', 'Links and projects in an amber grid.', 'grid', themes.amber),

  // --- Editorial -----------------------------------------------------------
  'editorial-serif-2026': d('Editorial', 'Centered serif with violet accents.', 'editorial', themes.violet),
  editorial_modern: d('Folio', 'Asymmetric magazine layout with centered type.', 'editorial', themes.slate),
  mergers_acquisitions: d('Capital', 'Deal-focused serif with emerald rules.', 'editorial', themes.emerald),
  sovereign_governance: d('Charter', 'Generous monochrome margins, governance tone.', 'editorial', themes.graphite),
  eminent_authority: d('Laureate', 'Prestigious amber serif for industry veterans.', 'editorial', themes.amber),
  'internship-academic': d('Thesis', 'Teal editorial for early-career candidates.', 'editorial', themes.teal),

  // --- Centered minimal ----------------------------------------------------
  minimalist: d('Quiet', 'Strict black and white, centered and airy.', 'centered', themes.monochrome),
  'academic-cv': d('Dissertation', 'Multi-page serif for publications and grants.', 'centered', themes.forest),
  'monochrome-minimal': d('Whisper', 'Monospace headings, centered and quiet.', 'centered', themes.graphite),

  // --- Masthead ------------------------------------------------------------
  'masthead-press': d('Press', 'Newspaper nameplate with a double rule.', 'masthead', themes.slate),
  'masthead-noir': d('Noir', 'Black and white masthead, high contrast.', 'masthead', themes.monochrome),

  // --- Monogram ------------------------------------------------------------
  'monogram-ivory': d('Ivory', 'Gold monogram above a centered serif header.', 'monogram', themes.gold),
  'monogram-aurora': d('Halo', 'Violet monogram with arrow bullets.', 'monogram', themes.violet),

  // --- Accent rail ---------------------------------------------------------
  executive: d('Executive', 'Premium serif with a full gold rail.', 'rail', themes.gold),
  boardroom_elite: d('Boardroom', 'High-altitude navy serif with a full rail.', 'rail', themes.navy),

  // --- Timeline ------------------------------------------------------------
  technical: d('Trace', 'Engineering experience as an azure timeline.', 'timeline', themes.azure),
  systems_architect: d('Chronology', 'Violet timeline for systems work.', 'timeline', themes.violet),
  devops_scale: d('Pipeline', 'Infrastructure timeline for long service histories.', 'timeline', themes.graphite),

  // --- Label gutter --------------------------------------------------------
  'gutter-signal': d('Margin', 'Navy labels in a left gutter, content on the right.', 'gutter', themes.navy),
  'gutter-mono': d('Index', 'Monospace gutter labels, index-card feel.', 'gutter', themes.graphite),

  // --- Sectioned bands -----------------------------------------------------
  'banded-horizon': d('Horizon', 'Teal-tinted bands for each section.', 'banded', themes.teal),
  'banded-kiln': d('Kiln', 'Warm coral bands with a soft edge.', 'banded', themes.coral),

  // --- Compact / ATS -------------------------------------------------------
  'terminal-2026': d('Terminal', 'Monospace, plain headings, built for engineers.', 'compact', themes.graphite),
  'ledger-2026': d('Balance', 'Green financial serif in a tight one-page frame.', 'compact', themes.forest),
  'ats-max': d('Plain', 'Ultra-plain, keyword-friendly, maximum parse rate.', 'compact', themes.slate),
  'one-page-condensed': d('Single', 'Tight spacing to fit seven-plus years on one page.', 'compact', themes.navy),
  compact_hybrid: d('Dense', 'Dense but stylized, good for long histories.', 'compact', themes.violet),
  agile_transformation: d('Sprint', 'Charcoal matrices with tight spacing.', 'compact', themes.emerald),
  faang_optimized: d('Recruiter', 'Ultra-dense, highly parsable technical format.', 'compact', themes.monochrome),
  'entry-level': d('Debut', 'Education-forward, compact and friendly.', 'compact', themes.mint),
};

const ENTRIES = Object.entries(TEMPLATE_CATALOG) as [TemplateId, TemplateDefinition][];

/** One group per structural family - grouping is derived, never hand-assigned. */
export const TEMPLATE_GROUPS: TemplateGroup[] = LAYOUT_ORDER.map((id) => ({
  id,
  ...LAYOUT_META[id],
  templates: ENTRIES.filter(([, definition]) => definition.layout === id).map(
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

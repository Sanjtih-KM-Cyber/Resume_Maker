# ResumeAI → Production-Grade Rework Plan

> Canonical backlog. Live progress ("where are we / what is next") lives in `STATUS.md`.
> Last updated: 2026-12-15

## Guiding principles

1. **The AI is only as good as the contract around it.** Schema in, schema out, merge never replace.
2. **No silent failures.** Every error is typed, surfaced to the user, and retried only where safe.
3. **Small composable modules** over god files.
4. **Every fix lands with a check** (typecheck, test, or prompt eval).

## Phase overview

| Phase | Name | Priority | Outcome |
|---|---|---|---|
| 0 | Critical lockdown | Day one | Open API, install breakage, and white-screens closed |
| 1 | AI contract & reliability | Highest | The model can never corrupt the document; failures are visible |
| 2 | Copilot with real control | Highest | Memory + typed edit operations + diff/accept UI |
| 3 | Generation quality | High | Staged pipeline, grounding, deterministic post-processing |
| 4 | Client state & persistence | High | Reducer, autosave, correct undo/redo |
| 5 | Backend hardening | High | Auth/rate limits, observability, no leaked internals |
| 6 | Frontend architecture & UX | Medium | Split god component, shared API client, a11y, mobile |
| 7 | Templates | Medium | Registry, no duplicate ids, fallback, lazy load |
| 8 | Quality gates | Medium | Lint, tests, e2e, CI |
| 9 | Ops, docs & deploy | Low | Portable install, correct docs, deploy topology |

---

## Phase 0 — Critical lockdown (day one)

**Goal:** nothing embarrassing can happen on the first deploy.

- [x] `server.ts:18-22` replace `cors({ origin: "*" })` with an allowlist from env (`CORS_ORIGINS`).
- [x] Add rate limiting per IP on all `/api/*` routes. *Implemented as a small zero-dependency fixed-window limiter in `server/middleware/rateLimit.ts` (single-instance); swap for `express-rate-limit` + shared store if the API scales horizontally.*
- [x] `server.ts:23` reduce body limit from `50mb` to `5mb`.
- [x] Stop leaking Groq errors: return `{ error: { code, message } }`, log the real error server-side.
- [x] Fix install portability: `package.json:42` override uses `file:/app/applet/mocks/node-domexception` (Linux absolute path). Point at the local `mocks/` copy (relative), delete the duplicate `app/applet/mocks/`.
- [x] Cross-platform `clean` script (no `rm -rf` on Windows).
- [x] Add a top-level React error boundary with a recoverable fallback screen.

**Done when:** app installs on Windows/Linux/macOS, a bad API response shows an error instead of a white screen, and the API can't be spammed freely.

## Phase 1 — AI contract & reliability

**Goal:** the AI can never corrupt the document, and every failure is visible.

- [x] `server/ai/schema.ts`: zod schemas for `ResumeData` and every request body.
- [x] Validate every request; `/api/generate` must require `resumeText`.
- [x] `deepMergeResume(base, patch)` with required-field validation; **never replace the whole document**. Plus post-merge invariants (`resumeInvariantIssues`) that reject dropped companies / cleared contact fields.
- [x] Validate → repair → retry loop (max 2). Never fall back to `{}`. (`server/ai/groq.ts`)
- [x] One shared JSON-extract/parse helper (kills the six copies). (`server/ai/json.ts`)
- [x] Structured outputs: `json_object` + strict zod validation + repair is used. The SDK supports `json_schema`, but model support is unverified, so it is a config-level upgrade later.
- [x] Wrap Groq calls with `AbortController` timeout + exponential backoff on 429/5xx.
- [x] Model config per task (fast model for extraction/polish, strongest instruction-follower for generation/copilot) in one constants file; remove the 6 hardcoded model names. (`server/config.ts`)
- [x] Prompts move to `server/prompts/*.ts`: real `system` message, delimited user data (`<resume>…</resume>`), explicit output contract. (Few-shot examples: only where they add value.)
- [x] Prompt-injection isolation: instruct the model that delimited content is data, never instructions.
- [x] Boot-time env validation with a clear message if `GROQ_API_KEY` is missing.
- [x] Log latency + token usage per call with a request id.
- [x] Extras: client now surfaces the server's error message (`src/utils/apiError.ts`) in the main flows.

**Done when:** garbage in never crashes the UI, malformed model output is repaired or rejected with a visible error, and no endpoint can wipe fields by omission.

## Phase 2 — Copilot with real control

**Goal:** the assistant edits like a developer, not a text generator.

- [x] Replace "return the whole resume" with typed edit operations:
  - `replace_bullet`, `add_bullet`, `add_company`, `remove_company`, `reorder_work`, `set_page_break`, `rewrite_summary`, `set_skills` (+ `remove_bullet`).
  - Defined once in `shared/resumeOps.ts` (zod schema + type + atomic `applyResumeOperations`), used by both client and server.
- [x] Server returns `{ operations: Op[], explanation: string }`; the client applies them through a validated reducer (`applyResumeOperations`, exhaustive switch, whitelisted ops). The server also simulates the sequence inside the repair loop.
- [x] Send full (trimmed) conversation history + a compact document summary to the server (image/preferences stripped, last 10 messages).
- [x] Diff preview UI with per-change checkboxes and Apply / Discard (`src/components/CopilotProposal.tsx`); global Undo reverts applied batches.
- [x] Scope commands to a selection ("polish this bullet" acts on one bullet) via a Scope button on each bullet.
- [x] Guardrails: destructive ops start unselected and require explicit opt-in; the server rejects removals unless the command expresses removal intent.
- [x] Plain-language "here's what I changed" in the chat (explanation shown before applying and echoed after).
- [x] Shared document model moved to `shared/resume.ts`; `src/types.ts` re-exports it; server schema has compile-time drift guards.

**Done when:** "move my last job to page 2", "shorten the summary", "make bullet 2 metric-driven" all work reliably and are individually reversible.

## Phase 3 — Generation quality

- [x] Split into stages: extract facts → gap questions → grounded generation → deterministic post-processing.
  - `server/ai/extraction.ts` + `server/prompts/extract.ts` (stage 1, cached by text hash)
  - `analyze` questions are built from the extracted facts
  - `generate` is grounded in the extracted facts
- [x] If extraction is empty, stop and tell the user: `/api/analyze` returns `422 NO_WORK_EXPERIENCE` (no hallucinated interview questions).
- [x] Per-section regeneration so user edits survive: `/api/regenerate-section` (summary / skills / one company) returns section-scoped operations; UI buttons on each section; proposals go through the same diff/accept flow.
- [x] Deterministic post-processing in code: sort by date, dedupe skills, rotate action verbs, one verb per company (`shared/resumeUtils.ts`, applied after generation).
- [x] Page budget by measurement: the live PDF preview reports its real page count; "Fit to N pages" trims the lowest-value bullets until the measured count fits.
- [x] Grounding: every company must exist in the extracted facts and every metric number must appear in the source; violations are fed back through the repair loop (`server/ai/grounding.ts`).
- [ ] Optional self-critique pass on the summary only. *(Deferred: optional, costs an extra model call with no measurable benefit yet.)*
- [x] Golden set of 10 resumes + assertions: `npm run eval` (deterministic always; live generation via `EVAL_API_URL`).

## Phase 4 — Client state & persistence

- [x] One reducer + command pattern as the single source of truth (`src/state/resumeEditor.ts`; the workspace now reads `editor.data` and dispatches `edit` / `commit` / `checkpoint` / `undo` / `redo`).
- [x] Autosave to localStorage with restore-on-load (`src/state/persistence.ts`; 500 ms debounce + flush on unmount; a "Resume saved workspace" prompt on the upload screen). *localStorage rather than IndexedDB: a resume is far below the size where IndexedDB pays off.*
- [x] Fix undo/redo: no stale closures, `structuredClone` instead of `JSON.parse(JSON.stringify())`, coalesced debounced entries, timer cleared on unmount.
- [x] Per-action loading/error state + toast system (`ToastProvider`; replaces the `alert()` and the App error banner; API error messages are surfaced).
- [x] Error boundary around the workspace and the PDF renderer (`ErrorBoundary` with a `panel` variant).
- [x] Extra bug found during verification: the upload button stayed stuck on "Analysis in Progress…" after a failed request. `Step1_Upload` now awaits `onComplete` and resets in a `finally`.

## Phase 5 — Backend hardening

- [x] Auth decision: **no auth for now** (public tool). The per-IP rate limiter is the abuse control; revisit if it becomes paid or private.
- [x] `helmet` (strict CSP in production only, dev needs Vite's inline scripts), `compression`, request logging (`[http] METHOD path status ms id`), health check (`/healthz`), graceful shutdown (SIGTERM/SIGINT with a 10s cap).
- [x] `/api/*` 404 handler returning the JSON error envelope instead of SPA HTML.
- [x] Boot-time env validation shared with Phase 1 (+ validated `PORT`).
- [ ] Optional: stream responses so the user sees progress instead of a 10-30 s spinner. *(Deferred: requires reworking every client call site; tracked for later.)*
- [x] Extra: `render.yaml` now declares `healthCheckPath: /healthz`.

## Phase 6 — Frontend architecture & UX

- [x] Split the god component: `Step3_Workspace` is now an orchestrator over hooks (`useResumeActions`, `useCopilot`, `useOutreach`, `usePdfPageBudget`, `useDebouncedValue`, plus the existing `useResumeEditor`) and components (`workspace/CopilotPanel`, `workspace/OutreachPanel`, `workspace/ExperienceEditor`, `workspace/ToggleSwitch`, `workspace/SectionRegenerateButton`, `PdfPreviewPanel`, `PdfDownloadButton`).
- [x] Shared typed `api.ts` client (`src/api/client.ts` + `src/api/resume.ts`) with timeout, abort, and normalized `ApiError`; every fetch call site migrated.
- [x] Debounce PDF generation (400 ms); lazy-load the PDF stack (main bundle 2,586 KB → 1,072 KB); virtualize preview pages (canvas renders only when near the viewport).
- [x] Stable React keys for work entries via `WorkExperience.id` (generated on add, optional in the model). *Bullets stay index-keyed: they are controlled inputs with no per-row local state, so index keys are correct there; a stable id would require changing the bullet model.*
- [x] Persist theme + respect `prefers-color-scheme` (`src/hooks/useTheme.ts`).
- [x] Enforce the advertised 2 MB / image-type limits, and 5 MB for resume files.
- [x] Surface PDF extraction errors and progress (per-page progress, throws instead of returning `''`).
- [x] Step 2: back button, skip, progress that starts above 0%.
- [x] Accessibility: `role="switch"` + `aria-checked` + labelled toggles, `aria-label` on icon-only buttons, `type="button"`, tablist roles, visible focus rings on key controls.
- [x] Mobile layout: stacked panels with sensible heights instead of a cramped 50vh split.
- [x] Extra: `import.meta.env` access made non-Vite-safe (caught by the SSR check).

## Phase 7 — Templates

- [x] Registry + shared layout primitives instead of 2,391 near-duplicate lines: `src/utils/templates/` (`types`, `themes`, `primitives`, `layouts`, `catalog`); `pdfTemplates.tsx` is now a 25-line renderer; `TemplateModernDeck.tsx` deleted.
- [x] Resolve duplicate ids: the catalog is a `Record<TemplateId, TemplateDefinition>`, so every id maps to exactly one layout+theme and duplicates are impossible to ship (checked at runtime by `findDuplicateTemplates`).
- [x] Fallback template for unmatched ids (`getTemplate` falls back to the default instead of a blank PDF).
- [x] Snapshot tests: `eval/templates.tsx` renders every template with fixture data via `renderToBuffer`, asserts a valid PDF, ≥1 page, and no duplicate combos.
- [x] Remove `@ts-ignore` and `as any` casts in `PdfLivePreview.tsx` (typed `RenderParameters`).
- [x] Added the **2026 collection** (8 new templates): Signal, Mono Grid, Editorial Serif, Quiet Luxury, Kinetic Sidebar, Terminal, Aurora Split, Ledger.
- [x] Template picker is now derived from the catalog (no hand-maintained folder list that can drift).
- [x] Custom templates: users can design one in the Template Studio, import/export it as JSON, and delete it. Stored locally (`resumeai.customTemplates.v1`), validated with zod, and resolved by the same renderer (`custom:<uuid>` ids).

## Phase 8 — Quality gates

- [x] ESLint (flat config, `eslint.config.js`) + Prettier (`.prettierrc.json`, `.prettierignore`). `npm run lint` is now ESLint; `npm run typecheck` is `tsc`.
- [x] Vitest (`vitest.config.ts`, `tests/`): 48 tests over the editor reducer, resume utils/date sorting, operation engine, merge + invariants, grounding, and catalog/custom-template integrity.
- [x] Playwright e2e (`playwright.config.ts`, `e2e/resume-flow.spec.ts`): upload → interview → workspace → Copilot edit → PDF download, with the API mocked so it needs no key.
- [x] CI workflow (`.github/workflows/ci.yml`): typecheck, lint, unit tests, eval, build, then a Playwright job.
- [x] Prompt eval script wired into CI (`npm run eval`; the live part activates with `EVAL_API_URL`).

## Phase 9 — Ops, docs & deploy

- [x] `package.json`: renamed `resumeai`, version `1.0.0`, removed the duplicated `vite` dependency, added `engines.node >= 20`, split `build:server` out of `build`.
- [x] README rewritten from scratch: accurate model info, fenced architecture notes, one brand ("ResumeAI"), full setup/deployment/scripts/env reference.
- [x] `index.html`: favicon (`public/favicon.svg`), description, OG/Twitter tags, theme color. Removed leftover `metadata.json` and the empty AI Studio `app/` directory.
- [x] Deployment topology documented: **Vercel frontend + Render backend**. `render.yaml` is backend-only (`npm ci && npm run build:server`), and `server.ts` only serves the SPA when a built `dist/index.html` exists.
- [x] `.nvmrc` + `engines` added. Dockerfile skipped: the split deployment doesn't need one.

---

# Feature Track (post-rework)

New product work requested after the rework. Same rules: each item is done only when verified.

## F1 - Material You + Liquid Glass UI

- [x] Dynamic color: originally a persisted seed picker; **removed on user request** - the palette is fixed to the app's original purple (CSS defaults in `index.css`).
- [x] Tonal role system in CSS variables; Tailwind's slate/indigo scales re-mapped onto the roles so every component inherits the palette.
- [x] Glass reserved for floating layers (top bar, popovers, Copilot, toasts, mobile nav); solid surfaces for content.
- [x] App shell: persistent sidebar (full on `lg`, icon rail on `md`), top bar with context + personalization, mobile bottom navigation.
- [x] Copilot: bottom sheet on mobile, floating panel on desktop.
- [x] `prefers-reduced-motion` and `prefers-reduced-transparency` support.
- [ ] Polish: inner editor card geometry, keyboard command palette for navigation.

## F2 - Fresher / first-timer workflow

- [x] Experience-level mode (`fresher` | `experienced`) on upload, sent with both the analyze and generate requests.
- [x] Extraction also captures projects, coursework, awards/hackathons and certifications.
- [x] Fresher mode never returns `422 NO_WORK_EXPERIENCE`; it interviews about projects/education instead (with a generic fallback when there is nothing to ask about).
- [x] Fresher-specific generation prompt (education/projects first, skills-forward, no fake tenure).
- [x] Workspace empty state for missing work history; freshers start on the education-forward `entry-level` template.

## F3 - ATS accuracy score & optimizer

- [x] Deterministic scorer in `shared/ats.ts` (keyword coverage vs job description, contact completeness, quantified bullets, action verbs, bullet quality, section presence, formatting, length), normalized to 0-100 and unit-tested.
- [x] Score card in the workspace with a per-category breakdown and concrete suggestions (`workspace/AtsScoreCard`).
- [x] Missing-keyword list with one-click insertion into the tools list.
- [x] Job description input feeding the score, plus an "Optimize for this job" action (`/api/tailor`, non-destructive operations only) reviewed through the Copilot diff.
- [x] A job description supplied at upload time is also fed into generation.

## F4 - LinkedIn job / profile import

- [x] `POST /api/import/linkedin` with strict URL validation (http(s), `linkedin.com` or a subdomain only, redirects re-checked), 10s timeout and a 2 MB size cap.
- [x] Job link -> job description text -> tailored generation.
- [x] Profile link -> best-effort text (LinkedIn often blocks it) with a clear message and a paste fallback.
- [x] Upload screen accepts job link, profile link, resume text, or any combination.
- [x] Never bypass a login wall; login-wall responses are detected and reported.

---

## Audit traceability

Every finding from the original code review maps to a phase:

- Open API / CORS / rate limit / body size / error leakage → 0, 5
- Missing validation, unvalidated LLM output → 1
- Prompt injection → 1, 3
- Install portability, Windows scripts → 0, 9
- White-screen / no error boundary / inconsistent error UX → 0, 4
- Duplicated JSON parsing, boot crash, hardcoded model, timeouts, prompts inline → 1
- Health check, logging, shutdown, helmet, API 404, streaming → 5
- Persistence, API client, history bugs, index keys, cloning, PDF per keystroke, theme, image limits, extraction errors, Step 2 nav, god component → 4, 6
- Template duplicates, no fallback, giant template file, lazy loading → 6, 7
- Accessibility, mobile → 6
- Tests / ESLint / CI → 8
- Docs, package metadata, index.html, deployment → 9

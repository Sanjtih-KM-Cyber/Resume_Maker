# STATUS — where we are

> Mutable tracker. The backlog itself is in `PLAN.md`; this file only records state.
> Update this at the end of every work session.

Last updated: 2026-12-15

## Snapshot

| | |
|---|---|
| Current phase | Feature track complete (F1-F4) |
| Status | Done |
| Next action | Redeploy Render + Vercel and smoke-test the new flows |
| Blocked on | Nothing |

## Session log

### 2026-12-15 (session 1)
- Audited the codebase; agreed on the phased plan; wrote `PLAN.md` and this file.
- **Completed Phase 0** (see `PLAN.md`): CORS allowlist, rate limiting, 5 MB body limit, typed error envelope, boot env check, portable install override, cross-platform clean script, top-level error boundary.
- Verified: `npm install`, `npm run lint`, `npm run build`, and a live smoke test (400/429/CORS/static).

### 2026-12-15 (session 2)
- **Completed Phase 1** (see `PLAN.md`):
  - `server/ai/schema.ts` — zod schemas for `ResumeData`, every request body, and model response shapes.
  - `server/ai/merge.ts` — `deepMergeResume` (merge never replace, null = no change, prototype-pollution guard) + `resumeInvariantIssues` (detects dropped companies / cleared fields).
  - `server/ai/json.ts` — one shared JSON extractor (fences, prose, garbage detection).
  - `server/ai/groq.ts` — timeout via `AbortController`, exponential backoff on 429/5xx, error classification (`AI_TIMEOUT`, `AI_RATE_LIMITED`, `AI_UNAVAILABLE`, `AI_AUTH`, `AI_INVALID_OUTPUT`), validate → repair → retry loop, per-call logging (latency + tokens).
  - `server/config.ts` — per-task model config + AI limits, all env-overridable.
  - `server/prompts/*.ts` — all seven prompts, system/user split, delimited untrusted content, injection isolation, explicit output contracts.
  - `server.ts` rewired: request ids, zod validation on every route, merge + invariants for generate/copilot, no inline prompts, no duplicated JSON parsing.
  - `src/utils/apiError.ts` + main flows now display the server's error message.
- Added `zod` dependency; documented new env vars in `.env.example`.
- **Verification:** `npm run lint` clean, `npm run build` clean, unit checks for extraction/merge/invariants/schema coercion all pass, and a live test confirming: `VALIDATION_ERROR` with field details, `x-request-id` header, and `AI_AUTH` (502) mapping on an invalid key.
- Runtime logs exposed a bug: a `401` was being retried. Fixed `isRetryable` to retry only 429 / 5xx / network errors; re-verified (single attempt, `retryable: false`, 502 `AI_AUTH`).

### 2026-12-15 (session 3)
- **Completed Phase 2** (see `PLAN.md`):
  - `shared/resume.ts` (document contract) + `shared/resumeOps.ts` (typed operation schema, atomic apply engine, destructive-op detection).
  - `src/types.ts` now re-exports the shared model; `server/ai/schema.ts` has compile-time drift guards against it.
  - Copilot prompt rewritten around operations, index rules, conversation history and scoped focus.
  - `/api/copilot` now validates `conversationHistory` + `selection`, simulates the op sequence, and blocks destructive ops without removal intent.
  - Client: proposal state, scope button per bullet, history sent with each request, `CopilotProposal` diff card with per-op checkboxes and Apply/Discard, stale-proposal protection.
- **Verification:** `npm run lint` clean, `npm run build` clean, 15 op-engine checks pass (all ops, bounds errors, sequential invalidation, original untouched), and live API checks: missing `userCommand` → 400, negative selection index → 400, >20 history messages → 400, valid request reaches the model (502 `AI_AUTH` with the test key, single attempt).
- **Not verified:** the full model round-trip and the proposal UI in a browser (no valid Groq key in this environment).

### 2026-12-15 (session 4)
- **Completed Phase 3** (see `PLAN.md`):
  - Staged pipeline: extraction (`server/ai/extraction.ts`, hash-cached) → grounded analyze questions → grounded generation → deterministic post-processing.
  - `shared/resumeUtils.ts`: date parsing/sorting, skill dedupe, verb diversification, normalization, page-budget trimming (single source for client + server).
  - Grounding gate (`server/ai/grounding.ts`): invented companies and unsourced metric numbers are rejected and repaired.
  - `422 NO_WORK_EXPERIENCE` when extraction finds no work history.
  - `/api/regenerate-section` (summary / skills / one company) with section-scoped operation validation + workspace UI buttons.
  - Measured page budget: `PdfLivePreview` reports the real page count; "Fit to N pages" trims bullets until it fits.
  - `npm run eval`: 10 fixtures + deterministic assertions (and live mode via `EVAL_API_URL`).
- **Verification:** `npm run lint` clean, `npm run build` clean, `npm run eval` → all 43 deterministic checks pass across the 10 fixtures, and live API checks: regenerate-section request validation (missing/invalid section), analyze and generate reaching the model (502 `AI_AUTH` with the test key).
- **Not verified:** the full model pipeline and the browser UI (no valid Groq key here); optional summary self-critique deliberately deferred.

### 2026-12-15 (session 5)
- **Completed Phase 4** (see `PLAN.md`):
  - `src/state/resumeEditor.ts`: reducer + `useResumeEditor` hook (coalesced edits, commits, checkpoints, capped history, no stale closures, timer cleanup).
  - `src/state/persistence.ts`: localStorage autosave (debounced + flush on unmount) and restore-on-load with a Resume/Discard prompt.
  - `src/components/ToastProvider.tsx`: toast system replacing the alert and the App banner.
  - `ErrorBoundary` gained a `panel` variant; the workspace and PDF preview are wrapped.
  - `Step3_Workspace` now runs on the editor hook; all deep-clone hacks are gone.
  - Fixed the upload button getting stuck on "Analysis in Progress…" after a failure.
- **Verification (real browser, dev server):** upload screen renders with no console errors; injected a saved workspace → Resume prompt → workspace renders (PDF canvas, "1 page" measured, page budget control, autosave persisted); Add Company → Undo → Redo enabled; submitting with a dummy key showed the real API error in a toast and the button recovered.
- **Known dev-only issue observed:** pdf.js worker fails to load in Vite dev (`?import` → 502) and falls back to a fake worker. Production build emits the worker asset correctly. To fix in Phase 6.

### 2026-12-15 (session 6)
- **Completed Phase 5** (see `PLAN.md`), with the decision **no auth for now**:
  - `helmet` security headers with a strict production CSP (Vite dev keeps CSP off), `compression`, HTTP request logging with request ids, `/healthz`, graceful shutdown on SIGTERM/SIGINT, and a JSON `/api/*` 404 handler.
  - Validated `PORT` and added `healthCheckPath` to `render.yaml`.
- **Verification (production build):** `/healthz` → 200 JSON; `/api/does-not-exist` → 404 envelope; CSP/COOP/referrer-policy/HSTS/nosniff/X-Frame-Options headers present; JS asset served gzip; production SPA loads under the CSP with no console errors. Graceful shutdown is wired but POSIX signals can't be sent on Windows, so it wasn't exercised at runtime.
- **Limitation:** the browser tab is hidden in this environment, so the workspace render under the production CSP could not be observed (the dev-server workspace check in session 5 passed).

### 2026-12-15 (session 7)
- **Completed Phase 6** (see `PLAN.md`):
  - `src/api/client.ts` + `src/api/resume.ts`: one typed API client (timeout, abort, `ApiError`); all call sites migrated; `src/utils/apiError.ts` deleted.
  - New hooks: `useTheme`, `useDebouncedValue`, `usePdfPageBudget`, `useCopilot`, `useOutreach`, `useResumeActions`.
  - New components: `workspace/CopilotPanel`, `workspace/OutreachPanel`, `workspace/ExperienceEditor`, `workspace/ToggleSwitch`, `workspace/SectionRegenerateButton`, `PdfPreviewPanel`, `PdfDownloadButton`.
  - `Step3_Workspace` is now an orchestrator (~450 lines, all logic in hooks).
  - PDF stack lazy-loaded and preview pages virtualized; main bundle 2,586 KB → 1,072 KB.
  - Theme persistence/system preference, upload validation (type/size), PDF extraction progress + real errors, Step 2 back/skip/progress, a11y fixes, mobile heights.
  - `WorkExperience.id` added for stable keys; bullet index keys kept deliberately (controlled inputs, no local state).
- **Verification:** `npm run lint` clean; `npm run build` clean with the PDF chunk split out; `npm run eval` passes; SSR render check of all extracted components passes; dev browser load of the upload screen has no console errors.
- **Limitation:** the browser tab is hidden in this environment and React defers the workspace render indefinitely, so the interactive workspace couldn't be re-verified in-browser this session (it was verified in session 5).
- **Known dev-only issue still open:** pdf.js worker fails under Vite dev and falls back to a fake worker; the production build emits the worker correctly.

### 2026-12-15 (session 8)
- **Completed Phase 7** (see `PLAN.md`):
  - Replaced 2,391 lines of near-duplicate template components with an engine: `src/utils/templates/` (`types`, `themes`, `primitives`, `layouts`, `catalog`). A template is now a layout + a theme, nothing is re-implemented.
  - `TemplateId → TemplateDefinition` is a `Record`, so every id is covered exactly once by construction.
  - 6 layout families (classic, sidebar, banner, editorial, compact, grid) × 19 palettes.
  - Added the 2026 collection: Signal, Mono Grid, Editorial Serif, Quiet Luxury, Kinetic Sidebar, Terminal, Aurora Split, Ledger.
  - Template picker derives its groups from the catalog; deleted `TemplateModernDeck.tsx`; `pdfTemplates.tsx` is now a 25-line renderer.
  - Removed the last `@ts-ignore` / `as any` in `PdfLivePreview` (typed `RenderParameters`).
- **Verification:** `npm run lint` clean; `npm run eval` renders **all 61 templates** to valid PDFs (≥1 page each) with no duplicate layout+theme combos and a working fallback; `npm run build` clean (PDF chunk now 1,442 KB, lazy-loaded).
- **Not verified:** the photo templates with a real image (the fixture has no photo; data-URI images behave differently in Node vs the browser).

### 2026-12-15 (session 9)
- **Feature: user-uploaded templates** (requested after Phase 7):
  - `src/utils/templates/customTemplates.ts`: zod-validated JSON spec (`name`, `layout`, `accent`, `sidebar`, `font`, `sectionStyle`, `photo`, optional description), localStorage store with subscriptions, `resolveTemplate` (custom first, then catalog, then default).
  - `src/hooks/useCustomTemplates.ts`, `src/components/TemplateStudio.tsx`, `src/components/TemplateThumbnail.tsx`.
  - Template picker shows a "MY TEMPLATES" section: create in a form with a live preview, import a `.json` file, export, delete (two-step confirm).
  - Template selection is now a `string` id so `custom:<uuid>` works across the workspace, persistence and PDF rendering.
- **Verification:** `npm run lint` clean; `npm run eval` includes custom-template checks (invalid spec rejected, id resolution, renders a valid PDF); SSR render of the picker shows the studio, groups and cards; `npm run build` clean.
- **Note:** custom templates are per-browser (localStorage). Sharing them across devices would need an account or a file export/import round trip.

### 2026-12-15 (session 10)
- **Completed Phase 8** (see `PLAN.md`):
  - ESLint 10 flat config + react-hooks rules, Prettier config/ignore.
  - Fixed the 5 real issues ESLint found: ref writes during render (3 places), a `setState` inside an effect in the interview step (answers are now derived), and a leftover `@ts-ignore`.
  - Vitest: 48 tests in 6 files (reducer, resume utils, operations, merge/invariants, grounding, catalog).
  - Playwright: full journey against a mocked API; it passed in headless Chromium on the first run (34s).
  - CI workflow with a quality job (typecheck, lint, test, eval, build) and a Playwright job.
- **Verification:** `npm run typecheck`, `npm run lint` (0 errors/0 warnings), `npm test` (48 passed), `npm run eval` (all checks), `npm run build`, and `npm run e2e` (1 passed).

### 2026-12-15 (session 11)
- **Completed Phase 9** (see `PLAN.md`):
  - `package.json`: renamed `resumeai`, version `1.0.0`, `engines.node >= 20`, `build:server` split out, duplicated `vite` dependency removed.
  - README fully rewritten (accurate models, fenced architecture notes, setup, scripts, testing, Vercel + Render deployment, CORS checklist).
  - `index.html`: favicon (`public/favicon.svg`), description, OG/Twitter tags, theme color. Deleted `metadata.json` and the leftover `app/` directory.
  - Split deployment documented; `render.yaml` is backend-only; `server.ts` only serves the SPA when a built `dist/index.html` exists.
  - `.nvmrc` and `.gitattributes` added.
- **Verification:** `npm run typecheck`, `npm run lint`, `npm test` (48), `npm run eval`, `npm run build` all pass; `npm run e2e` passed on rerun (the first run failed because Vite forced a full page reload right after the lockfile changed).

### 2026-12-15 (session 12)
- Switched the default models in `server/config.ts`: **`openai/gpt-oss-120b`** for generation and reasoning, **`qwen/qwen3.6-27b`** for fast tasks (each overridable via `GROQ_MODEL_*`).
- Updated `.env.example`. `npm run typecheck` clean.

### 2026-12-15 (session 13)
- **F1 delivered: Material You + Liquid Glass.**
  - `src/theme/palette.ts` + `src/hooks/useAccent.ts`: seed color -> tonal palette, persisted, with an accent picker in the top bar.
  - `src/index.css`: Material role variables, Tailwind slate/indigo remapped onto them, glass materials, reduced-motion/transparency rules.
  - New app shell: `shell/AppSidebar`, `shell/TopBar`, `shell/MobileNav`, `shell/navigation` (one destination model for all three).
  - Workspace tabs are controlled by the shell; Copilot is a bottom sheet on mobile.
- **Verification:** `npm run typecheck`, `npm run lint`, `npm test` (48), `npm run build` all pass; in the browser the shell renders (sidebar, top bar, mobile nav), the dynamic palette is applied (`--m3-light-primary` set from the seed), dark mode switches the tonal roles, glass blur is active, and there are no console errors.

### 2026-12-15 (session 14)
- **Fixed dark-mode contrast:** the Tailwind remap had mapped `slate-200/300/400` onto dark Material roles, which made `dark:text-slate-200/300` invisible. Those scales are no longer remapped (verified in the browser: computed text is light on a dark surface).
- **Fixed Groq rate-limit handling:**
  - retries now honor the provider's Retry-After / "try again in Xs" hint (capped at 20s) instead of a ~0.5s backoff;
  - HTTP 413 (request over the plan's TPM limit) maps to an actionable `AI_RATE_LIMITED` message instead of a generic failure;
  - per-task output caps (`max_tokens`) for every endpoint;
  - the generation prompt no longer repeats the raw resume text (it was sent alongside the extracted facts).
- **Note:** the account's gpt-oss-120b tier allows 8,000 tokens/minute, so large resumes can still hit the limit; the retry now waits it out. The `TT: undefined function` line is a harmless pdf.js font warning.

### 2026-12-15 (session 15)
- **F2 delivered: fresher / first-timer workflow.**
  - Experience-level selector on upload; the level travels with the analyze and generate requests.
  - Extraction now also captures projects, coursework, awards and certifications.
  - Fresher mode skips the `422 NO_WORK_EXPERIENCE` gate, interviews about projects/education (generic fallback if there is nothing), and uses a fresher-specific generation prompt.
  - Empty-state copy in the experience editor; freshers start on the `entry-level` template.
- **F3 delivered: ATS score & optimizer.**
  - `shared/ats.ts`: deterministic 0-100 audit (contact, sections, quantified impact, action verbs, bullet quality, job keywords, formatting, length) with suggestions.
  - `workspace/AtsScoreCard`: live score, per-category bars, missing-keyword chips (one-click add), job-description input.
  - `/api/tailor` + prompt: non-destructive job alignment (summary/skills/bullets only), reviewed through the Copilot diff.
- **F4 delivered: LinkedIn import.**
  - `server/importers/linkedin.ts` + `/api/import/linkedin`: linkedin.com-only URLs (re-checked after redirects), 10s timeout, 2 MB cap, login-wall detection, clear errors with a paste fallback.
  - Upload screen has job-link and profile-link imports; imported profile text joins the resume source, the job description feeds generation.
- **Also fixed:** the Copilot button was under the PDF loading overlay (z-index), which the e2e caught.
- **Verification:** `npm run typecheck`, `npm run lint`, `npm test` (59 tests in 8 files), `npm run build`, `npm run eval`, and `npm run e2e` all pass.

### 2026-12-15 (session 16)
- **UI follow-ups from feedback:**
  - Removed the accent picker (`useAccent`, `theme/palette`); the palette is fixed to the original purple.
  - Dark mode reworked: lower-chroma surfaces, Tailwind's deep `slate-800/900/950` unified onto the Material scale in dark mode, subtler tonal wash, softer glass.
  - Restored the 1-2-3 stepper header for the build flow; the sidebar dashboard only appears once the workspace exists.
  - Upload button contrast fixed (indigo is no longer remapped).
- **Analyze truncation fix:** output cap raised (2500 analyze / 4000 generate), a rule to emit one question per entry when there are many, and `json_validate_failed` now maps to a clear "response was cut off" message.
- **Verification:** `npm run typecheck`, `npm run lint`, `npm test` (59), `npm run build`, `npm run e2e` all pass. Dark-mode aesthetics could not be screenshotted (hidden browser tab), but the tonal values are verified.

### 2026-12-15 (session 17)
- **Template variety:**
  - Thumbnails are now miniatures of the real layout (classic, sidebar, banner, editorial, compact, grid, timeline, centered, rail, split) drawn with each template's palette.
  - Added 4 layouts (timeline, centered, rail, split) → 10 layout families, and redistributed 10 catalog entries so templates are visually distinct. Uniqueness is still enforced by the eval.
- **Workspace tabs:** removed the Outreach tab from the editor strip (Outreach stays in the dashboard nav), added an inline **Resume Copilot** tab, and removed the floating Copilot button. Proposals from regeneration/tailoring now switch to the Copilot tab automatically.
- **Copilot reliability:** output caps raised (copilot 2500 / regenerate 2000 / tailor 2500), and empty/invalid structured generations are retried instead of failing immediately.
- **Output quality:** prompts now explicitly forbid printing `(X)/(Y)/(Z)` labels and cap bullet length; the X-Y-Z formula is a structure, not text.
- **Verification:** typecheck, lint, 59 tests, build, eval (61 templates across 10 layouts) and e2e all pass.

### 2026-12-15 (session 18)
- UI polish from feedback:
  - PDF preview: no shadow/ring around the page, and the loading spinner only appears on the first load (no flashing on every re-render).
  - "Question N" pill moved into normal flow so the scroll container can't clip it.
  - Dark glass: removed the white inset highlight that read as a smudge.
  - ATS card: verdict label (`Weak` / `Needs work` / `Strong`) and an "Improve your score with Copilot" action that targets the weakest category.
- Verified: typecheck, lint, 59 tests, build.

### 2026-12-15 (session 19)
- PDF preview no longer flashes on re-render: pages are keyed off the rendered document (not the transient null blob from `BlobProvider`), and the canvas size is only reassigned when it actually changes.
- Verified: typecheck, lint, build.

### 2026-12-15 (session 20)
- **Copilot empty-JSON failures:** gpt-oss now runs with `reasoning_effort: 'low'` (reasoning tokens were eating the whole completion budget), and after the repair attempts `generateJson` makes one plain-text fallback call and extracts the JSON itself.
- **Lag / freezing:** `BlobProvider` / `PDFDownloadLink` were receiving a brand-new document element on every re-render, so the PDF was rebuilt constantly. The document is now memoized on `[data, templateId, fontFamily]`.
- **Fonts:** 12 body fonts (Inter, Lato, Open Sans, Source Sans 3, IBM Plex Sans, Montserrat, Nunito, Roboto Slab, Merriweather, Playfair Display, Lora, IBM Plex Mono) registered from @fontsource WOFF files on jsDelivr, with a picker in the Templates tab and a safe fallback to built-in PDF fonts when unavailable. Persisted with the workspace.
- **Verified:** rendering a real PDF in Node with the Inter WOFF works; typecheck, lint, 59 tests and build pass.

### 2026-12-15 (session 21)
- **Template system rebuilt:**
  - 14 structural families (added gutter, banded, masthead, monogram).
  - Every template renamed (Meridian, Signal, Atelier, Charter, Mono Grid, ...) and **grouping is now derived from the layout**, not hand-assigned.
  - 69 templates total (8 new designs), all unique layout+theme combinations (enforced by the eval).
  - Theme patterns extended: double/tag section headings, bullet styles (dot/dash/square/arrow), name casing.
- **Copilot can now edit what users asked for:** new `set_contact` (including `linkedinUrl` / `portfolioUrl`) and `set_education_page_break` operations.
- **LinkedIn is captured end to end:** extraction reads `linkedinUrl`/`portfolioUrl`, the profile URL the user imports is kept even if the page text lacks it, and the generation prompt preserves them.
- **Verified:** typecheck, lint, 60 tests, eval (69 templates across 14 layouts), build.

### 2026-12-15 (session 22)
- **Bullet glyph fix:** the marker is now drawn with a built-in font (a custom body font could mangle `•` into a wrong glyph).
- **Templates differ structurally, not just by color:** themes now carry a section order (5 orders: standard, skills-first, education-first, experience-first, summary-last) and a header alignment, applied across the single-column layouts.
- **Verified:** typecheck, lint, 60 tests, eval (69 templates), build.

### 2026-12-15 (session 23)
- **68-template catalog** built from the requested list: every template has its intended name and description, and they are grouped into the 12 use-case groups (Classic, Minimal, Two-Column, ATS, Creative, Executive, Tech, Business, Academic/Healthcare, Entry-Level, Career Hybrid, Specialty).
  - `TemplateId` is now derived from the catalog keys (`keyof typeof TEMPLATE_CATALOG`), so the id list can never drift.
  - Added `cards` and `infographic` layout families (16 total).
  - Every template has a unique layout+theme pair (enforced by the eval).
- **Fonts expanded to 25**: 7 new webfonts (Roboto, Poppins, Raleway, Jost, EB Garamond, Libre Baskerville, JetBrains Mono) plus system-font aliases (Calibri, Arial, Helvetica Neue, Georgia, Cambria, Times New Roman) that map to the closest built-in PDF font.
- **Verified:** typecheck, lint, 60 tests, eval (68 templates, no duplicates), build.

### 2026-12-15 (session 24)
- **Copilot can now edit every field.** New operations: `update_company`, `update_education`, `add_education`, `remove_education`, `set_certifications`, `set_languages`, `set_projects` (on top of `set_contact` and `set_education_page_break`). `remove_education` is treated as destructive and needs explicit confirmation.
- The Copilot prompt now states that it can edit every field instead of refusing.
- The proposal UI describes every operation, with a safety default so a future op can never render as `undefined`.
- **PDF preview is sharper:** it now measures the page slot instead of the padded container (the canvas was wider than its slot and got downscaled).
- **Verified:** typecheck, lint, 63 tests, build, eval.

### 2026-12-15 (session 25)
- **Preview sharpness:** the page canvas now tracks its slot with a `ResizeObserver` and re-renders whenever the width changes. Previously it measured once, so any later layout change made the browser rescale the canvas (blur).
- **Template switching lag:** the PDF uses deferred template/font values (the picker updates instantly while the heavy rebuild runs at a lower priority), and the template grid animates opacity instead of height.
- **Verified:** typecheck, lint, tests, build.

## Done

- [x] Phase 0 — Critical lockdown
- [x] Phase 1 — AI contract & reliability
- [x] Phase 2 — Copilot with real control
- [x] Phase 3 — Generation quality
- [x] Phase 4 — Client state & persistence
- [x] Phase 5 — Backend hardening
- [x] Phase 6 — Frontend architecture & UX
- [x] Phase 7 — Templates
- [x] Phase 8 — Quality gates
- [x] Phase 9 — Ops, docs & deploy

## In progress

- Nothing.

## Next up

1. Push the `rework` branch and open a PR.
2. Redeploy: Render (`CORS_ORIGINS` = Vercel origin) + Vercel (`VITE_API_URL` = Render URL).
3. Optional follow-ups: streaming AI responses, live eval with a real key, photo-template browser check.

## Open decisions

- **Auth**: decided 2026-12-15 - **none for now** (public tool, rate-limited). Revisit if paid/private.
- **Deployment topology**: decided 2026-12-15 - **split**: frontend on Vercel, backend on Render. Consequences: `CORS_ORIGINS` must be set on Render to the Vercel origin, `VITE_API_URL` must be set on Vercel to the Render API URL, and the Express `dist/` static serving is unused in this setup.
- **Model choice per task**: confirm which models are available in the Groq account (defaults are env-overridable in `server/config.ts`).

## How to resume in a fresh session

1. Read `PLAN.md` (backlog) and this file (state).
2. Trust the "Next action" row above.
3. When a task is finished, tick it in `PLAN.md`, move it to "Done" here, and update the snapshot.

# ResumeAI

An ATS-focused resume builder. Upload your current resume, answer a few targeted questions, and get a structured, tailored resume with a live PDF preview, a diff-reviewed AI copilot, and 60+ templates.

The AI never silently rewrites your document: generated content is schema-validated, grounded against the facts you supplied, and repaired (not truncated) when it fails. Copilot edits are returned as typed operations that you review before applying.

---

## Features

- **Three-step flow**: upload -> AI interview -> workspace.
- **Grounded generation**: facts are extracted first; companies and metric numbers that aren't in your source material are rejected and repaired.
- **AI interview**: metric-driven follow-up questions per company (including the >4-year tenure / promotion question).
- **Resume Copilot**: typed edit operations (`replace_bullet`, `add_company`, `set_page_break`, ...) with a before/after diff, per-change acceptance, and destructive-change confirmation.
- **Scoped commands**: target one bullet and the copilot edits just that bullet.
- **Section regeneration**: regenerate the summary, skills, or a single company without touching the rest.
- **61 built-in templates** across 6 layout families, plus a **Template Studio** to design/import/export your own (JSON).
- **Live PDF preview** with measured page counts and a "fit to N pages" budget.
- **Autosave** to localStorage, undo/redo, dark mode.
- **Outreach tools**: cold LinkedIn DM / email pitch, LinkedIn headline and About section.

## Tech stack

React 19 · TypeScript · Vite 6 · Tailwind CSS 4 · motion · Express 4 · Groq SDK · `@react-pdf/renderer` · pdf.js · zod

## Project structure

```
server.ts                 Express entry (API, optional SPA serving, health check)
server/
  ai/                     schemas, Groq wrapper, merge, grounding, extraction
  prompts/                one file per AI task
  config.ts               models and AI limits
  middleware/             rate limiting
shared/
  resume.ts               document model shared by client and server
  resumeOps.ts            typed edit operations + atomic apply engine
  resumeUtils.ts         deterministic helpers (sorting, dedupe, trimming)
src/
  api/                    typed API client
  components/             UI (workspace/, TemplateStudio, ...)
  hooks/                  editor, copilot, outreach, page budget, theme
  state/                  editor reducer + persistence
  utils/templates/        template engine (themes, layouts, catalog)
tests/                    Vitest unit tests
e2e/                      Playwright end-to-end test
eval/                     prompt/template eval harness + fixtures
public/                   static assets
```

## Getting started

### Prerequisites

- Node.js 20+ (see `.nvmrc`)
- A Groq API key: https://console.groq.com

### Install and run

```bash
npm install
cp .env.example .env   # then set GROQ_API_KEY
npm run dev
```

The app runs at http://localhost:3000 (Vite is embedded in the Express server during development).

### Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `GROQ_API_KEY` | backend | **Required.** Groq API key. |
| `CORS_ORIGINS` | backend | Comma-separated allowed frontend origins. Required when the frontend is on another domain. |
| `VITE_API_URL` | frontend | API origin. Empty in local dev, the Render URL on Vercel. |
| `RATE_LIMIT_MAX` / `RATE_LIMIT_WINDOW_MS` | backend | Per-IP limits on `/api/*` (default 30 / 60s). |
| `GROQ_MODEL_GENERATION` / `GROQ_MODEL_REASONING` / `GROQ_MODEL_FAST` | backend | Model per task. |
| `GROQ_TIMEOUT_MS` / `GROQ_MAX_RETRIES` / `AI_MAX_REPAIR_ATTEMPTS` | backend | AI resilience knobs. |
| `CSP_CONNECT_SRC` | backend | Extra origins for the CSP when this server serves the HTML. |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Express + Vite dev server |
| `npm run build` | Builds the frontend and the server bundle |
| `npm run build:server` | Server bundle only (used by Render) |
| `npm start` | Runs the built server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm test` | Vitest unit tests |
| `npm run e2e` | Playwright end-to-end test (API mocked, no key needed) |
| `npm run eval` | Deterministic prompt/template eval; live mode with `EVAL_API_URL` |

## Testing and quality

- **Vitest** covers the editor reducer, resume utilities, the operation engine, merge/invariants, grounding, and template catalog integrity.
- **Playwright** walks the full journey (upload -> interview -> workspace -> Copilot edit -> PDF download) with the API mocked, so it runs without a key.
- **Eval harness** renders every template to a real PDF and checks catalog uniqueness; with `EVAL_API_URL` it also runs 10 resume fixtures through the live generation pipeline.
- **CI** (`.github/workflows/ci.yml`) runs typecheck, lint, tests, eval and build, then Playwright.

## Deployment

The app is deployed split: **frontend on Vercel**, **backend on Render**.

### Backend (Render)

- Build command: `npm ci && npm run build:server`
- Start command: `npm start`
- Health check: `/healthz`
- Environment: `GROQ_API_KEY`, and `CORS_ORIGINS` set to your Vercel origin.

### Frontend (Vercel)

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Environment: `VITE_API_URL` = your Render service URL (e.g. `https://resumai-backend.onrender.com`).

### CORS checklist

`CORS_ORIGINS` must contain the **exact** origin of the frontend (scheme + host, no trailing slash), for example:

```
CORS_ORIGINS=https://resume-maker.vercel.app
```

Vercel preview deployments use different URLs. Either add them too (comma-separated) or test against the stable production domain. If this is not set, the browser will block every API call.

## Architecture notes

- **Generation pipeline**: extract facts -> interview questions -> grounded generation -> deterministic post-processing (sort, dedupe, verb diversification). Grounding failures are fed back to the model for repair before anything reaches the UI.
- **Copilot**: the model returns operations, not a document. The server validates them against the document and simulates the sequence; the client shows a diff and applies only what you accept.
- **Templates**: a template is a layout + a theme. `TemplateId -> { layout, theme }` is a `Record`, so every id is covered exactly once and no two templates share the same combination.

## License

Source files carry `SPDX-License-Identifier: Apache-2.0`. A `LICENSE` file has not been added to the repository yet.

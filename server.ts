import 'dotenv/config';
import express from "express";
import path from "path";
import { existsSync } from "fs";
import { randomUUID } from "crypto";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import type { ZodError } from "zod";
import { rateLimit } from "./server/middleware/rateLimit";
import { AiError, generateJson, generateText } from "./server/ai/groq";
import { deepMergeResume, resumeInvariantIssues } from "./server/ai/merge";
import { applyResumeOperations, isDestructiveOperation, type ResumeOperation } from "./shared/resumeOps";
import { normalizeResume } from "./shared/resumeUtils";
import { extractResume } from "./server/ai/extraction";
import { groundingIssues } from "./server/ai/grounding";
import { fetchLinkedInPage, ImportError } from "./server/importers/linkedin";
import {
  AnalyzeRequestSchema,
  AnalyzeResponseSchema,
  CopilotRequestSchema,
  CopilotResponseSchema,
  ImportUrlRequestSchema,
  RegenerateSectionRequestSchema,
  GenerateRequestSchema,
  LinkedinRequestSchema,
  LinkedinResponseSchema,
  MetricsRequestSchema,
  MetricsResponseSchema,
  OutreachRequestSchema,
  RephraseRequestSchema,
  ResumeDataSchema,
  TailorRequestSchema,
  emptyResume,
  type ResumeData,
} from "./server/ai/schema";
import { buildAnalyzePrompt } from "./server/prompts/analyze";
import { buildCopilotPrompt } from "./server/prompts/copilot";
import { buildGeneratePrompt } from "./server/prompts/generate";
import { buildLinkedinPrompt } from "./server/prompts/linkedin";
import { buildMetricsPrompt } from "./server/prompts/metrics";
import { buildOutreachPrompt } from "./server/prompts/outreach";
import { buildRegenerateSectionPrompt } from "./server/prompts/regenerateSection";
import { buildRephrasePrompt } from "./server/prompts/rephrase";
import { buildTailorPrompt } from "./server/prompts/tailor";

if (!process.env.GROQ_API_KEY) {
  console.error(
    "[fatal] GROQ_API_KEY is not set. Add it to your .env file (see .env.example) and restart."
  );
  process.exit(1);
}

const app = express();

const parsedPort = Number(process.env.PORT);
const PORT =
  Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort < 65536 ? parsedPort : 3000;

// Behind a reverse proxy (Render, etc.) this makes req.ip the real client IP,
// which the rate limiter keys on.
app.set("trust proxy", process.env.NODE_ENV === "production" ? 1 : false);
app.disable("x-powered-by");

// Security headers. A strict CSP is only safe in production: Vite's dev client
// needs inline scripts and websockets.
const extraConnectSrc = (process.env.CSP_CONNECT_SRC || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  helmet({
    contentSecurityPolicy:
      process.env.NODE_ENV === "production"
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'"],
              // React inline styles + Tailwind.
              styleSrc: ["'self'", "'unsafe-inline'"],
              imgSrc: ["'self'", "data:", "blob:"],
              fontSrc: ["'self'", "data:"],
              connectSrc: ["'self'", ...extraConnectSrc],
              // pdf.js worker.
              workerSrc: ["'self'", "blob:"],
              objectSrc: ["'none'"],
              frameAncestors: ["'none'"],
            },
          }
        : false,
  })
);

app.use(compression());

// Same-origin by default. Set CORS_ORIGINS (comma separated) only when the
// frontend is hosted on a different origin than this API.
const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (allowedOrigins.length > 0) {
  app.use(
    cors({
      origin: allowedOrigins,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );
}

app.use(express.json({ limit: "5mb" }));

app.use((req, res, next) => {
  const id = req.header("x-request-id") || randomUUID();
  res.locals.requestId = id;
  res.setHeader("x-request-id", id);

  const startedAt = Date.now();
  res.on("finish", () => {
    console.log(
      `[http] ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - startedAt}ms id=${id}`
    );
  });

  next();
});

// Abuse protection for the paid LLM endpoints.
app.use(
  "/api",
  rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
    max: Number(process.env.RATE_LIMIT_MAX) || 30,
  })
);

const sendError = (
  res: express.Response,
  status: number,
  code: string,
  message: string,
  details?: unknown
) =>
  res.status(status).json({
    error: { code, message, ...(details === undefined ? {} : { details }) },
  });

const sendValidationError = (res: express.Response, error: ZodError) =>
  sendError(
    res,
    400,
    "VALIDATION_ERROR",
    "Invalid request.",
    error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }))
  );

const handleApiError = (req: express.Request, res: express.Response, error: unknown) => {
  const requestId = res.locals.requestId as string | undefined;

  if (error instanceof AiError) {
    const status =
      error.code === "AI_RATE_LIMITED" ? 429 : error.code === "AI_TIMEOUT" ? 504 : 502;
    console.error(
      `[api] ${req.method} ${req.path} requestId=${requestId} ai_error=${error.code}: ${error.message}`
    );
    if (!res.headersSent) sendError(res, status, error.code, error.message);
    return;
  }

  console.error(`[api] ${req.method} ${req.path} requestId=${requestId} failed:`, error);
  if (!res.headersSent) {
    sendError(
      res,
      500,
      "INTERNAL_ERROR",
      "Something went wrong while processing your request. Please try again."
    );
  }
};

/**
 * Merge a model-produced patch onto a base document, then enforce invariants
 * that stop the model from silently dropping history. Thrown errors become
 * repair hints.
 */
const mergeWithInvariants = (base: ResumeData, raw: unknown): ResumeData => {
  const merged = ResumeDataSchema.parse(deepMergeResume(base, raw));
  const issues = resumeInvariantIssues(base, merged);
  if (issues.length > 0) throw new Error(issues.join("\n"));
  return merged;
};

// API Route: Analyze (Generates missing metrics/follow-up questions)
app.post("/api/analyze", async (req, res) => {
  const parsed = AnalyzeRequestSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  try {
    // Stage 1: extract facts. Stage 2: questions grounded in those facts.
    const extracted = await extractResume(parsed.data.resumeText, res.locals.requestId);
    const experienceLevel = parsed.data.experienceLevel;
    const focusCount =
      extracted.companies.length + extracted.projects.length + extracted.education.length;

    if (experienceLevel === "experienced" && extracted.companies.length === 0) {
      return sendError(
        res,
        422,
        "NO_WORK_EXPERIENCE",
        "We couldn't find any work experience in that document. Add your work history, or choose the fresher option and try again."
      );
    }

    // Fresher with nothing to ask about: offer a generic starting point.
    if (experienceLevel === "fresher" && focusCount === 0) {
      return res.json([
        {
          companyName: "Your background",
          roleTitle: "Fresher",
          tenureYears: 0,
          questions: [
            "Which projects, coursework or activities are you most proud of?",
            "Which tools and technologies have you used the most?",
          ],
        },
      ]);
    }

    const data = await generateJson({
      task: "analyze",
      ...buildAnalyzePrompt({
        extracted,
        targetRole: parsed.data.targetRole,
        experienceLevel,
      }),
      schema: AnalyzeResponseSchema,
      // gpt-oss spends tokens on reasoning before the JSON, so leave headroom.
      maxTokens: 2500,
      requestId: res.locals.requestId,
    });

    const results = Array.isArray(data) ? data : data.results;
    res.json(results.filter((company) => company.questions.length > 0));
  } catch (error) {
    handleApiError(req, res, error);
  }
});

// API Route: Generate (Compiles final JSON)
app.post("/api/generate", async (req, res) => {
  const parsed = GenerateRequestSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  try {
    const extracted = await extractResume(parsed.data.resumeText, res.locals.requestId);

    // Everything the user actually supplied - the model may not invent numbers.
    const groundingText = [
      parsed.data.resumeText,
      parsed.data.interviewAnswers,
      extracted.companies.flatMap((company) => company.achievements).join("\n"),
      extracted.projects.flatMap((project) => [project.title, project.description]).join("\n"),
    ].join("\n");

    const base = emptyResume();
    const data = await generateJson({
      task: "generate",
      ...buildGeneratePrompt({
        targetRole: parsed.data.targetRole,
        interviewAnswers: parsed.data.interviewAnswers,
        extracted,
        experienceLevel: parsed.data.experienceLevel,
        targetJobDescription: parsed.data.targetJobDescription,
      }),
      schema: ResumeDataSchema,
      maxTokens: 4000,
      prepare: (raw) => {
        const merged = mergeWithInvariants(base, raw);

        const issues = groundingIssues(merged, {
          text: groundingText,
          companies: extracted.companies.map((company) => company.companyName),
        });
        if (issues.length > 0) throw new Error(issues.join("\n"));

        // Deterministic cleanup: sort, dedupe, diversify verbs.
        return normalizeResume(merged);
      },
      requestId: res.locals.requestId,
    });

    res.json(data);
  } catch (error) {
    handleApiError(req, res, error);
  }
});

const REMOVAL_INTENT = /\b(remove|delete|drop|cut|eliminate|discard|get rid of)\b/i;

/**
 * Destructive operations are only allowed when the user explicitly asked to
 * remove something. Violations become repair hints for the model.
 */
const assertDestructiveOperationsAllowed = (
  operations: ResumeOperation[],
  userCommand: string
) => {
  if (REMOVAL_INTENT.test(userCommand)) return;

  const destructive = operations.filter(isDestructiveOperation);
  if (destructive.length > 0) {
    throw new Error(
      `Operations ${destructive.map((op) => op.op).join(", ")} delete content, but the user ` +
        "did not ask to remove anything. Rewrite the text instead of deleting entries."
    );
  }
};

// API Route: Copilot (returns typed edit operations, not a whole document)
app.post("/api/copilot", async (req, res) => {
  const parsed = CopilotRequestSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  try {
    const base = parsed.data.resumeData;
    const proposal = await generateJson({
      task: "copilot",
      ...buildCopilotPrompt({
        resumeData: base,
        userCommand: parsed.data.userCommand,
        conversationHistory: parsed.data.conversationHistory,
        selection: parsed.data.selection,
      }),
      schema: CopilotResponseSchema,
      maxTokens: 2500,
      prepare: (raw) => {
        const result = CopilotResponseSchema.parse(raw);
        assertDestructiveOperationsAllowed(result.operations, parsed.data.userCommand);
        // Simulate the sequence so infeasible indices get repaired, not shipped.
        applyResumeOperations(base, result.operations);
        return result;
      },
      requestId: res.locals.requestId,
    });

    res.json(proposal);
  } catch (error) {
    handleApiError(req, res, error);
  }
});

/** Section regeneration may only touch the requested section. */
const assertSectionScoped = (
  operations: ResumeOperation[],
  section: { type: "summary" } | { type: "skills" } | { type: "work"; workIndex: number }
) => {
  const isInSection = (operation: ResumeOperation) => {
    if (section.type === "summary") return operation.op === "rewrite_summary";
    if (section.type === "skills") return operation.op === "set_skills";
    return "workIndex" in operation && operation.workIndex === section.workIndex;
  };

  const outside = operations.filter((operation) => !isInSection(operation));
  if (outside.length > 0) {
    throw new Error(
      `Operations ${outside.map((operation) => operation.op).join(", ")} are outside the requested section. ` +
        "Return only operations for the section being regenerated."
    );
  }
};

// API Route: Regenerate one section (summary, skills, or a single company)
app.post("/api/regenerate-section", async (req, res) => {
  const parsed = RegenerateSectionRequestSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  try {
    const base = parsed.data.resumeData;
    const proposal = await generateJson({
      task: "copilot",
      ...buildRegenerateSectionPrompt({
        resumeData: base,
        section: parsed.data.section,
        targetRole: parsed.data.targetRole,
        instruction: parsed.data.instruction,
      }),
      schema: CopilotResponseSchema,
      maxTokens: 2000,
      prepare: (raw) => {
        const result = CopilotResponseSchema.parse(raw);
        assertSectionScoped(result.operations, parsed.data.section);
        applyResumeOperations(base, result.operations);
        return result;
      },
      requestId: res.locals.requestId,
    });

    res.json(proposal);
  } catch (error) {
    handleApiError(req, res, error);
  }
});

const TAILOR_ALLOWED = new Set<ResumeOperation["op"]>([
  "rewrite_summary",
  "set_skills",
  "replace_bullet",
]);

// API Route: Tailor the resume to a job description (non-destructive)
app.post("/api/tailor", async (req, res) => {
  const parsed = TailorRequestSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  try {
    const base = parsed.data.resumeData;
    const proposal = await generateJson({
      task: "copilot",
      ...buildTailorPrompt(parsed.data),
      schema: CopilotResponseSchema,
      maxTokens: 2500,
      prepare: (raw) => {
        const result = CopilotResponseSchema.parse(raw);
        const disallowed = result.operations.filter((operation) => !TAILOR_ALLOWED.has(operation.op));
        if (disallowed.length > 0) {
          throw new Error(
            `Operations ${disallowed.map((operation) => operation.op).join(", ")} are not allowed here. ` +
              "Use only rewrite_summary, set_skills and replace_bullet."
          );
        }
        applyResumeOperations(base, result.operations);
        return result;
      },
      requestId: res.locals.requestId,
    });

    res.json(proposal);
  } catch (error) {
    handleApiError(req, res, error);
  }
});

// API Route: Import a LinkedIn job posting or profile page
app.post("/api/import/linkedin", async (req, res) => {
  const parsed = ImportUrlRequestSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  try {
    const page = await fetchLinkedInPage(parsed.data.url);
    res.json(page);
  } catch (error) {
    if (error instanceof ImportError) {
      const status =
        error.code === "INVALID_URL" ? 400 : error.code === "BLOCKED" ? 422 : error.code === "TOO_LARGE" ? 413 : 502;
      return sendError(res, status, error.code, error.message);
    }
    handleApiError(req, res, error);
  }
});

// API Route: Generate Metrics Cheat Sheet
app.post("/api/metrics", async (req, res) => {
  const parsed = MetricsRequestSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  try {
    const data = await generateJson({
      task: "metrics",
      ...buildMetricsPrompt(parsed.data),
      schema: MetricsResponseSchema,
      maxTokens: 400,
      requestId: res.locals.requestId,
    });

    res.json(data.metrics.slice(0, 5));
  } catch (error) {
    handleApiError(req, res, error);
  }
});

// API Route: Outreach Generator
app.post("/api/generate-outreach", async (req, res) => {
  const parsed = OutreachRequestSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  try {
    const pitch = await generateText({
      task: "outreach",
      ...buildOutreachPrompt(parsed.data),
      maxTokens: 500,
      requestId: res.locals.requestId,
    });

    res.json({ pitch });
  } catch (error) {
    handleApiError(req, res, error);
  }
});

// API Route: LinkedIn Sync
app.post("/api/linkedin", async (req, res) => {
  const parsed = LinkedinRequestSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  try {
    const data = await generateJson({
      task: "linkedin",
      ...buildLinkedinPrompt(parsed.data),
      schema: LinkedinResponseSchema,
      maxTokens: 400,
      requestId: res.locals.requestId,
    });

    res.json(data);
  } catch (error) {
    handleApiError(req, res, error);
  }
});

// API Route: Rephrase a single bullet
app.post("/api/rephrase-bullet", async (req, res) => {
  const parsed = RephraseRequestSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  try {
    const polished = await generateText({
      task: "rephrase",
      ...buildRephrasePrompt(parsed.data),
      maxTokens: 200,
      requestId: res.locals.requestId,
    });

    const polishedBullet = polished.replace(/^"|"$/g, "").replace(/^[*\-\s]+/, "");
    res.json({ polishedBullet });
  } catch (error) {
    handleApiError(req, res, error);
  }
});

// Central error handler: malformed JSON, oversized payloads, unexpected throws.
app.use((err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) return next(err);

  if (err?.type === "entity.parse.failed") {
    return sendError(res, 400, "INVALID_JSON", "Request body is not valid JSON.");
  }
  if (err?.type === "entity.too.large") {
    return sendError(res, 413, "PAYLOAD_TOO_LARGE", "Request body is too large.");
  }

  console.error("[api] Unhandled error:", err);
  sendError(res, 500, "INTERNAL_ERROR", "Something went wrong.");
});

// Unknown API routes must return JSON, not the SPA HTML.
app.use("/api", (req, res) => {
  sendError(res, 404, "NOT_FOUND", `No API route for ${req.method} ${req.path}.`);
});

// Liveness probe for the platform (Render health checks).
app.get("/healthz", (_req, res) => {
  res.json({ status: "ok", uptime: Math.round(process.uptime()) });
});

// Vite middleware for development
async function startViteServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Split deployment (Vercel frontend + Render API): there may be no built
    // SPA here, so only serve it when it actually exists.
    const distPath = path.join(process.cwd(), "dist");
    const indexHtml = path.join(distPath, "index.html");

    if (existsSync(indexHtml)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(indexHtml);
      });
    }
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // Finish in-flight requests before exiting, with a hard cap.
  const shutdown = (signal: string) => {
    console.log(`[server] ${signal} received; shutting down`);
    server.close(() => {
      console.log("[server] closed");
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}
startViteServer();

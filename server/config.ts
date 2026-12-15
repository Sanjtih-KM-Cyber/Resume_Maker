const num = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export type TaskName =
  | 'analyze'
  | 'generate'
  | 'copilot'
  | 'metrics'
  | 'outreach'
  | 'linkedin'
  | 'rephrase';

/**
 * Central runtime configuration. Every model name and AI limit lives here
 * (previously hardcoded in six route handlers).
 */
export const config = {
  models: {
    /** Best instruction-following model for long, structured outputs. */
    generation: process.env.GROQ_MODEL_GENERATION || 'llama-3.3-70b-versatile',
    /** Strong reasoning for analysis / interview question generation. */
    reasoning: process.env.GROQ_MODEL_REASONING || 'llama-3.3-70b-versatile',
    /** Cheap, fast model for short rewrites and small JSON payloads. */
    fast: process.env.GROQ_MODEL_FAST || 'llama-3.1-8b-instant',
  },
  ai: {
    timeoutMs: num(process.env.GROQ_TIMEOUT_MS, 60_000),
    maxRetries: num(process.env.GROQ_MAX_RETRIES, 2),
    maxRepairAttempts: num(process.env.AI_MAX_REPAIR_ATTEMPTS, 2),
  },
} as const;

const TASK_MODELS: Record<TaskName, keyof typeof config.models> = {
  analyze: 'reasoning',
  generate: 'generation',
  copilot: 'generation',
  metrics: 'fast',
  outreach: 'generation',
  linkedin: 'fast',
  rephrase: 'fast',
};

export const modelForTask = (task: TaskName): string => config.models[TASK_MODELS[task]];

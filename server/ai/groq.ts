import Groq from 'groq-sdk';
import { z } from 'zod';
import { config, modelForTask, type TaskName } from '../config';
import { extractJson, JsonExtractionError, truncate } from './json';

export type AiErrorCode =
  | 'AI_TIMEOUT'
  | 'AI_RATE_LIMITED'
  | 'AI_UNAVAILABLE'
  | 'AI_AUTH'
  | 'AI_INVALID_OUTPUT';

export class AiError extends Error {
  readonly code: AiErrorCode;

  constructor(code: AiErrorCode, message: string) {
    super(message);
    this.name = 'AiError';
    this.code = code;
  }
}

type ChatMessageParam = Parameters<Groq['chat']['completions']['create']>[0]['messages'][number];

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface Prompt {
  system: string;
  user: string;
}

let client: Groq | null = null;

const getClient = (): Groq => {
  if (!client) {
    // Retries are handled below so they can be logged and classified.
    client = new Groq({ apiKey: process.env.GROQ_API_KEY, maxRetries: 0 });
  }
  return client;
};

const log = (event: Record<string, unknown>) => {
  console.log('[ai]', JSON.stringify(event));
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const backoffMs = (attempt: number) =>
  Math.min(8000, 500 * 2 ** (attempt - 1)) + Math.floor(Math.random() * 250);

const statusOf = (error: unknown): number | undefined => {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = (error as { status?: unknown }).status;
    return typeof status === 'number' ? status : undefined;
  }
  return undefined;
};

const isAbort = (error: unknown): boolean =>
  error instanceof Error &&
  (error.name === 'AbortError' || error.name === 'APIUserAbortError');

/** Only transient failures are worth retrying: rate limits, 5xx, network, empty JSON. */
const isRetryable = (error: unknown): boolean => {
  if (isAbort(error)) return false;

  const status = statusOf(error);
  const message = error instanceof Error ? error.message : '';

  // An empty or invalid structured generation is usually transient.
  if (status === 400 && /json_validate_failed|Failed to (generate|validate) JSON/i.test(message)) {
    return true;
  }

  if (status === undefined) return true;
  return status === 429 || status >= 500;
};

/** How long Groq says to wait, from the Retry-After header or the message. */
const retryAfterMs = (error: unknown): number | undefined => {
  const headers = (error as { headers?: { get?: (name: string) => string | null } })?.headers;
  const header = headers?.get?.('retry-after');
  if (header) {
    const seconds = Number(header);
    if (Number.isFinite(seconds) && seconds > 0) return seconds * 1000;
  }

  const message = error instanceof Error ? error.message : '';
  const match = message.match(/try again in ([\d.]+)s/i);
  if (match) return Math.ceil(parseFloat(match[1]) * 1000);
  return undefined;
};

const retryDelayMs = (error: unknown, attempt: number): number => {
  if (statusOf(error) === 429) {
    const hinted = retryAfterMs(error);
    if (hinted !== undefined) return Math.min(hinted + 250, 20_000);
  }
  return backoffMs(attempt);
};

const toAiError = (error: unknown): AiError => {
  if (isAbort(error)) {
    return new AiError('AI_TIMEOUT', 'The AI request timed out. Please try again.');
  }

  // Groq reports truncated structured output as a 400 with this payload.
  const message = error instanceof Error ? error.message : '';
  if (/json_validate_failed|Failed to generate JSON|max completion tokens/i.test(message)) {
    return new AiError('AI_INVALID_OUTPUT', 'The AI response was incomplete. Please try again.');
  }

  const status = statusOf(error);
  if (status === 413) {
    return new AiError(
      'AI_RATE_LIMITED',
      'This request is too large for the Groq plan token limit. Shorten the resume or upgrade the Groq plan, then try again.'
    );
  }
  if (status === 429) {
    return new AiError(
      'AI_RATE_LIMITED',
      'The AI service is rate limited right now. Please wait a few seconds and try again.'
    );
  }
  if (status === 401 || status === 403) {
    return new AiError('AI_AUTH', 'The AI service rejected the request credentials.');
  }
  return new AiError(
    'AI_UNAVAILABLE',
    'The AI service is unavailable right now. Please try again.'
  );
};

interface CallGroqOptions {
  task: TaskName;
  messages: ChatMessage[];
  json: boolean;
  requestId?: string;
  temperature?: number;
  maxTokens?: number;
}

async function callGroq(options: CallGroqOptions): Promise<string> {
  const model = modelForTask(options.task);
  let lastError: unknown;

  for (let attempt = 0; attempt <= config.ai.maxRetries; attempt++) {
    // Wait as long as the provider asks on rate limits, otherwise exponential backoff.
    if (attempt > 0) await sleep(retryDelayMs(lastError, attempt));

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.ai.timeoutMs);
    const startedAt = Date.now();

    try {
      const completion = await getClient().chat.completions.create(
        {
          model,
          messages: options.messages as ChatMessageParam[],
          temperature: options.temperature ?? 0.3,
          // Reasoning models spend completion tokens before writing anything.
          // Low effort leaves room for the actual JSON.
          ...(model.includes('gpt-oss') ? { reasoning_effort: 'low' as const } : {}),
          ...(options.maxTokens ? { max_tokens: options.maxTokens } : {}),
          ...(options.json ? { response_format: { type: 'json_object' as const } } : {}),
        },
        { signal: controller.signal }
      );

      log({
        event: 'ai_call',
        requestId: options.requestId,
        task: options.task,
        model,
        attempt,
        ms: Date.now() - startedAt,
        promptTokens: completion.usage?.prompt_tokens,
        completionTokens: completion.usage?.completion_tokens,
      });

      return completion.choices[0]?.message?.content ?? '';
    } catch (error) {
      lastError = error;
      const retryable = isRetryable(error) && attempt < config.ai.maxRetries;

      log({
        event: 'ai_call_failed',
        requestId: options.requestId,
        task: options.task,
        model,
        attempt,
        ms: Date.now() - startedAt,
        status: statusOf(error),
        retryable,
        message: error instanceof Error ? error.message : String(error),
      });

      if (!retryable) break;
    } finally {
      clearTimeout(timer);
    }
  }

  throw toAiError(lastError);
}

const describeValidationError = (error: unknown): string => {
  if (error instanceof z.ZodError) {
    return error.issues
      .slice(0, 12)
      .map((issue) => `- ${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('\n');
  }
  if (error instanceof JsonExtractionError) return error.message;
  if (error instanceof Error) return error.message;
  return String(error);
};

interface GenerateJsonOptions<T> {
  task: TaskName;
  system: string;
  user: string;
  schema: z.ZodType<T>;
  requestId?: string;
  temperature?: number;
  maxTokens?: number;
  maxRepairAttempts?: number;
  /**
   * Runs before schema validation (e.g. merging the patch onto a base
   * document). Throw to send the message back to the model as a repair hint.
   */
  prepare?: (value: unknown) => unknown;
}

/**
 * Calls the model, extracts JSON, and validates it. On invalid output it
 * re-prompts with the concrete validation issues, up to `maxRepairAttempts`.
 * Never returns unvalidated data.
 */
export async function generateJson<T>(options: GenerateJsonOptions<T>): Promise<T> {
  const messages: ChatMessage[] = [
    { role: 'system', content: options.system },
    { role: 'user', content: options.user },
  ];
  const maxRepairs = options.maxRepairAttempts ?? config.ai.maxRepairAttempts;

  const parseAndValidate = (raw: string): T => {
    const parsed = extractJson(raw);
    const prepared = options.prepare ? options.prepare(parsed) : parsed;
    return options.schema.parse(prepared);
  };

  for (let attempt = 0; attempt <= maxRepairs; attempt++) {
    const raw = await callGroq({
      task: options.task,
      messages,
      json: true,
      requestId: options.requestId,
      temperature: options.temperature,
      maxTokens: options.maxTokens,
    });

    try {
      return parseAndValidate(raw);
    } catch (error) {
      const issues = describeValidationError(error);
      log({
        event: 'ai_repair',
        requestId: options.requestId,
        task: options.task,
        attempt,
        issues,
      });

      if (attempt === maxRepairs) break;

      messages.push({ role: 'assistant', content: truncate(raw) });
      messages.push({
        role: 'user',
        content:
          `Your previous response was rejected:\n${issues}\n\n` +
          'Return ONLY the corrected JSON matching the required shape exactly. ' +
          'No prose, no markdown fences.',
      });
    }
  }

  // Last resort: some models return an empty body in strict JSON mode.
  // Ask once in plain text mode and extract the JSON ourselves.
  const fallbackRaw = await callGroq({
    task: options.task,
    messages: [
      ...messages,
      { role: 'user', content: 'Return ONLY the JSON object, with no commentary.' },
    ],
    json: false,
    requestId: options.requestId,
    temperature: 0,
    maxTokens: options.maxTokens,
  });

  try {
    return parseAndValidate(fallbackRaw);
  } catch (error) {
    log({
      event: 'ai_repair_failed',
      requestId: options.requestId,
      task: options.task,
      issues: describeValidationError(error),
    });
    throw new AiError(
      'AI_INVALID_OUTPUT',
      'The AI returned an unusable response. Please try again.'
    );
  }
}

/** Plain-text generation (no JSON contract). */
export async function generateText(options: {
  task: TaskName;
  system: string;
  user: string;
  requestId?: string;
  temperature?: number;
  maxTokens?: number;
}): Promise<string> {
  const content = await callGroq({
    task: options.task,
    messages: [
      { role: 'system', content: options.system },
      { role: 'user', content: options.user },
    ],
    json: false,
    requestId: options.requestId,
    temperature: options.temperature,
    maxTokens: options.maxTokens,
  });

  const trimmed = content.trim();
  if (!trimmed) {
    throw new AiError('AI_INVALID_OUTPUT', 'The AI returned an empty response. Please try again.');
  }
  return trimmed;
}

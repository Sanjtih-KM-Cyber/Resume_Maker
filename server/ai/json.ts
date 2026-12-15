export class JsonExtractionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'JsonExtractionError';
  }
}

/**
 * Best-effort extraction of a JSON value from a model response.
 * Handles markdown fences and leading/trailing prose.
 * Throws JsonExtractionError when nothing parseable is found.
 */
export function extractJson(raw: string): unknown {
  const text = (raw || '').trim();
  if (!text) throw new JsonExtractionError('The AI returned an empty response.');

  const unfenced = text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  const candidates = [unfenced];

  const firstBrace = unfenced.search(/[{[]/);
  if (firstBrace > 0) candidates.push(unfenced.slice(firstBrace));

  const lastClose = Math.max(unfenced.lastIndexOf('}'), unfenced.lastIndexOf(']'));
  if (firstBrace >= 0 && lastClose > firstBrace) {
    candidates.push(unfenced.slice(firstBrace, lastClose + 1));
  }

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
      // try the next candidate
    }
  }

  throw new JsonExtractionError('The AI response was not valid JSON.');
}

/** Shortens a string for inclusion in a repair prompt. */
export function truncate(value: string, max = 6000): string {
  return value.length <= max ? value : `${value.slice(0, max)}\n…[truncated]`;
}

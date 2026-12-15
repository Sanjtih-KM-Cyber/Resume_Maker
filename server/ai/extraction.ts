import { createHash } from 'crypto';
import { generateJson } from './groq';
import { ExtractedResumeSchema, type ExtractedResume } from './schema';
import { buildExtractPrompt } from '../prompts/extract';

/**
 * Small in-memory cache so /api/analyze and /api/generate don't re-extract the
 * same document. Keyed by a hash of the text; bounded to avoid growth.
 */
const CACHE_LIMIT = 50;
const cache = new Map<string, ExtractedResume>();

const cacheKey = (resumeText: string) =>
  createHash('sha256').update(resumeText).digest('hex');

export async function extractResume(
  resumeText: string,
  requestId?: string
): Promise<ExtractedResume> {
  const key = cacheKey(resumeText);
  const cached = cache.get(key);
  if (cached) {
    // Refresh LRU position.
    cache.delete(key);
    cache.set(key, cached);
    return cached;
  }

  const extracted = await generateJson({
    task: 'analyze',
    ...buildExtractPrompt(resumeText),
    schema: ExtractedResumeSchema,
    temperature: 0,
    requestId,
  });

  cache.set(key, extracted);
  if (cache.size > CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }

  return extracted;
}

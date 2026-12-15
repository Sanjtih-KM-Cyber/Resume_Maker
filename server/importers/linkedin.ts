/**
 * Best-effort LinkedIn page import.
 *
 * Only public linkedin.com pages are fetched, never a login wall, and only
 * when the user supplies the URL. LinkedIn frequently blocks anonymous
 * requests - when that happens we return a clear error so the UI can offer
 * the paste fallback.
 */

export type ImportErrorCode = 'INVALID_URL' | 'BLOCKED' | 'UPSTREAM' | 'TOO_LARGE';

export class ImportError extends Error {
  readonly code: ImportErrorCode;

  constructor(code: ImportErrorCode, message: string) {
    super(message);
    this.name = 'ImportError';
    this.code = code;
  }
}

export interface ImportedPage {
  text: string;
  title: string;
  sourceUrl: string;
}

const MAX_BYTES = 2_000_000;
const MAX_TEXT = 20_000;
const FETCH_TIMEOUT_MS = 10_000;

/** Accepts only http(s) URLs on linkedin.com or a subdomain. */
export const parseLinkedInUrl = (raw: string): URL | null => {
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    const host = url.hostname.toLowerCase();
    if (host !== 'linkedin.com' && !host.endsWith('.linkedin.com')) return null;
    return url;
  } catch {
    return null;
  }
};

const decodeEntities = (value: string) =>
  value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&#x27;/gi, "'");

const stripHtml = (html: string): { title: string; text: string } => {
  const title = decodeEntities(
    (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '').replace(/\s+/g, ' ').trim()
  );

  const text = decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h[1-6]|section|article|tr|ul|ol)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .trim();

  return { title, text };
};

const readTextCapped = async (response: Response, maxBytes: number): Promise<string> => {
  if (!response.body) return '';

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let received = 0;
  let text = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    received += value.byteLength;
    if (received > maxBytes) {
      await reader.cancel();
      throw new ImportError('TOO_LARGE', 'That page is too large to import. Paste the text instead.');
    }
    text += decoder.decode(value, { stream: true });
  }

  return text + decoder.decode();
};

// Pages that are really a login wall.
const LOGIN_WALL = /sign in|join linkedin|authwall|log in to linkedin/i;

export async function fetchLinkedInPage(rawUrl: string): Promise<ImportedPage> {
  const url = parseLinkedInUrl(rawUrl);
  if (!url) {
    throw new ImportError('INVALID_URL', 'Only linkedin.com links can be imported.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent':
          'Mozilla/5.0 (compatible; ResumeAI/1.0; +https://github.com/Sanjtih-KM-Cyber/Resume_Maker)',
        accept: 'text/html,application/xhtml+xml',
        'accept-language': 'en-US,en;q=0.9',
      },
    });

    // A redirect must not take us off LinkedIn.
    if (!parseLinkedInUrl(response.url)) {
      throw new ImportError('INVALID_URL', 'That link redirected outside LinkedIn.');
    }

    if (response.status === 401 || response.status === 403 || response.status === 999) {
      throw new ImportError(
        'BLOCKED',
        'LinkedIn blocked the import (it usually needs a login). Paste the text instead.'
      );
    }
    if (!response.ok) {
      throw new ImportError('UPSTREAM', `LinkedIn returned ${response.status}. Paste the text instead.`);
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('text/html')) {
      throw new ImportError('UPSTREAM', 'That link is not an HTML page.');
    }

    const html = await readTextCapped(response, MAX_BYTES);
    const { title, text } = stripHtml(html);

    if (text.length < 200 || (LOGIN_WALL.test(title) && text.length < 2000)) {
      throw new ImportError(
        'BLOCKED',
        'LinkedIn showed a login wall instead of the content. Paste the text instead.'
      );
    }

    return { text: text.slice(0, MAX_TEXT), title, sourceUrl: response.url };
  } catch (error) {
    if (error instanceof ImportError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ImportError('UPSTREAM', 'LinkedIn took too long to respond. Paste the text instead.');
    }
    throw new ImportError('UPSTREAM', 'Could not reach LinkedIn. Paste the text instead.');
  } finally {
    clearTimeout(timer);
  }
}

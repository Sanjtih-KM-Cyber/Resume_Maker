// `import.meta.env` only exists under Vite; optional chaining keeps this module
// usable in Node (tests, SSR, eval).
const API_BASE = (import.meta.env?.VITE_API_URL as string | undefined) || '';
const DEFAULT_TIMEOUT_MS = 120_000;

/** Normalized API failure: always has a human-readable message. */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const readError = async (response: Response): Promise<{ message: string; code?: string }> => {
  try {
    const body = await response.json();
    const message = body?.error?.message;
    const code = body?.error?.code;
    if (typeof message === 'string' && message.trim()) {
      return { message, code: typeof code === 'string' ? code : undefined };
    }
  } catch {
    // Not JSON - fall through.
  }
  return { message: `Request failed (${response.status}). Please try again.` };
};

interface RequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

/** POSTs JSON, enforces a timeout, and normalizes every failure into ApiError. */
export async function apiPost<T>(path: string, body: unknown, options: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  const abortFromCaller = () => controller.abort();
  options.signal?.addEventListener('abort', abortFromCaller);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      const { message, code } = await readError(response);
      throw new ApiError(message, response.status, code);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('The request took too long. Please try again.', 0, 'TIMEOUT');
    }
    throw new ApiError(
      error instanceof Error ? error.message : 'Network error. Please check your connection and try again.',
      0,
      'NETWORK'
    );
  } finally {
    clearTimeout(timeout);
    options.signal?.removeEventListener('abort', abortFromCaller);
  }
}

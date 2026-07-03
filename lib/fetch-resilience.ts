/** Shared fetch helpers — timeouts, retries, in-flight dedupe (browser + Node). */

export const DEFAULT_FETCH_TIMEOUT_MS = 12_000;
export const DEFAULT_FETCH_RETRIES = 3;

export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = DEFAULT_FETCH_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const parentSignal = init.signal;
  if (parentSignal) {
    if (parentSignal.aborted) controller.abort();
    else parentSignal.addEventListener("abort", () => controller.abort(), { once: true });
  }
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchWithRetry(
  input: RequestInfo | URL,
  init: RequestInit = {},
  opts?: { timeoutMs?: number; retries?: number; backoffMs?: number }
): Promise<Response> {
  const timeoutMs = opts?.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS;
  const retries = opts?.retries ?? DEFAULT_FETCH_RETRIES;
  const backoffMs = opts?.backoffMs ?? 500;
  let lastError: unknown;

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      return await fetchWithTimeout(input, init, timeoutMs);
    } catch (err) {
      lastError = err;
      if (attempt < retries - 1) {
        await new Promise((r) => setTimeout(r, backoffMs * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

const inflight = new Map<string, Promise<Response>>();

/** Collapse duplicate concurrent GETs (e.g. auth self on mount). */
export function fetchDeduped(
  key: string,
  input: RequestInfo | URL,
  init: RequestInit = {},
  opts?: { timeoutMs?: number; retries?: number }
): Promise<Response> {
  const existing = inflight.get(key);
  if (existing) return existing;

  const promise = fetchWithRetry(input, init, opts).finally(() => {
    inflight.delete(key);
  });
  inflight.set(key, promise);
  return promise;
}

export function isBrowserOnline(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine !== false;
}

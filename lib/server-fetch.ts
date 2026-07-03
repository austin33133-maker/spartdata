/** Server-side fetch with hard timeout — prevents hung API routes. */

const SERVER_FETCH_TIMEOUT_MS = 10_000;

export async function serverFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = SERVER_FETCH_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

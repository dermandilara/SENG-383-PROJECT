// Minimal in-memory fetch stub for component tests. Each route: [method, RegExp, handler(body, match)].
// A handler returns a plain object (200 JSON), or { status, json } for other responses.
import { vi } from 'vitest';

export function fakeApi(routes) {
  const calls = [];
  const fetch = vi.fn(async (url, options = {}) => {
    const method = options.method || 'GET';
    const body = options.body ? JSON.parse(options.body) : undefined;
    calls.push({ method, url, body, headers: options.headers || {} });
    for (const [m, pattern, handler] of routes) {
      const match = m === method && url.match(pattern);
      if (!match) continue;
      const out = await handler(body, match);
      const status = out && out.status ? out.status : 200;
      const json = out && out.status ? out.json : out;
      return {
        ok: status < 400, status,
        // Copy like a real network response, so React sees new arrays after each refresh.
        json: async () => { if (json === undefined) throw new Error('no body'); return JSON.parse(JSON.stringify(json)); },
        blob: async () => out.blob
      };
    }
    return { ok: false, status: 404, json: async () => ({ error: 'No fake route for ' + method + ' ' + url }) };
  });
  return { fetch, calls };
}

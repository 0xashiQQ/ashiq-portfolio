import { jsonResponse } from '../shared/http.mjs';

export const config = { path: '/api/models' };

export default async function models(request, env = globalThis.process?.env ?? {}) {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, { Allow: 'GET' });
  }
  const apiKey = env.GROQ_API_KEY;
  if (!apiKey) return jsonResponse({ error: 'AI chat is not configured.' }, 503);

  try {
    const response = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) return jsonResponse({ error: `AI provider returned ${response.status}.` }, 502);
    const result = await response.json();
    return jsonResponse({ models: (result.data || []).map((item) => item.id).filter((id) => typeof id === 'string') });
  } catch {
    return jsonResponse({ error: 'AI model list is temporarily unavailable.' }, 502);
  }
}

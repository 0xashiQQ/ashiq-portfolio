import { jsonResponse, parseJsonRequest, inputErrorResponse, HttpError } from '../shared/http.mjs';
import { fetchMarket } from '../shared/market.mjs';
import { SYSTEM_PROMPT, repositoryPrompt } from '../shared/prompts.mjs';
import { loadCatalog } from '../shared/content-store.mjs';

export const config = { path: '/api/chat' };

export default async function chat(request, env = globalThis.process?.env ?? {}) {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, { Allow: 'POST' });
  }
  let body;
  try {
    body = await parseJsonRequest(request, 8192);
  } catch (error) {
    return inputErrorResponse(error);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body) || typeof body.message !== 'string') {
    return jsonResponse({ error: 'Message is required.' }, 400);
  }
  const message = body.message.trim();
  if (!message) return jsonResponse({ error: 'Empty message.' }, 400);
  if (message.length > 1000) return jsonResponse({ error: 'Message is too long.' }, 400);

  const apiKey = env.GROQ_API_KEY;
  if (!apiKey) return jsonResponse({ error: 'AI chat is not configured.' }, 503);

  const catalog = await loadCatalog({ fallbackOnError: true });
  let systemPrompt = SYSTEM_PROMPT + '\n\n' + repositoryPrompt(catalog);
  const cryptoWords = ['btc', 'bitcoin', 'eth', 'ethereum', 'sol', 'solana', 'price', 'prices', 'token', 'crypto', 'market', 'killzone'];
  if (cryptoWords.some((word) => message.toLowerCase().includes(word))) {
    try {
      const market = await fetchMarket();
      const snapshot = Object.entries(market)
        .map(([symbol, item]) => `${symbol} $${Number(item.usd).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${Number(item.change).toFixed(2)}% 24h)`)
        .join(' // ');
      systemPrompt += ` Live market snapshot: ${snapshot}.`;
    } catch {
      // The chat can still answer when the public market feed is unavailable.
    }
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        model: env.GROQ_MODEL || 'qwen/qwen3.8-27b',
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: message }],
        temperature: 0.4,
        max_tokens: 300,
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) return jsonResponse({ error: `AI service returned ${response.status}.` }, 502);
    const result = await response.json();
    const reply = result?.choices?.[0]?.message?.content;
    if (typeof reply !== 'string' || !reply.trim()) throw new Error('Invalid AI response.');
    return jsonResponse({ reply: reply.trim() });
  } catch {
    return jsonResponse({ error: 'AI chat is temporarily unavailable.' }, 502);
  }
}

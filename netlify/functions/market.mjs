import { jsonResponse } from '../shared/http.mjs';
import { fetchMarket } from '../shared/market.mjs';

export const config = { path: '/api/market' };

export default async function market(request) {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, { Allow: 'GET' });
  }
  try {
    const data = await fetchMarket();
    return jsonResponse(data, 200, { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' });
  } catch {
    return jsonResponse({ error: 'Market data is temporarily unavailable.' }, 502);
  }
}

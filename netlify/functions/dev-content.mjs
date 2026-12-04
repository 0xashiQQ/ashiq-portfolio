import { jsonResponse } from '../shared/http.mjs';
import { seedCatalog } from '../shared/content-store.mjs';

export const config = { path: '/api/dev-content' };

export default function devContent(request) {
  if (request.method === 'GET') return jsonResponse(seedCatalog);
  if (request.method === 'POST') {
    return jsonResponse({ error: 'The repository list is read-only on the live site. Edit the local file and redeploy.' }, 405, { Allow: 'GET' });
  }
  return jsonResponse({ error: 'Method not allowed.' }, 405, { Allow: 'GET' });
}

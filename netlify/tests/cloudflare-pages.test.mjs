import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { onRequest as chat } from '../../functions/api/chat.js';
import { onRequest as models } from '../../functions/api/models.js';
import { onRequest as market } from '../../functions/api/market.js';
import { onRequest as devContent } from '../../functions/api/dev-content.js';
import { onRequest as contact } from '../../functions/api/contact.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const request = (url, method = 'GET', body) => new Request(`https://local.test${url}`, {
  method,
  headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
  body: body === undefined ? undefined : JSON.stringify(body),
});

test('Cloudflare Pages maps API routes to the existing request handlers', async () => {
  assert.equal((await chat({ request: request('/api/chat'), env: {} })).status, 405);
  assert.equal((await models({ request: request('/api/models', 'POST'), env: {} })).status, 405);
  assert.equal((await market({ request: request('/api/market', 'POST'), env: {} })).status, 405);

  const seed = JSON.parse(await readFile(path.join(root, 'dev_content.json'), 'utf8'));
  const response = await devContent({ request: request('/api/dev-content'), env: {} });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), seed);
});

test('Cloudflare Pages passes secret bindings into chat and model handlers', async () => {
  const chatResponse = await chat({
    request: request('/api/chat', 'POST', { message: 'What work does ashiQ do?' }),
    env: {},
  });
  const modelsResponse = await models({ request: request('/api/models'), env: {} });
  assert.equal(chatResponse.status, 503);
  assert.equal(modelsResponse.status, 503);
  assert.match((await chatResponse.json()).error, /not configured/i);
  assert.match((await modelsResponse.json()).error, /not configured/i);
});

test('Cloudflare contact route fails closed without email delivery configuration', async () => {
  const response = await contact({
    request: request('/api/contact', 'POST', {
      name: 'Test Visitor',
      x: '@visitor',
      telegram: '@visitor',
      message: 'This message contains more than ten words so it passes the existing contact form rule.',
    }),
    env: {},
  });
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /not saved/i);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { validDevContent, wordCount } from '../shared/validation.mjs';
import { tokenMatches } from '../shared/auth.mjs';
import { HttpError, parseJsonRequest } from '../shared/http.mjs';
import devContent from '../functions/dev-content.mjs';
import contact from '../functions/contact.mjs';
import chat from '../functions/chat.mjs';
import models from '../functions/models.mjs';
import market from '../functions/market.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const seed = JSON.parse(await readFile(path.join(root, 'dev_content.json'), 'utf8'));

test('existing repository catalog passes the deployment validator', () => {
  assert.equal(validDevContent(seed), true);
});

test('catalog validator rejects malformed and oversized entries', () => {
  assert.equal(validDevContent({ categories: 'not-an-array' }), false);
  assert.equal(validDevContent({ categories: [{ label: 'tools', items: [{ title: 'x', tag: 'x', desc: 'x', clone: 'x'.repeat(601) }] }] }), false);
});

test('word count keeps the existing ten-word contact requirement', () => {
  assert.equal(wordCount('one two three four five six seven eight nine ten'), 10);
  assert.equal(wordCount('one two three four five six seven eight nine'), 9);
});

test('admin token comparison is exact and rejects missing values', () => {
  assert.equal(tokenMatches('same-secret', 'same-secret'), true);
  assert.equal(tokenMatches('wrong-secret', 'same-secret'), false);
  assert.equal(tokenMatches('', 'same-secret'), false);
});

test('JSON body parser accepts JSON and rejects malformed/oversized bodies', async () => {
  assert.deepEqual(await parseJsonRequest(new Request('https://local.test', { method: 'POST', body: '{"ok":true}' })), { ok: true });
  await assert.rejects(() => parseJsonRequest(new Request('https://local.test', { method: 'POST', body: '{bad' })), HttpError);
  await assert.rejects(() => parseJsonRequest(new Request('https://local.test', { method: 'POST', body: '123456' }), 5), HttpError);
});

test('public repository API returns the catalog and rejects live edits', async () => {
  const get = await devContent(new Request('https://local.test/api/dev-content'));
  assert.equal(get.status, 200);
  assert.deepEqual(await get.json(), seed);

  const post = await devContent(new Request('https://local.test/api/dev-content', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(seed),
  }));
  assert.equal(post.status, 405);
});

test('public API routes reject unsupported methods before external requests', async () => {
  assert.equal((await chat(new Request('https://local.test', { method: 'GET' }))).status, 405);
  assert.equal((await models(new Request('https://local.test', { method: 'POST' }))).status, 405);
  assert.equal((await market(new Request('https://local.test', { method: 'POST' }))).status, 405);
});

test('chat and model routes fail closed when the Groq key is absent', async () => {
  const oldKey = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = '';
  try {
    const chatResponse = await chat(new Request('https://local.test/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'What work does ashiQ do?' }),
    }));
    const modelsResponse = await models(new Request('https://local.test/api/models'));
    assert.equal(chatResponse.status, 503);
    assert.equal(modelsResponse.status, 503);
  } finally {
    if (oldKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = oldKey;
  }
});

test('contact route reports missing email setup without saving a copy', async () => {
  const oldUser = process.env.SMTP_USER;
  const oldPassword = process.env.SMTP_PASSWORD;
  process.env.SMTP_USER = '';
  process.env.SMTP_PASSWORD = '';
  try {
    const response = await contact(new Request('https://local.test/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Visitor',
        x: '@visitor',
        telegram: '@visitor',
        message: 'This message contains more than ten words so it passes the existing contact form rule.',
      }),
    }));
    assert.equal(response.status, 503);
    assert.match((await response.json()).error, /not saved/i);
  } finally {
    if (oldUser === undefined) delete process.env.SMTP_USER;
    else process.env.SMTP_USER = oldUser;
    if (oldPassword === undefined) delete process.env.SMTP_PASSWORD;
    else process.env.SMTP_PASSWORD = oldPassword;
  }
});

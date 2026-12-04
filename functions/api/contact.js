import { jsonResponse, parseJsonRequest, inputErrorResponse } from '../../netlify/shared/http.mjs';
import { wordCount } from '../../netlify/shared/validation.mjs';

const DEFAULT_CONTACT_TO = 'tobiweb377x@gmail.com';
const DEFAULT_SMTP_HOST = 'smtp.gmail.com';
const DEFAULT_SMTP_PORT = 587;
const SMTP_TIMEOUT_MS = 15000;

function encodeBase64Utf8(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function sanitizeHeader(value) {
  return String(value).replace(/[\r\n]+/g, ' ').trim();
}

function dotStuffBody(text) {
  return String(text)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => (line.startsWith('.') ? `.${line}` : line))
    .join('\r\n');
}

async function withTimeout(promise, ms, label) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`SMTP timeout: ${label}`)), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

class SmtpSession {
  constructor(socket) {
    this.socket = socket;
    this.reader = socket.readable.getReader();
    this.writer = socket.writable.getWriter();
    this.decoder = new TextDecoder();
    this.encoder = new TextEncoder();
    this.buffer = '';
  }

  release() {
    try { this.reader.releaseLock(); } catch { /* ignore */ }
    try { this.writer.releaseLock(); } catch { /* ignore */ }
  }

  upgrade(socket) {
    this.socket = socket;
    this.reader = socket.readable.getReader();
    this.writer = socket.writable.getWriter();
    this.buffer = '';
  }

  async readLine() {
    while (true) {
      const idx = this.buffer.indexOf('\n');
      if (idx !== -1) {
        const line = this.buffer.slice(0, idx).replace(/\r$/, '');
        this.buffer = this.buffer.slice(idx + 1);
        return line;
      }
      const { value, done } = await withTimeout(this.reader.read(), SMTP_TIMEOUT_MS, 'read');
      if (done) {
        throw new Error('SMTP connection closed unexpectedly');
      }
      this.buffer += this.decoder.decode(value, { stream: true });
    }
  }

  async readResponse(expectedCode) {
    const lines = [];
    let code = '';
    while (true) {
      const line = await this.readLine();
      lines.push(line);
      if (line.length >= 3 && /^\d{3}/.test(line)) {
        code = line.slice(0, 3);
        if (line[3] !== '-') break;
      } else {
        throw new Error(`Malformed SMTP response: ${line}`);
      }
    }
    if (expectedCode && code !== String(expectedCode)) {
      throw new Error(`SMTP expected ${expectedCode}, got ${code}: ${lines.join(' | ')}`);
    }
    return { code, lines };
  }

  async writeRaw(text) {
    await withTimeout(this.writer.write(this.encoder.encode(text)), SMTP_TIMEOUT_MS, 'write');
  }

  async sendCommand(command, expectedCode) {
    await this.writeRaw(`${command}\r\n`);
    return this.readResponse(expectedCode);
  }
}

export async function sendSmtpMail({
  host,
  port,
  user,
  password,
  to,
  subject,
  text,
  ehloHost = 'ashiq-dev.pages.dev',
  connectFn,
}) {
  const connect = connectFn ?? (await import('cloudflare:sockets')).connect;
  const implicitTls = port === 465 || port === 2465;
  let socket = connect(
    { hostname: host, port },
    { secureTransport: implicitTls ? 'on' : 'starttls', allowHalfOpen: false },
  );
  const session = new SmtpSession(socket);

  try {
    await session.readResponse(220);
    await session.sendCommand(`EHLO ${ehloHost}`, 250);

    if (!implicitTls) {
      await session.sendCommand('STARTTLS', 220);
      session.release();
      socket = socket.startTls();
      session.upgrade(socket);
      await session.sendCommand(`EHLO ${ehloHost}`, 250);
    }

    const authPayload = encodeBase64Utf8(`\x00${user}\x00${password}`);
    await session.sendCommand(`AUTH PLAIN ${authPayload}`, 235);
    await session.sendCommand(`MAIL FROM:<${sanitizeHeader(user)}>`, 250);
    await session.sendCommand(`RCPT TO:<${sanitizeHeader(to)}>`, 250);
    await session.sendCommand('DATA', 354);

    const headers = [
      `From: Portfolio Contact <${sanitizeHeader(user)}>`,
      `To: <${sanitizeHeader(to)}>`,
      `Subject: ${sanitizeHeader(subject)}`,
      `Date: ${new Date().toUTCString()}`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: 8bit',
    ].join('\r\n');

    const payload = `${headers}\r\n\r\n${dotStuffBody(text)}\r\n.`;
    await session.sendCommand(payload, 250);
    await session.sendCommand('QUIT', 221);
  } finally {
    session.release();
    try { await socket.close(); } catch { /* ignore */ }
  }
}

export async function onRequest({ request, env = {} }, options = {}) {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, { Allow: 'POST' });
  }

  let body;
  try {
    body = await parseJsonRequest(request, 16 * 1024);
  } catch (error) {
    return inputErrorResponse(error);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse({ error: 'Invalid contact form.' }, 400);
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const xHandle = typeof body.x === 'string' ? body.x.trim() : '';
  const telegram = typeof body.telegram === 'string' ? body.telegram.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!name || !xHandle || !telegram) {
    return jsonResponse({ error: 'Name, X handle and Telegram handle are required.' }, 400);
  }
  if (name.length > 120 || xHandle.length > 120 || telegram.length > 120 || message.length > 4000) {
    return jsonResponse({ error: 'One or more fields are too long.' }, 400);
  }
  if (wordCount(message) < 10) {
    return jsonResponse({ error: 'Message must be at least 10 words.' }, 400);
  }

  const user = typeof env.SMTP_USER === 'string' ? env.SMTP_USER.trim() : '';
  const password = typeof env.SMTP_PASSWORD === 'string' ? env.SMTP_PASSWORD : '';
  if (!user || !password) {
    return jsonResponse({
      error: 'Email delivery is not configured for this host. The message was not saved.',
    }, 503);
  }

  const port = Number(env.SMTP_PORT || DEFAULT_SMTP_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535 || port === 25) {
    return jsonResponse({ error: 'Email delivery is not configured correctly.' }, 503);
  }

  const host = (typeof env.SMTP_HOST === 'string' && env.SMTP_HOST.trim()) || DEFAULT_SMTP_HOST;
  const to = (typeof env.CONTACT_TO === 'string' && env.CONTACT_TO.trim()) || DEFAULT_CONTACT_TO;

  try {
    await sendSmtpMail({
      host,
      port,
      user,
      password,
      to,
      subject: 'Portfolio contact message',
      text: `Name: ${name}\nX: ${xHandle}\nTelegram: ${telegram}\n\n${message}`,
      connectFn: options.connectFn,
    });
    return jsonResponse({ ok: true, delivered: true, note: 'Message delivered to email.' });
  } catch {
    return jsonResponse({ error: 'Email delivery failed. No copy of the message was saved.' }, 502);
  }
}

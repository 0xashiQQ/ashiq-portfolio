import nodemailer from 'nodemailer';
import { jsonResponse, parseJsonRequest, inputErrorResponse } from '../shared/http.mjs';
import { wordCount } from '../shared/validation.mjs';

export const config = { path: '/api/contact' };
const DEFAULT_CONTACT_TO = 'tobiweb377x@gmail.com';

export default async function contact(request) {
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

  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  if (!user || !password) {
    return jsonResponse({ error: 'Email delivery is not configured. The message was not saved.' }, 503);
  }

  const port = Number(process.env.SMTP_PORT || 587);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return jsonResponse({ error: 'Email delivery is not configured correctly.' }, 503);
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user, pass: password },
    connectionTimeout: 12000,
    greetingTimeout: 12000,
    socketTimeout: 20000,
  });

  try {
    await transporter.sendMail({
      from: { name: 'Portfolio Contact', address: user },
      to: process.env.CONTACT_TO || DEFAULT_CONTACT_TO,
      subject: 'Portfolio contact message',
      text: `Name: ${name}\nX: ${xHandle}\nTelegram: ${telegram}\n\n${message}`,
    });
    return jsonResponse({ ok: true, delivered: true, note: 'Message delivered to email.' });
  } catch {
    return jsonResponse({ error: 'Email delivery failed. No copy of the message was saved.' }, 502);
  }
}

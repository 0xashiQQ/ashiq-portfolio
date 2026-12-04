import chatHandler from '../../netlify/functions/chat.mjs';

export function onRequest({ request, env }) {
  return chatHandler(request, env);
}

import modelsHandler from '../../netlify/functions/models.mjs';

export function onRequest({ request, env }) {
  return modelsHandler(request, env);
}

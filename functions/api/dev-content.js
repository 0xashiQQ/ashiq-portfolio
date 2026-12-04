import devContentHandler from '../../netlify/functions/dev-content.mjs';

export function onRequest({ request }) {
  return devContentHandler(request);
}

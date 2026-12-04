import marketHandler from '../../netlify/functions/market.mjs';

export function onRequest({ request }) {
  return marketHandler(request);
}

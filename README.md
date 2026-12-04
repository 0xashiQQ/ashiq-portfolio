# 0xashiQ Portfolio

A portfolio for ashiQ, a blockchain developer and smart contract engineer. The site has a main portfolio page and a developer portal.

## Pages

- `index.html` — main portfolio
- `dev.html` — developer portal and public repository list

## Local setup

Requires Node.js 22 or later and Python 3.

```sh
npm install
npm test
npm run build
python server.py
```

Open `http://127.0.0.1:8080`. Use `python server.py` rather than `python -m http.server` if you need the local API routes.

The local server reads secrets from environment variables. It does not save contact form messages to a file. Without SMTP settings, it reports that email delivery is not configured and saves no copy.

## Cloudflare Pages deployment

This project is prepared for a free Cloudflare Pages deployment. Connect the private GitHub repository, select branch `main`, use build command `npm run build`, and set the output directory to `dist`. `wrangler.jsonc` contains the Pages project name and output directory. The `functions/api/` files expose the API routes; the build generates `_routes.json` so serverless functions run only for `/api/*` requests.

Add `GROQ_API_KEY` as an encrypted production and preview secret in Cloudflare Pages to enable chat and model discovery. `GROQ_MODEL` is optional and defaults to `qwen/qwen3.8-27b`. Never commit secrets or paste them into chat. Rotate any previously exposed key before configuring a fresh one.

The contact endpoint currently fails closed with HTTP 503 until an email-delivery provider is configured for Cloudflare; it does not save a copy of messages. The public repository list is read-only: update `dev_content.json` in the repository and redeploy to publish changes.

After `ashiq-dev.is-a.dev` is registered, add it as a custom domain in the Pages project and use the DNS target Cloudflare displays. is-a.dev registration must be submitted by the domain user through its GitHub process; this repository does not register the domain automatically.

## Legacy Netlify configuration

`netlify.toml` and the original Netlify function handlers are retained for rollback. Cloudflare Pages is the intended new hosting target; no migration is considered complete until the Cloudflare deployment and custom domain are verified.


## Security notes

- Keep API keys, SMTP credentials, admin tokens, and `.env` files out of Git.
- `contact_inbox.jsonl`, Python bytecode, build output, and `.agents/` are ignored by Git.
- A GitHub repository can be private while Cloudflare Pages serves the public site.
- The deployable static files are limited by the build script; test the built `dist/` directory before publishing.

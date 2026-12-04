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

## Netlify deployment

The Netlify build publishes only `dist/`. The build script copies the two pages, the shared CSS/JavaScript, and files under `assets/`; it does not publish the project root, Python source, contact records, or environment files.

Netlify build settings are in `netlify.toml`. Connect this repository to Netlify and use the included build command and publish directory. The public repository list on the deployed site is read-only for now; update `dev_content.json` in the repository and redeploy to publish changes.

Set these values in the Netlify site's environment-variable settings, not in source files:

- `GROQ_API_KEY` — enables the AI chat and model list
- `GROQ_MODEL` — optional; defaults to `qwen/qwen3.8-27b`
- `SMTP_USER` and `SMTP_PASSWORD` — enable contact email delivery
- `SMTP_HOST` and `SMTP_PORT` — optional; default to Gmail SMTP on port 587
- `CONTACT_TO` — optional; destination inbox (defaults to the portfolio contact address)

Contact submissions are emailed directly and are not saved as a second copy by the site. If SMTP is not configured or delivery fails, the form reports an error and does not claim success.

## Security notes

- Keep API keys, SMTP credentials, admin tokens, and `.env` files out of Git.
- `contact_inbox.jsonl`, Python bytecode, build output, and `.agents/` are ignored by Git.
- A GitHub repository can be private while Netlify serves the public site.
- The deployable static files are limited by the build script; test the built `dist/` directory before publishing.

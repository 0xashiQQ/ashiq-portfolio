"""Static site server with a Groq-backed chat proxy for the portfolio chat box.

The Groq key is read from the GROQ_API_KEY environment variable. It is never
written into the HTML, JavaScript, or any file in this directory.

Run:
  GROQ_API_KEY=your_key python server.py
(or set the variable in the shell before starting the server)
"""

import json
import os
import re
import smtplib
import time
from email.message import EmailMessage
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = os.environ.get("GROQ_MODEL", "qwen/qwen3.8-27b")
DEV_CONTENT_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dev_content.json")


def env_user(name, default=""):
    value = os.environ.get(name, "")
    if value:
        return value
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Environment") as key:
            return winreg.QueryValueEx(key, name)[0]
    except Exception:
        return default


CONTACT_TO = env_user("CONTACT_TO", "tobiweb377x@gmail.com")
MARKET_URL = "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true"
_market_cache = {"time": 0, "data": None}


def get_market():
    if _market_cache["data"] and time.time() - _market_cache["time"] < 60:
        return _market_cache["data"]
    try:
        request = urllib.request.Request(
            MARKET_URL,
            headers={"Accept": "application/json", "User-Agent": "Mozilla/5.0 PortfolioChat/1.0"},
        )
        with urllib.request.urlopen(request, timeout=12) as response:
            raw = json.loads(response.read().decode("utf-8"))
        data = {
            "BTC": {"usd": raw["bitcoin"]["usd"], "change": raw["bitcoin"].get("usd_24h_change", 0)},
            "ETH": {"usd": raw["ethereum"]["usd"], "change": raw["ethereum"].get("usd_24h_change", 0)},
            "SOL": {"usd": raw["solana"]["usd"], "change": raw["solana"].get("usd_24h_change", 0)},
        }
        _market_cache["time"] = time.time()
        _market_cache["data"] = data
        return data
    except Exception:
        return _market_cache["data"] or {}



def load_dev_content():
    try:
        with open(DEV_CONTENT_FILE, "r", encoding="utf-8") as src:
            data = json.load(src)
        if isinstance(data.get("categories"), list):
            return data
    except Exception:
        pass
    return {"categories": []}


def valid_dev_content(data):
    if not isinstance(data, dict) or not isinstance(data.get("categories"), list):
        return False
    for cat in data["categories"]:
        if not isinstance(cat, dict) or not isinstance(cat.get("items"), list):
            return False
        for item in cat["items"]:
            if not isinstance(item, dict) or any(not isinstance(item.get(k), str) for k in ("title", "tag", "desc", "clone")):
                return False
    return True



def repo_catalog_prompt():
    data = load_dev_content()
    lines = ["These repositories and dev tools ARE part of this portfolio site, including content and video creation, investigation, build, top resources, automation, and agent tools. When a visitor asks how to set up or use any of them, answer warmly and guide them step by step. Never say a listed repo is not part of the site. For investigation tools, require lawful public source research or explicit authorization and never help with harassment, doxxing, or private data."]
    for cat in data.get("categories", []):
        lines.append("CATEGORY: " + str(cat.get("label", "")))
        for item in cat.get("items", []):
            desc = str(item.get("desc", ""))[:130]
            lines.append("- " + str(item.get("title", "")) + ": " + desc + " Clone: " + str(item.get("clone", "")))
    lines.append("When guiding setup, give short numbered steps with the exact clone command, dependency install, and first run. Mention required API keys or model weights and tell users never to paste secrets into chat. For investigation tools, state that they must only be used on systems the user owns or is authorized to test.")
    return "\n".join(lines)


def word_count(text):
    return len(re.findall(r"\b[\w]+\b", text or ""))


def deliver_contact(name, x_handle, tg_handle, message):
    host = env_user("SMTP_HOST", "smtp.gmail.com")
    port = int(env_user("SMTP_PORT", "587"))
    user = env_user("SMTP_USER", "")
    password = env_user("SMTP_PASSWORD", "")
    if not user or not password:
        return False, "Email delivery is not configured. No copy of the message was saved."

    mail = EmailMessage()
    mail["Subject"] = "Portfolio contact message"
    mail["From"] = user
    mail["To"] = CONTACT_TO
    mail.set_content(
        f"Name: {name}\nX: {x_handle}\nTelegram: {tg_handle}\n\n{message}"
    )
    try:
        with smtplib.SMTP(host, port, timeout=20) as smtp:
            smtp.starttls()
            smtp.login(user, password)
            smtp.send_message(mail)
        return True, "Message delivered."
    except Exception:
        return False, "Email delivery failed. No copy of the message was saved."


SYSTEM_PROMPT = """You are the on-site assistant for 0xashiQ (@0xashiQ_), a blockchain developer and community lead. Answer only about his work, this portfolio, his projects, skills, and contact details. Keep replies under 90 words. Use short plain sentences. No emoji. No markdown symbols. If a question is unrelated, say you only answer about 0xashiQ and his work.

Facts:
- Role: Blockchain Developer and Community Lead. Focus on consensus research, Web3 security bots, and community architecture.
- Darkhorse, Community Admin: Bitcoin native launchpad on RGB v0.11 for issuing and trading RGB assets with swap and a self custodial wallet.
- Acepyr, Community Admin: prediction market for open ended questions and debates with YES and NO belief tokens on Base, currently a play money testnet.
- DAWN Internet, Community Moderator: Solana DePIN broadband network where users share capacity and earn rewards. Nodes are verified by backhaul, location, and frequency proofs.
- Utexo, Community Moderator: Bitcoin native settlement layer for stablecoin payments. USDT is issued and transferred through RGB with client side validation and Bitcoin anchored settlement.
- Retium Chain, Community Moderator: layer 1 blockchain built on prime number mathematics with parallel blocks, millisecond deterministic finality, post quantum signatures, and WebAssembly contracts.
- Skills: TypeScript, Python, Discord.js, webhooks, Docker, Next.js, React, security bots, and anti raid systems.
- Contact: email tobiweb377x@gmail.com, Telegram @ashIQ_BNF, Discord 0xashiQ_77x, Twitter @0xashiQ_.
- This site has Overview, Identity, Experience, Expertise, Services, Contact sections and a developer portal at dev.html.
- If a visitor asks about crypto prices or tokens, use the live market snapshot in the conversation and say it is live data. Keep it short."""


class PortfolioHandler(SimpleHTTPRequestHandler):
    STATIC_ROOT_FILES = {"index.html", "dev.html", "styles.css", "script.js"}

    def __init__(self, *args, **kwargs):
        kwargs["directory"] = os.path.dirname(os.path.abspath(__file__))
        super().__init__(*args, **kwargs)

    def translate_path(self, path):
        requested = super().translate_path(path)
        root = os.path.realpath(os.path.dirname(os.path.abspath(__file__)))
        resolved = os.path.realpath(requested)
        try:
            relative = os.path.relpath(resolved, root)
            if os.path.commonpath((root, resolved)) != root:
                return os.path.join(root, ".blocked-static-path")
        except (ValueError, OSError):
            return os.path.join(root, ".blocked-static-path")

        if relative == ".":
            return os.path.join(root, "index.html")

        parts = relative.split(os.sep)
        if (not parts or any(part.startswith(".") for part in parts)
                or (parts[0] not in self.STATIC_ROOT_FILES and parts[0] != "assets")):
            return os.path.join(root, ".blocked-static-path")
        return requested

    def list_directory(self, path):
        self.send_error(404, "Not Found")
        return None

    def do_GET(self):
        if self.path == "/api/dev-content":
            self._json(200, load_dev_content())
            return
        if self.path == "/api/dev-content-admin":
            expected = env_user("ADMIN_TOKEN", "")
            if not expected:
                self._json(503, {"error": "Admin editing is not configured. Set ADMIN_TOKEN on the server."})
                return
            if self.headers.get("X-Admin-Token", "") != expected:
                self._json(401, {"error": "Invalid admin token."})
                return
            self._json(200, load_dev_content())
            return
        if self.path == "/api/market":
            self._json(200, get_market())
            return
        if self.path == "/api/models":
            api_key = os.environ.get("GROQ_API_KEY", "")
            if not api_key:
                self._json(503, {"error": "GROQ_API_KEY not configured."})
                return
            try:
                request = urllib.request.Request(
                    "https://api.groq.com/openai/v1/models",
                    headers={
                        "Authorization": "Bearer " + api_key,
                        "Accept": "application/json",
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) PortfolioChat/1.0",
                    },
                )
                with urllib.request.urlopen(request, timeout=20) as response:
                    data = json.loads(response.read().decode("utf-8"))
                self._json(200, {"models": [m.get("id") for m in data.get("data", [])]})
            except Exception as exc:
                self._json(502, {"error": str(exc)[:200]})
            return
        return super().do_GET()

    def do_POST(self):
        if self.path == "/api/dev-content":
            expected = env_user("ADMIN_TOKEN", "")
            if not expected:
                self._json(503, {"error": "Admin editing is not configured. Set ADMIN_TOKEN on the server."})
                return
            if self.headers.get("X-Admin-Token", "") != expected:
                self._json(401, {"error": "Invalid admin token."})
                return
            try:
                length = int(self.headers.get("Content-Length", "0"))
                data = json.loads(self.rfile.read(length) or b"{}")
                if not valid_dev_content(data):
                    self._json(400, {"error": "Invalid content structure."})
                    return
                temp = DEV_CONTENT_FILE + ".tmp"
                with open(temp, "w", encoding="utf-8") as dst:
                    json.dump(data, dst, ensure_ascii=False, indent=2)
                os.replace(temp, DEV_CONTENT_FILE)
                self._json(200, {"ok": True})
            except Exception as exc:
                self._json(500, {"error": "Save failed. " + str(exc)[:120]})
            return
        if self.path == "/api/contact":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                body = json.loads(self.rfile.read(length) or b"{}")
                name = str(body.get("name", "")).strip()[:120]
                x_handle = str(body.get("x", "")).strip()[:120]
                tg_handle = str(body.get("telegram", "")).strip()[:120]
                message = str(body.get("message", "")).strip()[:4000]
                if not name or not x_handle or not tg_handle:
                    self._json(400, {"error": "Name, X handle and Telegram handle are required."})
                    return
                if word_count(message) < 10:
                    self._json(400, {"error": "Message must be at least 10 words."})
                    return
                delivered, note = deliver_contact(name, x_handle, tg_handle, message)
                if not delivered:
                    self._json(503, {"error": note})
                    return
                self._json(200, {"ok": True, "delivered": True, "note": note})
            except Exception:
                self._json(500, {"error": "Contact request could not be delivered. No copy was saved."})
            return
        if self.path != "/api/chat":
            self.send_error(404, "Not Found")
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            body = json.loads(self.rfile.read(length) or b"{}")
            message = str(body.get("message", "")).strip()[:1000]
            if not message:
                self._json(400, {"error": "Empty message."})
                return

            api_key = os.environ.get("GROQ_API_KEY", "")
            if not api_key:
                self._json(503, {"error": "AI chat is not configured. Set GROQ_API_KEY on the server and restart it."})
                return

            system_prompt = SYSTEM_PROMPT + "\n\n" + repo_catalog_prompt()
            crypto_words = ("btc", "bitcoin", "eth", "ethereum", "sol", "solana", "price", "prices", "token", "crypto", "market", "killzone")
            if any(word in message.lower() for word in crypto_words):
                market = get_market()
                if market:
                    snapshot = " // ".join(
                        f"{key} ${item['usd']:,.2f} ({item['change']:+.2f}% 24h)"
                        for key, item in market.items()
                    )
                    system_prompt += " Live market snapshot: " + snapshot + "."

            payload = json.dumps({
                "model": MODEL,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": message},
                ],
                "temperature": 0.4,
                "max_tokens": 300,
            }).encode("utf-8")

            request = urllib.request.Request(
                GROQ_URL,
                data=payload,
                headers={
                    "Authorization": "Bearer " + api_key,
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) PortfolioChat/1.0",
                },
                method="POST",
            )
            with urllib.request.urlopen(request, timeout=30) as response:
                result = json.loads(response.read().decode("utf-8"))
            reply = result["choices"][0]["message"]["content"].strip()
            self._json(200, {"reply": reply})
        except urllib.error.HTTPError as exc:
            detail = exc.read().decode("utf-8", "ignore")[:500]
            self._json(502, {"error": "Groq returned " + str(exc.code) + ". " + detail})
        except Exception as exc:
            self._json(502, {"error": "AI request failed. " + str(exc)[:160]})

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        return super().end_headers()

    def _json(self, status, data):
        payload = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8080"))
    print(f"Serving HTTP on 127.0.0.1 port {port} (http://127.0.0.1:{port}/) ...")
    ThreadingHTTPServer(("127.0.0.1", port), PortfolioHandler).serve_forever()

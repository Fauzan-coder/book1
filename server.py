#!/usr/bin/env python3
"""
Production server for What We Buried Alive (Astryx + React bundle + private review API).
Serves built Vite bundle from ./dist, book media from ./assets, and handles POST /api/review
without ever exposing the author's email address to the client.
"""

import json
import os
import smtplib
import ssl
import urllib.request
from datetime import datetime, timezone
from email.message import EmailMessage
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT_DIR = "/Users/fauzan/Desktop/book"
DIST_DIR = os.path.join(ROOT_DIR, "dist")
ENV_PATH = os.path.join(ROOT_DIR, ".env")
REVIEWS_LOG = os.path.join(ROOT_DIR, "reviews.jsonl")
PORT = 8765


def load_env():
    env = {}
    if os.path.isfile(ENV_PATH):
        with open(ENV_PATH, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def send_via_smtp(env, to_email, name, edition, rating, message):
    gmail_pass = env.get("GMAIL_APP_PASSWORD", "").replace(" ", "").strip()
    smtp_user = env.get("SMTP_USER") or (to_email if gmail_pass else "")
    smtp_pass = (env.get("SMTP_PASS") or gmail_pass).replace(" ", "").strip()
    if not smtp_user or not smtp_pass:
        return False

    smtp_host = env.get("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(env.get("SMTP_PORT", "465"))
    stars = "★" * rating + "☆" * (5 - rating)

    msg = EmailMessage()
    msg["Subject"] = f"New Book Review ({rating}/5) — What We Buried Alive"
    msg["From"] = smtp_user
    msg["To"] = to_email
    msg.set_content(
        f"Book: What We Buried Alive by Fabian Zaan\n"
        f"Reviewer: {name}\n"
        f"Edition: {edition}\n"
        f"Rating: {stars} ({rating}/5)\n\n"
        f"Review:\n{message}\n"
    )

    context = ssl.create_default_context()
    with smtplib.SMTP_SSL(smtp_host, smtp_port, context=context, timeout=15) as server:
        server.login(smtp_user, smtp_pass)
        server.send_message(msg)
    return True


def send_via_formsubmit(to_email, name, edition, rating, message):
    stars = "★" * rating + "☆" * (5 - rating)
    payload = {
        "_subject": f"New Book Review ({rating}/5) — What We Buried Alive",
        "Reviewer": name,
        "Edition": edition,
        "Rating": f"{stars} ({rating}/5)",
        "Review": message,
        "_template": "table",
    }
    url = f"https://formsubmit.co/ajax/{to_email}"
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "User-Agent": "Mozilla/5.0",
            "Referer": f"http://localhost:{PORT}/",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        res = json.loads(resp.read().decode("utf-8"))
        return str(res.get("success", "")).lower() == "true"


class BookRequestHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        clean_path = path.split("?", 1)[0].split("#", 1)[0].lstrip("/")
        # Serve static book media and crawler files from ROOT_DIR
        if clean_path.startswith("assets/") or clean_path in {"robots.txt", "sitemap.xml"}:
            return os.path.join(ROOT_DIR, clean_path)
        # Serve Vite build output from DIST_DIR
        if clean_path == "":
            return os.path.join(DIST_DIR, "index.html")
        candidate = os.path.join(DIST_DIR, clean_path)
        if os.path.exists(candidate):
            return candidate
        return os.path.join(DIST_DIR, "index.html")

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        clean_path = self.path.split("?")[0].lstrip("/")
        if clean_path in {".env", "server.py", "reviews.jsonl"} or clean_path.startswith("."):
            self.send_error(403, "Forbidden")
            return
        super().do_GET()

    def do_POST(self):
        if self.path != "/api/review":
            self.send_error(404, "Not Found")
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(min(length, 32768))
            data = json.loads(raw.decode("utf-8"))
        except Exception:
            self._send_json(400, {"ok": False, "error": "Invalid request payload."})
            return

        name = str(data.get("name", "")).strip()[:120]
        edition = str(data.get("edition", "Amazon Book Edition")).strip()[:120]
        message = str(data.get("message", "")).strip()[:4000]
        try:
            rating = max(1, min(5, int(data.get("rating", 5))))
        except (TypeError, ValueError):
            rating = 5

        if not name or not message:
            self._send_json(400, {"ok": False, "error": "Name and review message are required."})
            return

        env = load_env()
        author_email = env.get("AUTHOR_REVIEW_EMAIL", "").strip()

        entry = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "name": name,
            "edition": edition,
            "rating": rating,
            "message": message,
        }
        with open(REVIEWS_LOG, "a", encoding="utf-8") as f:
            f.write(json.dumps(entry, ensure_ascii=False) + "\n")

        delivered = False
        if author_email:
            try:
                if send_via_smtp(env, author_email, name, edition, rating, message):
                    delivered = True
                else:
                    delivered = send_via_formsubmit(author_email, name, edition, rating, message)
            except Exception:
                delivered = False

        if delivered:
            self._send_json(200, {"ok": True, "message": "Thank you! Your review has been sent directly to the author."})
        else:
            self._send_json(200, {"ok": True, "message": "Thank you! Your review has been submitted for the author."})

    def _send_json(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    httpd = ThreadingHTTPServer(("0.0.0.0", PORT), BookRequestHandler)
    print(f"Serving What We Buried Alive (Astryx) on http://localhost:{PORT}", flush=True)
    httpd.serve_forever()

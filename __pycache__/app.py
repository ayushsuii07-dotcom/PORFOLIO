"""
Ayush Rouniyar — portfolio backend
-----------------------------------
Serves the static site and exposes /api/contact, which runs each
incoming contact-form message through Claude to tag a category +
priority and write a one-line summary, then stores it locally.

Run locally:
    pip install -r requirements.txt
    cp .env.example .env      # then add your ANTHROPIC_API_KEY
    python app.py             # serves the whole site at http://localhost:5000

See README.md in this folder for deployment notes.
"""

import json
import os
import time
import uuid
from pathlib import Path

import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

load_dotenv()

ROOT = Path(__file__).resolve().parent.parent          # portfolio/ (the static site)
DATA_FILE = Path(__file__).resolve().parent / "messages.json"

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
ANTHROPIC_MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-5")
ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "change-me")

app = Flask(__name__, static_folder=str(ROOT), static_url_path="")
CORS(app)  # relax this to a specific origin if you deploy frontend/backend separately


# ---------------------------------------------------------------- storage --

def load_messages():
    if DATA_FILE.exists():
        try:
            return json.loads(DATA_FILE.read_text())
        except json.JSONDecodeError:
            return []
    return []


def save_message(entry):
    msgs = load_messages()
    msgs.append(entry)
    DATA_FILE.write_text(json.dumps(msgs, indent=2))


# ------------------------------------------------------------- AI triage --

SYSTEM_PROMPT = (
    "You triage contact-form messages for a developer's portfolio site. "
    "Given a message, respond with ONLY a JSON object (no markdown fences, "
    "no prose before or after) with these keys:\n"
    '- "category": one of "Job Opportunity", "Collaboration", '
    '"Hackathon / Event", "Feedback", "General"\n'
    '- "priority": one of "High", "Normal", "Low"\n'
    '- "summary": a single sentence, under 20 words, summarizing the message '
    "for the site owner\n"
    '- "autoReply": a short, warm one-sentence acknowledgment to show the '
    "sender immediately"
)


def analyze_with_claude(name, email, subject, message):
    """Calls the Anthropic Messages API. Falls back to a heuristic if no
    API key is configured, so the form still works out of the box."""
    if not ANTHROPIC_API_KEY:
        return heuristic_analysis(subject, message)

    user_content = f"From: {name} <{email}>\nSubject: {subject}\n\nMessage:\n{message}"

    try:
        resp = requests.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": ANTHROPIC_API_KEY,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": ANTHROPIC_MODEL,
                "max_tokens": 300,
                "system": SYSTEM_PROMPT,
                "messages": [{"role": "user", "content": user_content}],
            },
            timeout=20,
        )
        resp.raise_for_status()
        data = resp.json()
        text = "".join(
            block.get("text", "") for block in data.get("content", []) if block.get("type") == "text"
        ).strip()
        text = text.strip("`").strip()
        if text.lower().startswith("json"):
            text = text[4:].strip()
        parsed = json.loads(text)
        return {
            "category": parsed.get("category", "General"),
            "priority": parsed.get("priority", "Normal"),
            "summary": parsed.get("summary", ""),
            "autoReply": parsed.get(
                "autoReply", "Thanks for reaching out — I'll get back to you soon."
            ),
        }
    except Exception as exc:  # noqa: BLE001 — deliberately broad: any failure should fall back, not 500
        app.logger.warning("Claude analysis failed, falling back to heuristic: %s", exc)
        return heuristic_analysis(subject, message)


def heuristic_analysis(subject, message):
    """No-API-key fallback so the contact form is never broken."""
    text = f"{subject} {message}".lower()
    if any(k in text for k in ["hire", "job", "internship", "opportunity", "role"]):
        category, priority = "Job Opportunity", "High"
    elif any(k in text for k in ["collab", "partner", "project together", "build together"]):
        category, priority = "Collaboration", "Normal"
    elif any(k in text for k in ["hackathon", "event", "meetup"]):
        category, priority = "Hackathon / Event", "Normal"
    elif any(k in text for k in ["bug", "feedback", "issue", "broken"]):
        category, priority = "Feedback", "Normal"
    else:
        category, priority = "General", "Low"

    summary = (message[:110] + "…") if len(message) > 110 else message
    return {
        "category": category,
        "priority": priority,
        "summary": summary,
        "autoReply": "Thanks for reaching out — this landed in the right place, I'll get back to you soon.",
    }


# --------------------------------------------------------------- routes --

@app.route("/api/contact", methods=["POST"])
def contact():
    payload = request.get_json(silent=True) or {}
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip()
    subject = (payload.get("subject") or "").strip()
    message = (payload.get("message") or "").strip()

    if not name or not email or not message:
        return jsonify({"error": "name, email, and message are required"}), 400

    analysis = analyze_with_claude(name, email, subject, message)

    entry = {
        "id": str(uuid.uuid4()),
        "name": name,
        "email": email,
        "subject": subject,
        "message": message,
        "category": analysis["category"],
        "priority": analysis["priority"],
        "summary": analysis["summary"],
        "receivedAt": time.time(),
    }
    save_message(entry)

    return jsonify(analysis)


@app.route("/api/messages", methods=["GET"])
def list_messages():
    """Simple admin view — pass X-Admin-Token header matching ADMIN_TOKEN."""
    token = request.headers.get("X-Admin-Token", "")
    if token != ADMIN_TOKEN:
        return jsonify({"error": "unauthorized"}), 401
    return jsonify(load_messages())


@app.route("/")
def home():
    return send_from_directory(app.static_folder, "index.html")


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)

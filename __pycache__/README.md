# Ayush Rouniyar — Portfolio

Five pages (Home, About, Projects, Arts, Contact), heavy motion (animated
particle-network hero, decrypt-in headlines, 3D tilt cards, scroll reveals),
and an AI-powered contact form backed by a small Flask API.

## Structure

```
portfolio/
├── index.html          Home
├── about.html           About
├── projects.html        Projects
├── arts.html             Arts / writing
├── contact.html          Contact (AI-triaged form)
├── css/style.css         All styles (design tokens at the top)
├── js/
│   ├── main.js            nav, decrypt animation, scroll reveal, card tilt
│   ├── particles.js       three.js hero background
│   └── contact.js         talks to /api/contact
└── backend/
    ├── app.py              Flask API (AI triage + message storage)
    ├── requirements.txt
    └── .env.example
```

## 1. Preview the frontend only (no AI yet)

Just open `index.html` in a browser, or serve the folder so relative
paths behave the same as they will in production:

```bash
cd portfolio
python -m http.server 8000
# visit http://localhost:8000
```

The contact form will still render, but submitting it will show a
"couldn't reach the backend" message until you run the backend below.

## 2. Run the app locally

From the project root:

```bash
cd portfolio
pip install -r requirements.txt
copy .env.example .env
# open .env and paste in your ANTHROPIC_API_KEY (console.anthropic.com)
python app.py
```

This serves the **entire site**, frontend included, at
`http://localhost:5000` — visit that instead of the static server. The
contact form now runs each message through Claude to tag a category,
priority, and one-line summary before it's saved to
`messages.json` in the project root.

No API key yet? The form still works — `app.py` falls back to a simple
keyword-based triage so nothing is broken while you're setting things up.

### Viewing submitted messages

```bash
curl -H "X-Admin-Token: <value from .env>" http://localhost:5000/api/messages
```

## 3. Content still to fill in

- `arts.html` — every card is a labeled placeholder. Swap in your real
  poems, story excerpts, lyrics, and blog excerpts (search for
  `placeholder-note` to find every spot).
- `contact.html` — replace the GitHub/LinkedIn `href="#"` placeholders
  and the `hello@ayushrouniyar.dev` email with your real ones (same
  address appears in every page's footer).
- `projects.html` / `index.html` — replace the `href="#"` project links
  with live demo / repo URLs once they're hosted.

## 4. Deploying

The simplest deploy is to host the entire project root on a Python runtime:

- Render: use the included `render.yaml` and set environment secrets in the dashboard.
- Railway: deploy this repo directly and set the same env vars.
- PythonAnywhere / VPS: run `python app.py` with `PORT` configured by the platform.

This project already serves the static frontend and the API from the same app,
so one host covers both.

Important:
- keep your `ANTHROPIC_API_KEY` in environment variables / host secrets
- never commit `.env` to version control
- if you split frontend and backend later, set `window.PORTFOLIO_API_BASE` before `contact.js` loads

# yash.dev

![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat&logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white)

A developer portfolio built to look and feel exactly like Visual Studio Code — complete with a 3D animated background, file explorer, tabs, syntax highlighting, a live terminal, and a status bar.

**Live:** [https://portfolio-v5-vs.vercel.app](https://portfolio-v5-vs.vercel.app)

## What's Inside

The original VS Code workspace is available from **Editor view** or at `/?view=editor`. Each "file" in the explorer maps to a section of my profile:

- `README.md` — Profile overview, career goal, core stack
- `skills.json` — Technical skills rendered as interactive cards
- `projects.py` — Featured projects in a Python class structure
- `career_timeline.tsx` — Work experience and education timeline

Each file has two view modes: a rich **Preview** (formatted UI) and a **Code** view with syntax highlighting — toggled via the breadcrumb bar.

## Features

- Three.js 3D background — floating icosahedron nodes with particle field and connecting edges
- Full VS Code chrome — title bar, activity bar, file explorer sidebar, editor tabs, breadcrumbs, terminal panel, and blue status bar
- Boot sequence loading screen on first visit
- Live terminal with randomly cycling backend-flavoured log messages
- User profile popup on activity bar hover — shows availability status
- Mobile responsive — sidebar collapses to a hamburger menu on small screens
- Reduced particle count on mobile for performance

## Tech Stack

- **React + Vite** — component architecture and fast builds
- **Three.js** — 3D scene, particles, icosahedron meshes
- **Tailwind CSS** — utility-first styling with VS Code colour tokens
- **Lucide React** — VS Code-accurate icon set
- **Vercel** — deployment, auto-deploys on push to `main`

## Running Locally

```bash
git clone https://github.com/Yashdafade/yash.dev.git
cd yash.dev
npm install
npm run dev
```

Open http://localhost:5173

## Portfolio chat on Vercel

The browser calls `/api/chat`. The Vercel Function holds the profile prompt and
calls Gemini. Chat starts off. The portfolio remains available while it is off.

Before turning chat on in Production:

1. In the Vercel project, open **Firewall → Configure → New Rule**. Choose the
   `@vercel/firewall` condition and set the rate limit ID to `portfolio-chat`.
   Set a fixed window of 60 seconds, 10 requests per client IP, then **Rate Limit**
   (HTTP 429). Review and publish the rule. The function denies chat requests
   if the rule is missing or the check fails.
2. Set a fresh, server-only `GEMINI_API_KEY` as a **Secret** for Production.
   Restrict the key to the Generative Language API in Google Cloud where supported.
   Enable Vercel’s automatic system variables so the function can verify it is
   running in Production and identify its deployment hostname.
3. Set Production `CHAT_ENABLED=true` and redeploy. Verify that normal questions
   succeed, the rate limit returns 429, and the frontend bundle contains no
   credentials. Remove or set `CHAT_ENABLED=false` and redeploy to turn chat off.

Chat messages are sent to Gemini through the function. The portfolio does not
forward chat transcripts to Telegram or analytics.

Run `node --test test/chat.test.js` to exercise the server protections without a
live key.

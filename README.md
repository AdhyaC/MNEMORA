# MNEMORA — Your Personal AI Chief of Staff

**Homingo Hackathon | Track A3 — A Personal Staff for Everyone**

MNEMORA is a conversational AI Chief of Staff that unifies your **calendar, inbox, reminders, commitments, and daily briefings** into a single React + Vite dashboard—so you can manage your day in plain English instead of switching between apps.

> *Less managing your life. More living it.*

---

## Key Features

- **Natural-Language Command Bar & Quick Actions:** Type any request in plain English or use one-click quick actions; Groq AI classifies intent and routes it automatically.
- **Daily Briefing:** Aggregates today's Google Calendar events, important Gmail threads, and pending reminders into a prioritized executive summary.
- **Inbox Intelligence (Gmail):** Fetches and deduplicates read/unread emails, flags urgent or reply-needed messages, and automatically creates Gmail reply drafts for review.
- **Commitment Tracker:** Extracts commitments and follow-ups from emails and supports full CRUD (create, list, update, complete, delete) via n8n Data Tables.
- **Calendar Management (Google Calendar):** Read, create, update, and delete events conversationally with `Asia/Kolkata` relative date/time parsing.
- **Smart Reminders:** Create, view, complete, and delete reminders backed by n8n Data Tables.
- **Human-in-the-Loop Approval:** Sensitive actions (creating, updating, or deleting events, reminders, or commitments) present a confirmation modal before execution.

---

## Architecture & Tech Stack

```text
React + Vite Dashboard (Command Bar, Live Panels & Approval Modal)
  │
  ▼  POST (via Vite /n8n proxy)
n8n Cloud Webhook (MNEMORA Agents)
  │
  ▼  Intent & Slot Classification
Groq AI (openai/gpt-oss-120b)
  │
  ├──▶ Analyze Inbox        (Gmail API + Groq Analyst + Drafts)
  ├──▶ Track Commitments    (Gmail API + n8n Data Tables)
  ├──▶ Build Daily Briefing (Google Calendar + Gmail + n8n Data Tables)
  ├──▶ Manage Reminders     (n8n Data Tables)
  └──▶ Manage Calendar      (Google Calendar API)
```

- **Frontend:** React, Vite, CSS (`Playfair Display` + `Inter`)
- **Backend / Orchestration:** n8n Cloud (`backend/MNEMORA Agents.json`)
- **AI / LLM:** Groq API (`openai/gpt-oss-120b`)
- **Integrations & Storage:** Google Calendar API, Gmail API, n8n Data Tables

---

## Repository Structure

```text
├── backend/
│   └── MNEMORA Agents.json   # Exported n8n multi-agent workflow
├── public/                   # Static assets (favicon.svg, icons.svg)
├── src/
│   ├── assets/               # Images & SVGs
│   ├── components/           # BriefingPanel, CommandBar, CommitmentsPanel, EmailsPanel, Lists, Forms, Ui
│   ├── context/
│   │   └── ActionContext.jsx # Approval modal & panel refresh state
│   ├── hooks/
│   │   └── useMessage.js     # Hook for queued n8n requests
│   ├── services/
│   │   ├── api.js            # Queued POST client for n8n webhooks
│   │   └── requests.js       # Natural-language request builders
│   ├── utils/                # Date/time (Asia/Kolkata) & response helpers
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js            # Dev proxy (/n8n -> n8n Cloud)
```

---

## Setup & Local Development

### Prerequisites
- **Node.js** (v18+ recommended)
- An **n8n Cloud** workspace with `backend/MNEMORA Agents.json` imported
- Configured credentials in n8n for **Groq API**, **Google Calendar**, and **Gmail** (plus n8n Data Tables for Reminders & Commitments)

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd <repo-folder>
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the project root (next to `package.json`):

```env
# Use /webhook/ for active production workflows, or /webhook-test/ while testing in n8n editor
VITE_N8N_WEBHOOK_URL=/n8n/webhook/mnemora
VITE_N8N_APPROVE_URL=/n8n/webhook/mnemora-approve
VITE_USER_ID=user-1
VITE_AUTO_LOAD=true
```

> **Note:** If you are using `/n8n/webhook-test/mnemora` in the n8n editor, set `VITE_AUTO_LOAD=false` and click **Execute workflow** in n8n before each request.

### 3. Verify Vite Proxy
In `vite.config.js`, ensure the `/n8n` proxy `target` points to your n8n Cloud instance:

```js
proxy: {
  '/n8n': {
    target: 'https://mnemora.app.n8n.cloud',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/n8n/, ''),
  },
}
```

### 4. Activate Backend & Run Frontend
1. Import `backend/MNEMORA Agents.json` into n8n Cloud and toggle the workflow **Active** (if using `/webhook/mnemora`).
2. Start the React dev server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

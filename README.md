# Founder Firewall

> **The AI decision-preparation layer between a growing startup's team and its founder.**
> Don't ask the founder something the company already knows how to answer.

![Founder Firewall architecture](architecture/architecture.svg)

**Competition:** AI Agents for Founders Challenge — HETIC 2026 (Devpost)

**Business task:** Reduce the founder's repeated internal policy/approval interruptions. A factual question is answered directly from cited company knowledge; an exception or consequential action becomes a separate decision request for human review. The AI never approves, promises, or acts on a person's behalf.

The demo is fictional. **Northstar Labs, all employees, questions, policies, approval durations, and revenues are synthetic.** Runtime AI calls are clearly labeled separately from seeded cases and offline fallbacks.

## Stack

- **Frontend:** React 19, TypeScript, Vite, React Router, Recharts, Lucide icons, custom responsive CSS
- **Backend:** Node.js 20+, Express 4, TypeScript, Zod, server-validated synthetic demo actors
- **Database:** PostgreSQL 16, native `pg` driver, SQL migration and repeatable seed
- **AI:** Google Gemini API **free tier only**, default `gemini-3.5-flash-lite`; optional free-tier `gemini-2.5-flash-lite` or `gemini-2.5-flash`
- **Retrieval:** PostgreSQL `tsvector` / `ts_rank_cd` + deterministic lexical re-ranking. No embeddings or paid vector service.
- **Documents:** plain text, Markdown, PDF and DOCX parsing
- **Runtime secrets:** server `.env` only. React never sees the Gemini key.
- **No Python and no MongoDB.** This is React + Express + Node.js + PostgreSQL (MERN-style with PostgreSQL replacing Mongo).

## What works

- **Employee:** ask a factual policy question and receive a direct, cited AI answer without creating an approval ticket; explicitly submit a separate decision request when an action or exception needs authorization.
- **Knowledge answers:** retrieve relevant PostgreSQL document chunks → Gemini free-tier answer using only those sources → server verifies citation IDs → show the answer, source excerpts, and any human-review warning. No evidence means no generated answer.
- **Decision triage:** deterministic safety check → PostgreSQL document search → Gemini free-tier reasoning → citation-ID validation → risk-aware team-lead / founder routing → human approval queue.
- **Team lead:** review assigned, low-risk, source-grounded questions for their department (cannot approve higher-risk cases or their own question).
- **Founder:** handle high-risk, medium-risk or unsupported requests, and override any pending low-risk case; review an original question, grounded policy excerpts, candid uncertainty, evidence references, an alternative view, and a hard question for the human. Challenge Gemini with new context, edit/approve/reject/escalate/request more information.
- **Decision safeguards:** immutable run revisions; server-side review confirmation; rationale required for high-risk and unsupported decisions; stale run IDs blocked; database-validated demo actor and synthetic-organization checks; internal-only approval (no automatic email, Slack, payment, or contract actions).
- **Knowledge:** add text, upload PDFs/DOCX/Markdown/TXT, search and view indexed source excerpts, delete knowledge with audit.
- **FounderFreeDay:** department dependency map, bottleneck counts and manual delegation rules. Approved rules are **advisory**; they can influence a suggested owner but never bypass approval.
- **Team:** fixed synthetic founder, employee, and team-lead actors; public administration is disabled.
- **Analytics:** question/status breakdown, actual Gemini call token counts, offline/seed indicators, review time capture, transparent adjustable baseline estimates, CSV export.
- **Audit:** actor, timestamps, proposed runs, human approval/challenges, document changes, and routing rules.
- **Accessibility:** responsive UI, labeled form controls, keyboard-focusable actions, reduced-motion support.

## Get started (local, free)

**Prerequisites:** Node.js 20+ and npm, plus a PostgreSQL database. Neon is supported; installing PostgreSQL locally is not required. A free-tier Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey) is required for direct AI answers and recommended for decision analysis. Do not enable paid billing on the runtime key used for the challenge.

```bash
# 1. Unzip and enter the project
cd founder-firewall

# 2. Install both app workspaces
npm install

# 3. Create a Neon database/branch dedicated to this demo.
#    Copy its pooled connection URL into DATABASE_URL in .env.
#    DIRECT_DATABASE_URL is optional for schema initialization.

# 4. Create your private environment file
cp .env.example .env
# For Neon, replace DATABASE_URL with your pooled connection string.
# Keep database and Gemini credentials private; never commit .env.
# Set DEMO_MODE=true for the intentionally public synthetic workspaces.
# For real AI runs, set GEMINI_API_KEY in .env (free-tier account only).
# Direct knowledge answers require this key; local decision requests without it use a labeled non-AI fallback.

# 5. Create tables and synthetic team/docs/cases in the selected database
#    Only do this on a database/branch dedicated to this app's test data.
npm run db:init
npm run db:seed

# 6. Start React and Express together
npm run dev
```

Open **http://localhost:5173**. Express API is at **http://localhost:4000/api/health**.

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

### Judge test path (no-cost)

Judges can run the app locally with Node.js and npm and use a hosted PostgreSQL database such as Neon; **installing a PostgreSQL server is not required**. Create a separate Neon project/branch for the synthetic test data, copy its pooled connection string into `DATABASE_URL` in `.env`, set `DEMO_MODE=true`, then run `npm run db:init`, `npm run db:seed`, and `npm run dev`.

Do not publish or share the project owner's Neon connection string, and do not point the seed commands at a production or shared database. Each tester should use an isolated database/branch they control. Neon free-plan availability and limits are subject to the provider's current terms.

Use the in-app workspace selector to switch between the synthetic founder, employee, and team-lead personas. In **Ask Firewall**, choose **Get an answer** for a factual question grounded in indexed company documents; this does not create a review ticket. Choose **Request a decision** for an action, exception, or approval that needs a human. The Gemini key enables real model calls on its free tier. **Without that key, direct AI answers are unavailable;** seeded cases and any local deterministic fallbacks are not AI runs. Do not use real employee, customer, or confidential company data with the demo.

Anyone can switch demo roles. The actor selector is not authentication and provides no security boundary. Keep database URLs and model keys in `.env` or Render environment settings only; never commit them.

### Demo workspaces (synthetic only)

Open the app directly—there is no login screen. Use the top navigation to switch among **Founder**, **Employee**, and **Team Lead**, or select a specific synthetic actor. The default employee is Maya Chen and the default People Lead is Nina Shah. Anyone can change roles; these personas are for demonstrating workflows, not for protecting data.

### Demonstrate a full run

1. Select **Employee**; visit **Ask Firewall** in **Request a decision** mode, choose the refund example, and submit. It will stay under review.
2. Select **Founder**; visit **Approval inbox**, open the newest request.
3. Read the retrieved policy passage under **Evidence Trail**, examine **What might be wrong?** and check the human review confirmation.
4. To show the critical-thinking checkpoint, type a founder objection into **Challenge the AI's reasoning**. With a free Gemini key, this makes another real model call; without a key it produces a **labeled deterministic fallback**.
5. Edit the draft if necessary, add a rationale for high-risk/unsupported decisions, approve.
6. Select **Employee** again; view only the approved final response. No external message was sent.
7. In the founder view, open **Impact & insights** and **Delegation rules** to discuss estimated time savings and the 48-hour dependency map.

### Show direct answers and founder interruption reduction (second workflow)

1. Select **Employee** (Maya), leave **Get an answer** selected, and ask a routine **remote work / handbook** question. Gemini answers from the indexed policy and shows its source; no approval ticket is created.
2. Ask whether a specific discount or refund can be offered. The answer remains informational and displays a human-review warning. Switch to **Request a decision** when authorization is needed.
3. Submit the decision request; a low-risk, source-grounded case may route to **Nina, People Lead** (`peoplelead@northstar.demo`). Higher-risk and unsupported requests stay with the founder.
4. Select **Team Lead** (Nina), open **Team review queue**, verify the exact handbook citation, and approve or edit the requested decision.
5. Switch back to **Employee** to see the final human-reviewed reply. The earlier factual Q&A remains outside the approval queue.

Factual knowledge answers are not approvals. Any consequential action or exception still requires a human decision.

### Development commands

| Command | Result |
| --- | --- |
| `npm run dev` | API + web development servers |
| `npm run db:init` | Create PostgreSQL tables and indexes |
| `npm run db:seed` | Seed synthetic Northstar Labs once; idempotent |
| `npm run build` | Typecheck/compile API and Vite web bundle |
| `npm run test` | Run Node built-in logic tests |
| `npm run test:logic` | Same tests without external dependencies |
| `node scripts/verify-static.cjs` | Parse all TypeScript/TSX/CSS/JSON files |
| `npm run check` | Unit tests + both production builds |
| `npm run smoke` | End-to-end API + PostgreSQL role/approval workflow (after starting app) |

### Environment variables

See [`.env.example`](.env.example). `DATABASE_URL`, optional `DIRECT_DATABASE_URL`, `GEMINI_API_KEY`, and `DEMO_MODE` belong on the backend only. `GEMINI_API_KEY` is required in production for AI-backed answers. For a separate production frontend, set `VITE_API_URL` in the static site's **build-time** environment. Never put secrets in `VITE_` variables.

### Deploy and test at no cost

### Render deployment (separate frontend and backend)

The repository's [`render.yaml`](render.yaml) describes two services. The same settings can be entered manually in Render:

**Backend Web Service**

- Root directory: repository root
- Build command: `npm ci --include=dev && npm run build -w apps/api`
- Start command: `npm run db:init && npm run db:seed && npm run start -w apps/api`
- Health check: `/health` (does not require PostgreSQL)
- Environment: `NODE_ENV=production`, `DEMO_MODE=true`, `DATABASE_URL` (Neon pooled URL), `CLIENT_ORIGIN` (exact frontend origin), `GEMINI_API_KEY` (Google AI Studio free-tier key), `GEMINI_MODEL=gemini-3.5-flash-lite`; `DIRECT_DATABASE_URL` is optional.

**Frontend Static Site**

- Root directory: repository root
- Build command: `npm ci --include=dev && npm run build -w apps/web`
- Publish directory: `apps/web/dist`
- Environment: `VITE_API_URL=https://<your-backend>.onrender.com`
- Rewrite `/*` to `/index.html` for React Router routes.

After creating both services, set the backend's `CLIENT_ORIGIN` to the exact static-site URL and redeploy both. The backend initializes the schema and runs an idempotent seed on startup; it does not truncate or reset existing rows. Use a Neon database/branch dedicated to synthetic demo data. Check provider pricing, inactivity, and free-tier terms before sharing a public URL. HTTPS is required.

This is deliberately an unauthenticated public demo: anyone can select Founder, Employee, or Team Lead. Role selection is not access control. Use synthetic data only, and never connect real company documents or accounts.

## How decision quality is protected

1. The **Risk Guard** is deterministic. Model output cannot reduce the risk rating for refunds, legal/security/financial actions, etc.
2. The **Retriever** searches only approved organizational knowledge chunks. Source IDs in AI output must refer to the retrieved evidence.
3. The **Evidence Guard** drops invented IDs and caps confidence for source-less answers; high-risk requests are forced to escalation recommendations.
4. The **Skeptic Prompt** requires a concrete counterargument and a question that could change the answer.
5. The **Approval Gate** blocks unauthorized release; every reviewer decision logs its action, reason, and review seconds. High-risk decisions require substantial rationale.
6. **No external side effects**: approvals release an answer **only inside this local app**. The prototype does not silently send emails or issue refunds.

This does **not** guarantee semantic truth. A retrieved excerpt may be irrelevant or stale, confidence is heuristic rather than calibrated, and prompt injection is not completely solved. Human verification remains essential.

## Repository structure

```text
founder-firewall/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── server.ts       # Express API; demo actors, docs, decisions, analytics
│   │   │   ├── agent.ts        # Decision-analysis Gemini prompt and local fallback
│   │   │   ├── knowledge-answer.ts # Source-grounded direct answers and citation verification
│   │   │   ├── retrieval.ts    # PostgreSQL RAG and indexed documents
│   │   │   ├── schema.sql      # PostgreSQL schema
│   │   │   ├── seed.ts         # Synthetic company and example workflows
│   │   │   ├── policy.js       # Deterministic risk/approval guardrails
│   │   │   ├── chunks.js       # Document chunking and lexical re-rank
│   │   │   └── __tests__/      # Node native unit tests
│   │   └── package.json
│   └── web/
│       ├── src/pages/        # Founder/employee pages
│       ├── src/components/   # Shared React components
│       ├── src/styles.css    # Responsive design system
│       └── package.json
├── architecture/             # SVG and editable Mermaid diagram
├── docs/                     # Devpost-ready submission documentation
├── scripts/                  # Static validator
├── docker-compose.yml        # Free local PostgreSQL
└── .env.example              # Placeholders only
```

## Testability and honesty

**What this package does and does not prove:** the pure policy/retrieval unit suite and static syntax checks run without external services. Full HTTP/database/browser integration and real Gemini requests require npm dependencies, running PostgreSQL and a user-provided free API key. Do not claim those remote services were tested until you perform the documented smoke tests. See [Testing](docs/TESTING.md).

## Hackathon submission assets

- [Architecture](docs/ARCHITECTURE.md) and [SVG](architecture/architecture.svg)
- [AI Disclosure Statement](docs/AI_DISCLOSURE.md)
- [Time-Saved Report](docs/TIME_SAVED_REPORT.md)
- [Human Judgment by Design](docs/HUMAN_JUDGMENT.md)
- [Responsible AI](docs/RESPONSIBLE_AI.md)
- [Devpost page draft](docs/DEVPOST_SUBMISSION.md)
- [Three-minute demo script](docs/DEMO_SCRIPT.md)
- [Pre-submission checklist](docs/SUBMISSION_CHECKLIST.md)
- [Test matrix and honest verification status](docs/TESTING.md)
- [Execution status and exact test commands](docs/VERIFICATION_STATUS.md)

### Submission checklist

- **Project page:** This README and [the Devpost project-page draft](docs/DEVPOST_SUBMISSION.md) are in English.
- **Free judge access:** Provide the verified public frontend URL and backend `/health` URL, or follow the local Neon test path above. Confirm both endpoints before submitting.
- **Public source repository:** Publish this repository and verify the link in a logged-out browser before submitting.
- **Demo video:** Upload a video of no more than three minutes to YouTube or Vimeo and add its public URL to the Devpost submission. A local recording is not a substitute for the required hosted link.
- **Architecture:** Included as [an SVG diagram](architecture/architecture.svg) with [editable Mermaid source](architecture/architecture.mmd).
- **AI disclosure, time saved, human judgment, and responsible AI:** See the linked documents above. Time savings are estimates unless results from the documented participant study are added; seeded examples must not be presented as measured results.

## Eligibility and deadline

The event requires **teams of 2–4 currently enrolled higher-education students**, aged 18+ (or age of majority), with proof of enrollment available for winners. It says the submission period began **November 16, 2026**. The site inconsistently states **December 18, 2026 at 5:00 PM and 11:00 PM CET**; plan to submit by **5:00 PM CET** unless the organizer confirms later. Open worldwide subject to rules. The prize is awarded at the judges' discretion; no prototype guarantees a win.

**Official:** https://ai-agents-founders-hetic-26.devpost.com/ and https://ai-agents-founders-hetic-26.devpost.com/rules

## AI-assisted development declaration

This prototype was developed with assistance from OpenAI's ChatGPT for architecture, code, tests, documentation, and UI drafting. The **application runtime does not use an OpenAI model**. The only runtime LLM is free-tier Google Gemini. List any other tools or models used by your team in the final Devpost disclosure.

MIT licensed; see `LICENSE`.

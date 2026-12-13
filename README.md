# Founder Firewall

> **The AI decision-preparation layer between a growing startup's team and its founder.**
> Don't ask the founder something the company already knows how to answer.

![Founder Firewall architecture](architecture/architecture.svg)

**Competition:** AI Agents for Founders Challenge — HETIC 2026 (Devpost)

## Live demo for judges

- **[Open the hosted demo](https://founder-firewall-2.onrender.com/)** — start at the landing page and select **Explore the live demo**. No account or login is required.
- [Backend health](https://founder-firewall-1.onrender.com/api/health) — confirms API and database availability; it does not test a live Gemini answer.

The demo is public and uses synthetic people, policies, and requests only. Use the in-app role selector to explore Employee, Team Lead, and Founder experiences. Gemini answers depend on the backend key and provider quota; never submit secrets or real personal/company data.

**Business task:** Reduce the founder's repeated internal policy/approval interruptions. A factual question is answered directly from cited company knowledge; an exception or consequential action becomes a separate decision request for human review. The AI never approves, promises, or acts on a person's behalf.

The demo is fictional. **Northstar Labs, all employees, questions, policies, approval durations, and revenues are synthetic.** Runtime AI calls are clearly labeled separately from seeded cases and offline fallbacks.

## Stack

- **Frontend:** React 19, TypeScript, Vite, React Router, Recharts, Lucide icons, custom responsive CSS
- **Backend:** Node.js 20+, Express 4, TypeScript, Zod, server-validated synthetic demo actors
- **Database:** PostgreSQL 16, native `pg` driver, SQL migration and repeatable seed
- **AI:** Google Gemini API **free tier only**, free-tier `gemini-2.5-flash-lite` or `gemini-2.5-flash`
- **Retrieval:** PostgreSQL `tsvector` / `ts_rank_cd` + deterministic lexical re-ranking. No embeddings or paid vector service.
- **Documents:** plain text, Markdown, PDF and DOCX parsing
- **Hosting:** Render static frontend and Node API, with Neon PostgreSQL as the hosted database
- **Runtime secrets:** server `.env` only. React never sees the Gemini key.
- **No Python and no MongoDB.** This is React + Express + Node.js + PostgreSQL (MERN-style with PostgreSQL replacing Mongo).

## Features by role

| Area | What judges can explore |
| --- | --- |
| **Employee — Ask Firewall** | Get an informational, source-cited answer to a policy question without creating a ticket, or choose **Request a decision** for an action or exception that needs authorization. Consequential answers are clearly marked as not approvals. |
| **Employee — requests** | Submit a decision request, follow its review status, and see the final reply only after a human has made a decision. |
| **Team Lead — review queue** | Review assigned, low-risk, source-grounded requests for the lead's department. Leads cannot approve higher-risk requests or their own requests. |
| **Founder — approval inbox** | Review medium/high-risk or unsupported cases, inspect policy excerpts and uncertainty, challenge the AI draft, and approve, edit, reject, escalate, or request more information. High-risk and unsupported approvals require rationale. |
| **Knowledge base** | Add text or upload PDF, DOCX, Markdown, and TXT documents; search and inspect indexed source excerpts; delete documents with an audit record. |
| **FounderFreeDay / delegation** | View department request patterns and bottlenecks, then configure advisory routing rules. A rule can suggest an owner but never bypass human approval. |
| **Analytics** | Inspect request/status breakdowns, actual Gemini token usage, seeded/offline labels, review-time capture, adjustable baseline estimates, and CSV export. Estimates are labeled as estimates, not measured outcomes. |
| **Team and audit** | Switch among fixed synthetic Founder, Employee, and Team Lead personas; inspect recorded actors, timestamps, review decisions, challenges, document changes, and routing-rule changes. Public administration is disabled. |
| **Safety and accessibility** | Deterministic risk floors, validated citations, server-side reviewer permissions, stale-revision protection, responsive layouts, labeled controls, keyboard-focusable actions, and reduced-motion support. No automatic email, Slack, payment, or contract actions exist. |

## System architecture

The application separates two paths: **knowledge questions are answered directly with retrieved evidence**; **requests for actions or exceptions enter a human-controlled review workflow**.

```mermaid
flowchart TB
    Visitor["Judge / synthetic team member"] --> Browser["React 19 + TypeScript SPA"]
    Browser -->|"REST JSON + selected demo actor"| API["Express API · TypeScript · Zod"]
    API --> Guard["Actor, input, rate-limit, and secret checks"]
    Guard --> DB[("Neon / PostgreSQL")]

    Upload["Founder or lead uploads text / PDF / DOCX"] --> API
    API -->|"Parse, chunk, index"| DB
    DB -->|"Documents + tsvector knowledge chunks"| Search["Organization-scoped PostgreSQL search"]

    Browser -->|"Get an answer or request a decision"| API
    API --> Search
    Search -->|"Top matching evidence chunks"| Context["Question + retrieved excerpts"]
    Context --> Gemini["Google Gemini API"]
    Gemini --> Verify["Citation verification + deterministic risk guards"]
    Verify -->|"Factual Q&A: answer + cited excerpts; no ticket"| Browser
    Verify -->|"Decision request: persist draft and review status"| DB

    DB -->|"Assigned review item"| Human["Authorized Team Lead or Founder"]
    Human -->|"Approve, edit, reject, escalate, or ask for info"| API
    API -->|"Recheck role, assignment, risk, latest revision"| DB
    DB -->|"Final human-reviewed result + audit trail"| Browser
    DB --> Analytics["Founder overview, bottlenecks, and analytics"]
    Analytics --> Browser
```

### Request and data flow

1. **Browser and public demo identity:** the React app serves the landing page and workspace. The role switcher selects a fixed synthetic actor; API calls send that actor ID in `X-Demo-Actor-Id`. This public selector is for demonstration, not authentication.
2. **API validation:** Express validates the actor against the fixed synthetic organization, validates request shapes with Zod, applies input/secret checks and rate limits, and uses the validated organization ID for database queries. Database and Gemini credentials remain on the server.
3. **Knowledge ingestion and retrieval:** authorized demo roles add text or supported files. The API extracts text, splits it into bounded overlapping chunks, stores the document and chunks in PostgreSQL, and indexes chunk text with `tsvector`/GIN. At question time, PostgreSQL full-text ranking and deterministic lexical re-ranking select relevant, organization-scoped excerpts. This is RAG without an embedding model or vector database.
4. **Direct knowledge answer:** if retrieval returns no evidence, the API abstains without calling Gemini. Otherwise, it sends the question and a small set of retrieved excerpts to Gemini with instructions to answer only from those sources. The API checks every returned citation ID against the retrieved IDs; unsupported answers become an abstention. The response includes source excerpts and creates no approval ticket.
5. **Decision request:** when the user explicitly requests a decision, the API retrieves evidence and asks Gemini to prepare a draft, counterargument, uncertainty, and challenge question. Deterministic rules can raise risk but cannot let the model lower it. Citation checks and routing determine whether a case may be assigned to an authorized department lead or must remain with the founder. Failed production model calls are surfaced rather than recorded as successful AI runs.
6. **Human review and persistence:** only after decision analysis succeeds does the API persist the request and its versioned `agent_runs` draft. A human reviewer inspects the evidence and records a decision. The API rechecks role, assignment, current revision, risk, and required rationale in a transaction; it then records the decision and audit event. Only the human-reviewed result is released to the employee.
7. **Analytics:** overview, dependency, and analytics screens query stored requests, reviews, and model usage. Time-saved values use a visible adjustable baseline; they are estimates, not measured productivity outcomes.

### Main components

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Frontend | React, TypeScript, Vite, React Router, Recharts, Lucide, responsive CSS | Landing page, role-specific workspace, knowledge Q&A, inbox, review screens, admin tools, and analytics |
| API | Node.js, Express, TypeScript, Zod | HTTP endpoints, demo-actor validation, rate limits, workflow rules, document ingestion, and Gemini calls |
| Data | PostgreSQL, native `pg` driver, SQL schema/setup/seed scripts | Synthetic users, documents/chunks, requests, agent revisions, decisions, delegation rules, and audit events |
| Retrieval | PostgreSQL `tsvector`, `ts_rank_cd`, lexical scoring | Low-cost, organization-scoped retrieval; no embeddings or vector service |
| AI | Google Gemini Developer API | Source-grounded factual answers and decision-preparation drafts; never an autonomous approver |
| Hosting | Render + Neon | Separate static frontend and Node API, with hosted PostgreSQL. Provider credentials are configured only in backend environment settings. |

The deployment uses a static React frontend, a separate Express API, PostgreSQL, and the Gemini API. See [`render.yaml`](render.yaml) for the service blueprint and [the SVG diagram](architecture/architecture.svg) for a visual summary.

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

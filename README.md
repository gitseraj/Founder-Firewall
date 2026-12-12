# Founder Firewall

> **The AI decision-preparation layer between a growing startup's team and its founder.**
> Don't ask the founder something the company already knows how to answer.

![Founder Firewall architecture](architecture/architecture.svg)

**Competition:** AI Agents for Founders Challenge — HETIC 2026 (Devpost)

**Business task:** Reduce the founder's repeated internal policy/approval interruptions. An employee asks a question; the system retrieves company knowledge, prepares a sourced response and a counterargument, suggests the responsible owner, and **always pauses for human approval**. Low-risk, source-grounded questions go to the relevant team lead; sensitive, uncertain or unsupported cases stay with the founder.

The demo is fictional. **Northstar Labs, all employees, questions, policies, approval durations, and revenues are synthetic.** Runtime AI calls are clearly labeled separately from seeded cases and offline fallbacks.

## Stack

- **Frontend:** React 19, TypeScript, Vite, React Router, Recharts, Lucide icons, custom responsive CSS
- **Backend:** Node.js 20+, Express 4, TypeScript, Zod, JWT demo role checks
- **Database:** PostgreSQL 16, native `pg` driver, SQL migration and repeatable seed
- **AI:** Google Gemini API **free tier only**, default `gemini-2.5-flash-lite`; optional free-tier `gemini-2.5-flash`
- **Retrieval:** PostgreSQL `tsvector` / `ts_rank_cd` + deterministic lexical re-ranking. No embeddings or paid vector service.
- **Documents:** plain text, Markdown, PDF and DOCX parsing
- **Runtime secrets:** server `.env` only. React never sees the Gemini key.
- **No Python and no MongoDB.** This is React + Express + Node.js + PostgreSQL (MERN-style with PostgreSQL replacing Mongo).

## What works

- **Employee:** sign in, submit a detailed question, track its status, view *only* the authorized human-approved final response.
- **Triage:** deterministic safety check → PostgreSQL document search → optional real Gemini free-tier reasoning → citation-ID validation → risk-aware team-lead / founder routing → mandatory human approval queue.
- **Team lead:** review assigned, low-risk, source-grounded questions for their department (cannot approve higher-risk cases or their own question).
- **Founder:** handle high-risk, medium-risk or unsupported requests, and override any pending low-risk case; review an original question, grounded policy excerpts, candid uncertainty, evidence references, an alternative view, and a hard question for the human. Challenge Gemini with new context, edit/approve/reject/escalate/request more information.
- **Decision safeguards:** immutable run revisions; server-side review confirmation; rationale required for high-risk and unsupported decisions; stale run IDs blocked; role and organization checks; internal-only approval (no automatic email, Slack, payment, or contract actions).
- **Knowledge:** add text, upload PDFs/DOCX/Markdown/TXT, search and view indexed source excerpts, delete knowledge with audit.
- **FounderFreeDay:** department dependency map, bottleneck counts and manual delegation rules. Approved rules are **advisory**; they can influence a suggested owner but never bypass approval.
- **Team:** founder adds synthetic role-based demo users.
- **Analytics:** question/status breakdown, actual Gemini call token counts, offline/seed indicators, review time capture, transparent adjustable baseline estimates, CSV export.
- **Audit:** actor, timestamps, proposed runs, human approval/challenges, document changes, and routing rules.
- **Accessibility:** responsive UI, labeled form controls, keyboard-focusable actions, reduced-motion support.

## Get started (local, free)

**Prerequisites:** Node.js 20+ and npm. A PostgreSQL database is required, but you do **not** need to install PostgreSQL if you use a hosted provider such as Neon. Optionally, use Docker Desktop for the local PostgreSQL fallback and a **free-tier** Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey). Do not enable paid billing on the runtime key used for the challenge.

```bash
# 1. Unzip and enter the project
cd founder-firewall

# 2. Install both app workspaces
npm install

# 3. Choose a database:
#    Neon: use a separate project/branch for this test and copy its pooled
#    connection string (the hostname contains "-pooler").
#    Or use local PostgreSQL with Docker:
# docker compose up -d db

# 4. Create your private environment file
cp .env.example .env
# For Neon, replace DATABASE_URL with your pooled connection string.
# Keep this URL and JWT_SECRET private; never commit .env.
# For real AI runs, set GEMINI_API_KEY in .env (free-tier account only).
# If omitted, the project explicitly shows OFFLINE DEMO, not real AI.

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

Judges can run the app locally with Node.js and npm and use a hosted PostgreSQL database such as Neon; **installing a PostgreSQL server is not required**. Create a separate Neon project/branch for the test data, copy its pooled connection string into `DATABASE_URL` in `.env`, then run `npm run db:init`, `npm run db:seed`, and `npm run dev`. Docker Compose remains an optional local-database fallback.

Do not publish or share the project owner's Neon connection string, and do not point the seed commands at a production or shared database. Each tester should use an isolated database/branch they control. Neon free-plan availability and limits are subject to the provider's current terms.

Use the founder or employee demo accounts below to follow the employee question → evidence-backed review → human approval workflow. The optional Gemini API key enables real model calls on its free tier. **Without that key, seeded cases and deterministic fallbacks are not AI runs**; the interface labels them accordingly. Do not use real employee, customer, or confidential company data with the demo.

The local app plus a tester-provided Neon free-plan database is the no-cost judge test path; this repository does not claim that a public deployment is currently available. Keep database URLs, JWT secrets, and model keys in `.env` only; never commit them.

### Demo accounts (synthetic only)

| Role | Email | Password |
| --- | --- | --- |
| Founder | `founder@northstar.demo` | `Demo123!` |
| Employee (Customer Success) | `arjun@northstar.demo` | `Demo123!` |
| Employee (Sales) | `zoya@northstar.demo` | `Demo123!` |
| Employee (People) | `maya@northstar.demo` | `Demo123!` |
| Team lead (Operations) | `ops@northstar.demo` | `Demo123!` |
| Team lead (People) | `peoplelead@northstar.demo` | `Demo123!` |
| Team lead (Sales) | `saleslead@northstar.demo` | `Demo123!` |
| Team lead (Customer Success) | `cslead@northstar.demo` | `Demo123!` |

All passwords above belong to a fictional local demo. **Do not deploy these credentials with real company data.**

### Demonstrate a full run

1. Sign in as **Arjun (employee)**; visit **Ask Firewall**, select the refund example and submit. It will stay under review.
2. Sign out; sign in as **Avery (founder)**; visit **Approval inbox**, open the newest request.
3. Read the retrieved policy passage under **Evidence Trail**, examine **What might be wrong?** and check the human review confirmation.
4. To show the critical-thinking checkpoint, type a founder objection into **Challenge the AI's reasoning**. With a free Gemini key, this makes another real model call; without a key it produces a **labeled deterministic fallback**.
5. Edit the draft if necessary, add a rationale for high-risk/unsupported decisions, approve.
6. Sign in again as **Arjun**; view only the approved final response. No external message was sent.
7. In the founder view, open **Impact & insights** and **Delegation rules** to discuss estimated time savings and the 48-hour dependency map.

### Show the founder interruption reduction (second workflow)

1. Sign in as **Maya** (`maya@northstar.demo`) and ask a routine **remote work / handbook** question.
2. With a low-risk, source-grounded analysis, the case is assigned to **Nina, People Lead** (`peoplelead@northstar.demo`). Higher-risk and unsupported requests always route to the founder. The Gemini model may conservatively raise risk, which correctly returns the request to the founder.
3. Sign in as **Nina**, open **Team review queue**, verify the exact handbook citation, and approve or edit the internal reply.
4. Reopen the case as **Maya** to see only the approved answer. In the founder overview, this routine lead-owned case will not count against the **founder's pending decision queue**.
5. Sign in as the **founder** and compare this low-risk case against a **22% discount or customer data exposure request**, which cannot be delegated under the safety guard.

Both workflows intentionally require a human checkpoint; there is never an unreviewed employee-facing response.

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

See [`.env.example`](.env.example). Everything in the root `.env` is backend-only. `GEMINI_API_KEY` is optional for initial offline exploration but **required to demonstrate a real AI model call to judges**. The frontend assumes API URL `http://localhost:4000`; set `VITE_API_URL` at **web build time** only if you deploy the API elsewhere. Do not prefix secrets with `VITE_`.

### Deploy and test at no cost

For local judging, use a separate Neon free-plan database (no PostgreSQL server installation) or the optional Docker PostgreSQL fallback, plus a free-tier Gemini API key for real AI runs. For a public deployment: host the Vite build on a static host and the Express service on a free-compatible Node service, and provision **free PostgreSQL** (for example, Neon, subject to its current plan limits). Free service availability varies; verify terms and inactivity before announcing the judging URL. Set `CLIENT_ORIGIN` to the actual frontend origin and a strong `JWT_SECRET` in production. The demo auth is **not suitable for real organizations**. HTTPS is essential for production traffic.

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
│   │   │   ├── server.ts       # Express API; auth, docs, decisions, analytics
│   │   │   ├── agent.ts        # Gemini free-tier prompt, JSON validation, fallback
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
- **Free judge access:** Follow the no-cost local test path above. A public deployment is not claimed.
- **Public source repository:** Publish this repository and verify the link in a logged-out browser before submitting.
- **Demo video:** Upload a video of no more than three minutes to YouTube or Vimeo and add its public URL to the Devpost submission. A local recording is not a substitute for the required hosted link.
- **Architecture:** Included as [an SVG diagram](architecture/architecture.svg) with [editable Mermaid source](architecture/architecture.mmd).
- **AI disclosure, time saved, human judgment, and responsible AI:** See the linked documents above. Time savings are estimates unless results from the documented participant study are added; seeded examples must not be presented as measured results.

## Eligibility and deadline

The event requires **teams of 2–4 currently enrolled higher-education students**, aged 18+ (or age of majority), with proof of enrollment available for winners. It says the submission period began **November 16, 2026**. The site inconsistently states **December 18, 2026 at 5:00 PM and 11:00 PM CET**; plan to submit by **5:00 PM CET** unless the organizer confirms later. Open worldwide subject to rules. The prize is awarded at the judges' discretion; no prototype guarantees a win.

**Official:** https://ai-agents-founders-hetic-26.devpost.com/ and https://ai-agents-founders-hetic-26.devpost.com/rules

## AI-assisted development declaration

This prototype was developed with assistance from OpenAI's ChatGPT for architecture, code, tests, documentation, and UI drafting. The **application runtime does not use an OpenAI model**. The only optional runtime LLM is free-tier Google Gemini. List any other tools or models used by your team in the final Devpost disclosure.

MIT licensed; see `LICENSE`.

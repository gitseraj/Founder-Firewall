# Verification status at the time this ZIP was created

## Successfully executed in the authoring environment

- `npm run test:logic`: 29/29 unit tests passed using Node's built-in test runner.
- `node scripts/verify-static.cjs`: parsed 39 TypeScript/TSX, JavaScript, JSON and CSS source/config files with zero syntax failures.
- `architecture/architecture.svg` converted to PNG with Sharp and visually inspected.
- ZIP is tested for file integrity before delivery.

## NOT verified in the authoring environment

- Full `npm install` and `npm run build` (the authoring container cannot resolve the public npm registry).
- PostgreSQL schema creation and live integration tests (no running PostgreSQL or Docker service in the authoring container).
- Gemini API integration (no Gemini API key was supplied; user will configure a free-tier key).
- End-to-end browser interactions, production hosting, and public judge access.

The included `npm run smoke` script exercises HTTP endpoints after dependencies, PostgreSQL and Express are running. It includes a synthetic team-lead approval path, founder-only high-risk approval, source search, draft privacy, tampering checks, and audit/analytics availability. This script is shipped, **not falsely reported as passed**.

## Pre-submission verification (Windows PowerShell)

```powershell
npm install
docker compose up -d db
Copy-Item .env.example .env
# Edit .env with your free-tier GEMINI_API_KEY and your chosen JWT_SECRET.
npm run db:init
npm run db:seed
npm run test
npm run build
npm run dev
# In another terminal:
npm run smoke
```

Open http://localhost:5173, sign in as a founder, lead and employee, and perform a new live Gemini request. Confirm mode is `gemini_free`, model/token logs are present, and follow the screen recording plan in `docs/DEMO_SCRIPT.md`. Do not use real company/customer information with the free-tier model.

Do not submit the Devpost page as final until there is a working public/testable deployment or judge-accessible setup, a public source repository, 3-minute (maximum) demo video, a genuine timed comparison for the Time-Saved Report, and a verified eligible team.

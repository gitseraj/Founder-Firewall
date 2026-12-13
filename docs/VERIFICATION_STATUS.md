# Verification status

## Checks run for the public-demo deployment changes

- `npm test`: passed 29 existing logic tests plus 2 HTTP tests for database-independent `/health` and the required server-validated demo actor header.
- `npm run build`: passed API TypeScript compilation and the Vite production build. Vite emitted a non-blocking large-chunk advisory.

## Not run

- Neon connectivity, schema initialization, and repeat-seed checks against a live database. These require the owner's Neon credentials and will alter schema by applying the intended nullable legacy-password-hash migration.
- End-to-end `npm run smoke` against a seeded Neon database.
- Live Gemini calls and the actual Render deployment. These require the owner's provider credentials and Render dashboard configuration.

Do not report these external integration checks as passed until run in the configured environment. Runtime demo mode is explicitly synthetic and the actor selector is not authentication.

## Manual verification

1. Configure `DATABASE_URL`, optional `DIRECT_DATABASE_URL`, `CLIENT_ORIGIN`, `DEMO_MODE=true`, and `GEMINI_API_KEY` on the API. Production startup requires the key for AI-backed answers.
2. Run `npm run db:init`, then `npm run db:seed`; the seed exits without duplicating an existing Northstar Labs organization.
3. Start the API and frontend. Verify `/health`, `/api/health`, and `/api/demo/actors`.
4. Open the landing page, enter the workspace, switch Employee → Team Lead → Founder, get a sourced answer to a factual question, and confirm it creates no approval request.
5. Submit an action/exception in **Request a decision**, review the evidence as an authorized human, and verify only the approved final decision reply is shown. Remember that anyone can change roles; never use real data.
6. For Render, deploy the API and static frontend separately, set the exact frontend origin in backend `CLIENT_ORIGIN`, and configure frontend `VITE_API_URL` to the backend URL.
7. Test a factual question in **Get an answer** mode: it should return a Gemini answer with verified database citations and create no approval request. Test an action in **Request a decision** mode to verify the human-review workflow remains separate.

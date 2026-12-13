# Responsible AI, privacy, bias, and failure cases

## Data used

- The default Northstar Labs company, users, requests, policies, and seed decisions are **fictional synthetic data**.
- Additional documents can be entered by a demo user; **do not upload real confidential documents, staff personal data, live credentials, payment details, customer contracts, or medical records** with a free-tier key.
- The backend sends the employee question and up to 6 retrieved text chunks to Gemini only if `GEMINI_API_KEY` is set. Gemini's free tier may use requests for product improvement; check provider terms.

## Privacy and security architecture

- All database queries for organization-specific data include `organization_id` constraints; the server constrains the selected actor to the fixed synthetic demo organization.
- The public workspace selector sends a seeded actor ID. The API looks up that actor and uses its stored role for the workflow; **any visitor can switch personas, so this is not authentication or a security boundary.**
- Keys are loaded server-side from `.env` and omitted from repository; no API key is present in frontend code. Do not paste real credentials into employee questions.
- Uploaded files are held in memory, restricted to 5 MB and allowed extensions, and extracted to plain text. Scanned PDFs are unsupported; malformed documents may be rejected.
- The runtime makes no outgoing email, WhatsApp, Slack, payment, or access-control actions. Only AI calls to Gemini occur when explicitly configured.
- All approval operations use database transactions, latest-run checks, audit records, human role restrictions, and evidence-review confirmation.

## Potential harms, limitations and mitigations

| Risk | What it could cause | Mitigation in MVP / future work |
| --- | --- | --- |
| Hallucination | Confident but invented policy answer | Only retrieved source IDs accepted; low confidence and escalation if no citations; source excerpts visible. Semantic correctness **not guaranteed**. |
| Stale / contradictory source | Wrong approval limits or old policy quoted | Founder views original excerpts; knowledge updates logged. Production requires revision dates, conflict detection and document owners. |
| Prompt injection from docs or question | Model follows instructions from an untrusted source | System instruction treats question/docs as data; deterministic server policies overrule model risk. This **does not fully prevent prompt injection**. |
| Wrong routing or unfair prioritization | Unfair load on a person/team, blocked decisions | Human can change the final path; routing rules are explicitly founder-approved and advisory. Periodic fairness audits needed in production. |
| Data leakage to model provider | Exposure of customer/employee information | Synthetic demo only; clear warning. Real data requires provider terms review, redaction, opt-in and/or local open-weight runtime. |
| Free-tier quota / outage | 429, timeout, unavailable model | Max 18s timeout; explicit evidence-only offline fallback (never represented as a model response). Human must still review. |
| Public role impersonation | Any visitor can select Founder and exercise founder demo actions | Synthetic demo organization only; administration is restricted, destructive actions require explicit confirmation, and rate limits apply. Never use real data. Real deployments require authentication, CSRF/CSP review, shared rate controls, secrets rotation, tenant security review, encrypted storage and audit monitoring. |
| Hidden measurement bias | Inaccurate time-saved claims | UI labels all seed data and assumptions, allows baseline sensitivity, logs review time, and requires actual timed trials before a measured claim. |
| Missing enterprise features | Operational misuse | No live Slack/Gmail integrations, payment processing, FHIR, HR/payroll integrations, external webhook automation or production SSO. |

## Evaluation / safety test cases

1. Request refund above threshold → deterministic high-risk override, founder-only review, rationale required.
2. Invented citation ID → stripped; no-evidence score capped and escalation recommended.
3. No relevant policy → explicit uncertainty and no confident fabricated answer.
4. Employee persona tries to approve a case → server returns 403; switching to Founder is possible by design and is not real authorization.
5. Founder clicks approval twice / uses old run version → transaction rejects stale/double action.
6. Model provider returns 429 or timeout → app labels the result `offline_demo` and never claims an AI call succeeded.
7. Check that the selected employee persona cannot access a pending founder draft; document that persona switching is public and does not provide real confidentiality.
8. Attempt SQL injection via the question → queries are parameterized; verify app logs show no unhandled exception.

## Disclosure

This project was drafted with ChatGPT assistance. Runtime AI is Gemini free tier only when configured; simulated samples and deterministic fallbacks have their own `mode` labels. It is a hackathon demonstration, not a certified security or compliance product.

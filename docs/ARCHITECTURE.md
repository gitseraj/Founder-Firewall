# Architecture — Founder Firewall

See the [SVG architecture diagram](../architecture/architecture.svg) or the editable [Mermaid source](../architecture/architecture.mmd).

## Business workflow

1. A visitor selects a synthetic employee persona in the public workspace switcher and submits an operational question.
2. Express validates the selected actor ID against the seeded Northstar Labs organization, validates the title/question, stores the request in PostgreSQL and adds an audit event.
3. A pure JavaScript risk guard categorizes sensitive actions (payments, contracts, customer data, etc.). This floor cannot be lowered by an AI answer.
4. PostgreSQL full-text search retrieves policy chunks from the same `organization_id`. JavaScript lexical scoring filters/re-ranks the candidates.
5. If the server has a **free-tier Gemini key**, one Gemini request proposes a draft, policy citations, uncertainty and counterargument. If not, an **explicitly labeled deterministic fallback** provides only a source excerpt and a cautious escalation recommendation.
6. Source IDs are checked against the exact retrieved chunk IDs. Model-generated citation IDs not in the set are removed. Unsupported answers have confidence capped at 20 and require escalation.
7. Approved routing rules may influence the **suggested** owner but never grant autonomy. Separately, a deterministic permission guard can assign **low-risk, source-grounded** cases to a real lead in the matching department; all other cases remain with the founder.
8. A new `agent_runs` revision is committed, and request status becomes `review`.
9. The assigned team lead or founder opens the approval inbox, inspects evidence and challenges, edits or records a final human decision. The server enforces reviewer role, assignment, low-risk source grounding, and no self-review for leads. High-risk/unsupported approvals can only be made by the founder with written rationale.
10. The employee portal only returns the final **human-approved** reply. No external email, Slack message, payout or access change is executed.

## Trust boundaries

- **React browser:** role-specific UI; sends the selected synthetic actor ID in `X-Demo-Actor-Id`. Never has Gemini or Neon secrets. This actor selector is public and is not authentication.
- **Express API:** looks up the actor by ID inside the fixed synthetic organization, validates input with Zod, enforces workflow rules and stores the selected actor on review/audit records. Public role selection does not protect data.
- **PostgreSQL:** central source of truth for users, documents, chunks, requests, revisions, human decisions, routing rules and audit events. Analytics explicitly counts reviewed lead-owned requests as founder interruptions avoided.
- **Gemini API:** receives question and a maximum of six retrieved knowledge excerpts only when configured. Free-tier provider may use inputs for product improvement; use synthetic data.
- **Human:** the final authority for any release or critical business decision. The browser's UI checkbox is also enforced by the server.

## Relational model

```text
organizations
├── users (organization_id)
├── documents
│   └── knowledge_chunks (document_id, organization_id; tsvector GIN index)
├── requests (requester_id, assigned_reviewer_id, organization_id)
│   ├── agent_runs (request_id, revision, mode, citations JSONB, steps JSONB)
│   └── decisions (run_id, reviewer_id, action, rationale, review_seconds)
├── delegation_rules (approved_by)
└── audit_events (request_id, actor_id, detail JSONB)
```

## Deterministic reliability guarantees

- Key clauses in `policy.js` cannot be overwritten by prompt text or LLM output.
- Exact citation IDs are verified against retrieved `knowledge_chunks`.
- Assigned reviewers are server-verified for each decision: a lead must match `assigned_reviewer_id`, cannot self-approve, and may only approve low-risk grounded cases.
- `approve` / `edit` decisions are transactionally guarded with `SELECT ... FOR UPDATE` and check the latest `runId` and `status=review`.
- `organization_id` in every tenant operation is taken from the server-validated demo actor record, constrained to the fixed synthetic organization.
- Employee details APIs return **no pending agent drafts or sensitive founder rationale**.
- Gemini failures use a clearly labeled no-model fallback, not fabricated success.
- No third-party external side-effect API routes exist.

## Why not LangGraph or paid embeddings?

The backend uses a visible, auditable multi-step workflow instead of a bulky agent framework: classify → retrieve → compose → verify → route → await human. This keeps Node.js as the only backend runtime, reduces cost and makes the system easier to reproduce within a five-day hackathon. Open-source PostgreSQL full-text retrieval avoids paid embedding services entirely.

## Architecture decisions and limitations

- The public actor selector lets anyone impersonate any seeded role; use only the fixed synthetic demo organization and never real data.
- Multi-tenant filtering exists but has not undergone an independent penetration test.
- Keyword-based retrieval can miss synonyms and is weaker than a high-quality dense index. Transparent failure is preferable to expensive or hidden services.
- No fully automated outbound actions exist by design.
- This public demo is not appropriate for real organizations. Real deployments require authenticated identity, robust tenant isolation, rate limiting with shared durable storage, observability, DLP, retention rules, robust schema migrations and a security review.

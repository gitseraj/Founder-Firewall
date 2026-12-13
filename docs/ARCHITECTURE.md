# Architecture — Founder Firewall

See the [SVG architecture diagram](../architecture/architecture.svg) or the editable [Mermaid source](../architecture/architecture.mmd).

## Business workflow

The employee chooses between two intents. A factual lookup should not become an approval ticket.

**Get an answer**

1. Express validates the synthetic actor, question, rate limit, and secret patterns.
2. PostgreSQL full-text search and lexical re-ranking retrieve up to six relevant chunks scoped to the synthetic organization.
3. If there is no evidence, the API abstains without calling Gemini. With evidence, Gemini receives only the question and retrieved chunks and is instructed to answer factually, cite exact source IDs, and never authorize actions.
4. The server validates every citation against the exact retrieved IDs. An unsupported model response is replaced by an explicit abstention; no request or approval row is created.
5. The employee sees the answer and source excerpts immediately. Consequential actions are labeled informational and directed to the separate human-decision workflow.

**Request a decision**

1. Express validates the synthetic actor, title, question, risk inputs, and rate limit.
2. PostgreSQL retrieves evidence, then Gemini prepares a draft, citations, uncertainty, and counterargument. Production requires the free-tier key; provider failures are surfaced and do not persist a misleading request.
3. Deterministic risk checks can raise but never lower model risk. Citation IDs are verified; unsupported answers are not treated as grounded.
4. Approved routing rules may influence the **suggested** owner but never grant autonomy. A deterministic permission guard can assign low-risk, source-grounded cases to an authorized lead in the matching department; other cases stay with the founder.
5. Only after analysis succeeds is the request stored, an `agent_runs` revision committed, and its status set to `review`.
6. The assigned team lead or founder inspects evidence, challenges, edits, and records the final decision. The server enforces reviewer role, assignment, low-risk grounding, and no self-review for leads. High-risk/unsupported approvals require founder rationale.
7. The employee sees the final human-approved reply. No external email, Slack message, payout, or access change is executed.

## Trust boundaries

- **React browser:** role-specific UI; sends the selected synthetic actor ID in `X-Demo-Actor-Id`. Never has Gemini or Neon secrets. This actor selector is public and is not authentication.
- **Express API:** looks up the actor by ID inside the fixed synthetic organization, validates input with Zod, enforces workflow rules and stores the selected actor on review/audit records. Public role selection does not protect data.
- **PostgreSQL:** central source of truth for users, documents, chunks, requests, revisions, human decisions, routing rules and audit events. Analytics explicitly counts reviewed lead-owned requests as founder interruptions avoided.
- **Gemini API:** receives a question and a maximum of six retrieved knowledge excerpts. Production requires a free-tier key. The provider may use inputs for product improvement; use synthetic data.
- **Human:** the final authority for any action, approval, or exception. Factual answers are informational and cannot authorize a decision.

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
- Direct-answer responses with no citations are replaced by abstentions. Gemini failures are explicit in production; local approval-workflow fallbacks are labeled `offline_demo`.
- No third-party external side-effect API routes exist.

## Why not LangGraph or paid embeddings?

The backend uses a visible, auditable multi-step workflow instead of a bulky agent framework: classify → retrieve → compose → verify → route → await human. This keeps Node.js as the only backend runtime, reduces cost and makes the system easier to reproduce within a five-day hackathon. Open-source PostgreSQL full-text retrieval avoids paid embedding services entirely.

## Architecture decisions and limitations

- The public actor selector lets anyone impersonate any seeded role; use only the fixed synthetic demo organization and never real data.
- Multi-tenant filtering exists but has not undergone an independent penetration test.
- Keyword-based retrieval can miss synonyms and is weaker than a high-quality dense index. Transparent failure is preferable to expensive or hidden services.
- No fully automated outbound actions exist by design.
- This public demo is not appropriate for real organizations. Real deployments require authenticated identity, robust tenant isolation, rate limiting with shared durable storage, observability, DLP, retention rules, robust schema migrations and a security review.

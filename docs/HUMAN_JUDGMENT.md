# Human Judgment by Design

## Principle

An agent can prepare evidence, but it cannot decide the meaning of a customer exception or spend the founder's trust. Founder Firewall is explicitly a **draft-and-approval** system, not an automatic action agent.

## What the AI does

1. Accepts an employee's internal operational question.
2. Classifies likely topic/risk (with deterministic risk floor), searches company documentation, and retrieves relevant excerpts.
3. Drafts an answer, identifies a responsible owner, provides exact reference IDs, and offers a credible competing explanation plus a human challenge question.
4. Routes **low-risk, source-grounded** drafts to a matching departmental team lead for mandatory human review; routes medium/high-risk, ungrounded or unassigned drafts to the founder.

## What the authorized human reviewer must decide

- Whether the cited policy actually governs the request, including dates, amounts, customer exceptions, and applicable approval thresholds.
- Whether to **approve**, **edit and approve**, **reject**, **escalate**, or **request more information**.
- Whether to challenge the model's assumptions; a challenge creates a new analysis revision rather than silently overwriting history.
- Whether to add a **human-approved delegation/routing rule** for recurring requests. Rules recommend an owner; they never authorize payment, legal action or external messaging.

## Role-based boundary (the interruption firewall)

The server may assign a **lead** only when the validated risk is `low`, there is a real cited document chunk, a matching lead exists for the detected department, and that lead is not the requester. This is not model-granted autonomy: the human lead must inspect the cited excerpt and confirm approval. The **founder** remains able to review every case and is the only reviewer for elevated-risk, unknown/unsupported or unassigned cases. The server checks assignment and risk again inside the decision transaction; a different team lead or employee cannot bypass the gate.

## Technical checkpoint

- No employee sees `agent_runs.proposed_reply` while the case is pending. The backend filters sensitive draft data by role.
- An `approve` or `edit` decision must include `reviewedSources=true` and a nonempty final answer.
- When risk is high or evidence absent, only the founder can approve, with a rationale of at least 12 characters.
- `runId` must equal the latest agent revision and the request must be in `review`. Transactional row locking prevents stale / double approval.
- Approved replies are displayed in the employee portal **only**. No real external message is sent.
- Every human decision is logged, including reviewer identity, reasoning, timestamp and review duration.

## Critical-thinking demo

A sales employee asks for a 7% discount. The retrieved discount policy says a Sales Lead must sign off with a written justification. The agent presents the excerpt **and** warns that annual contract size, strategic exceptions, or a newer policy may change the required approval. The founder reviews this medium-risk pricing case, checks the source and **edits** the message. The audit trail records that humans—not the model—made the final decision.

## Why the checkpoint matters

Blind automatic responses could misstate financial approval limits, grant unapproved refunds, expose customer data, or promise delivery dates. The checkpoint is a product feature and an intentional limit of automation, not a superficial "Are you sure?" click.

# Devpost project page — draft (English)

**Name:** Founder Firewall

**Tagline:** Give founders their attention back. Stop routine internal questions at the door — without letting AI make the decisions.

**Tracks:** AI agents / founder productivity / responsible AI / human-in-the-loop

> Add your **actual team member names, public GitHub URL, deployed test URL, and ≤3:00 YouTube/Vimeo video** before submitting. Do not invent any of these.

## Inspiration

As a small company grows, employees repeatedly ask the founder questions already addressed in policies, support playbooks, and approval matrices. The founder becomes an interrupt-driven router for routine company knowledge. We wanted to reduce this cognitive overhead **without letting an AI system approve discounts, refunds, privacy exceptions, or external messages**.

## What it does

Founder Firewall is an evidence-first AI assistant for one concrete workflow: **triaging an employee's operational question into a reviewable decision brief**. The employee enters a question. The agent searches company documents, retrieves exact excerpts, proposes an answer and owner, tests that proposal with an explicit counterargument, and prepares a human decision. Source-backed low-risk questions route to an assigned departmental team lead, while medium/high-risk or unsupported cases go to the founder. The authorized reviewer can inspect sources, challenge the agent, edit the reply, approve it, or escalate it. Only the **human-approved** response becomes visible to the employee.

The differentiated companion view, **FounderFreeDay**, maps repeated questions by department and lets founders write advisory delegation rules for future routing. It tests whether the company can handle routine decisions while a founder is offline.

## How we built it

- React 19 + TypeScript + Vite frontend, responsive CSS, Recharts dashboard
- Node.js + Express + TypeScript API with schema-validated endpoints
- PostgreSQL 16 for organization-scoped users, policies, searchable chunks, case history and audit events
- Google **free-tier** Gemini 2.5 Flash-Lite for reasoning; server-only API key
- Deterministic retrieval, citation verification and risk floors, plus clear no-model fallback
- Explicit human checkpoint with evidence review, alternate perspective, reasoned decisions and revision history

We built a fictional company (Northstar Labs) with synthetic policy files, realistic questions, example decisions and a zero-cost local PostgreSQL setup.

## Business value & time saved — 25%

The agent reduces the time needed to find the right document, interpret a policy, and prepare the first draft of a response. The Impact dashboard records founder review time, API processing time and token usage. It also offers an **assumption-adjustable manual baseline** and makes any savings estimate clear. **Actual measured time-savings results should be inserted here after timed participant trials** using the protocol in `docs/TIME_SAVED_REPORT.md`; do not report seeded example durations as measurements.

## Human judgment by design — 20%

A response is never auto-approved. The assigned human reviewer sees the original question, evidence, a counterargument and a challenge question. Routine low-risk, source-backed questions can reach a team lead, while higher-risk or unsupported questions reach the founder. They can question the model and force a new analysis revision. Approvals require explicit confirmation that the evidence/uncertainty was reviewed, and high-risk or unsupported approvals require a written rationale. The backend validates these requirements and logs the action.

## Agent design & reliability — 20%

The workflow is: classify → retrieve → compose → verify → route → human checkpoint. It uses a deterministic policy floor so model output cannot reduce the risk of payments or data disclosure. It checks every cited chunk ID. Missing evidence results in a cautious escalation and low confidence. Free-tier API failures fall back to **clearly labeled non-AI** evidence extracts rather than silently fabricate successful AI output.

## Frugality & accessibility — 15%

No paid runtime models, embeddings, vector databases or subscriptions. PostgreSQL full-text search and native JavaScript guards are free. Gemini calls are limited to typically one free-tier inference per question, with usage logged. Anyone with Node, local PostgreSQL and a free-tier Gemini API key can reproduce the demo. The workspace can be explored without a key, but those offline examples are **not AI runs**.

## User experience — 10%

Separate employee and founder experiences, a source viewer, editable approval workspace, minimal onboarding, delegation map and clear operational metrics. The key 3-minute demo is a routine question routed to a team lead, a sensitive one routed to the founder, a source-backed challenge and human approval, then the employee viewing only the final approved response.

## Documentation & responsible AI — 10%

This repository includes architecture.svg, Mermaid diagram, install instructions, AI disclosure, token/call estimate, time-saving methodology, human judgment design, privacy and known limitations. All sample users and policies are synthetic. The project does not execute payments, send external messages, or claim production security.

## Challenges we ran into

Delivering a reliable answer from unstructured documents without a paid vector service, protecting critical approvals from incorrect LLM confidence, and maintaining a clear demonstration even when a free-tier API reaches its quota. We solved these with inexpensive PostgreSQL retrieval, deterministic safeguards, revision tracking and visibly labeled fallback paths.

## What we learned

An agent is more useful when it makes a human's next decision **easier to verify**, not when it hides uncertainty behind a confident paragraph. A trustworthy workflow needs explanation, evidence, alternatives, and a record of who ultimately decided.

## What's next

Real OIDC/SSO and granular permissions, improved policy versioning and conflict detection, consent-based integrations with team tools, more rigorous human studies, redaction of personal data, and an open-weight local model option for company documents that must not leave the network.

## AI Disclosure Statement

See `docs/AI_DISCLOSURE.md`. AI-assisted code generation with ChatGPT was used and is disclosed; it is not a runtime model.

## Required submission links

- **Public repo:** [INSERT AFTER YOU PUBLISH]
- **Judge test link / free setup:** [INSERT AFTER YOU TEST DEPLOYMENT; local setup is in README]
- **≤3 min demo video:** [INSERT YOUR OWN YOUTUBE OR VIMEO URL]
- **Architecture:** `architecture/architecture.svg`

## Responsible AI

See `docs/RESPONSIBLE_AI.md` for data practices, privacy, bias, failure modes and mitigations.

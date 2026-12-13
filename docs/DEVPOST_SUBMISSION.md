# Devpost project page — draft (English)

**Name:** Founder Firewall

**Tagline:** Give founders their attention back. Stop routine internal questions at the door — without letting AI make the decisions.

**Tracks:** AI agents / founder productivity / responsible AI / human-in-the-loop

> Add your **actual team member names, public GitHub URL, deployed test URL, and ≤3:00 YouTube/Vimeo video** before submitting. Do not invent any of these.

## Inspiration

As a small company grows, employees repeatedly ask the founder questions already addressed in policies, support playbooks, and approval matrices. The founder becomes an interrupt-driven router for routine company knowledge. We wanted to reduce this cognitive overhead **without letting an AI system approve discounts, refunds, privacy exceptions, or external messages**.

## What it does

Founder Firewall is an evidence-first AI assistant for internal company knowledge and decisions. **Get an answer** searches company documents and uses Gemini to return a direct, cited informational answer when evidence exists; it does not create an approval ticket. **Request a decision** is a separate workflow for actions and exceptions: the agent retrieves excerpts, drafts a response and owner, and highlights uncertainty and counterarguments. Source-backed low-risk requests can route to an assigned departmental team lead, while higher-risk or unsupported decisions go to the founder. The authorized reviewer can inspect sources, challenge the agent, edit the reply, approve it, or escalate it. Only a **human-approved decision reply** becomes a final response.

The differentiated companion view, **FounderFreeDay**, maps repeated questions by department and lets founders write advisory delegation rules for future routing. It tests whether the company can handle routine decisions while a founder is offline.

## How we built it

- React 19 + TypeScript + Vite frontend, responsive CSS, Recharts dashboard
- Node.js + Express + TypeScript API with schema-validated endpoints
- PostgreSQL 16 for organization-scoped users, policies, searchable chunks, case history and audit events
- Google **free-tier** Gemini 2.5 Flash-Lite for reasoning; server-only API key
- PostgreSQL retrieval, Gemini-grounded answers, citation verification and deterministic risk floors
- Explicit human checkpoint with evidence review, alternate perspective, reasoned decisions and revision history

We built a fictional company (Northstar Labs) with synthetic policy files, realistic questions, example decisions and a zero-cost local PostgreSQL setup.

## Business value & time saved — 25%

The agent reduces the time needed to find the right document, interpret a policy, and prepare the first draft of a response. The Impact dashboard records founder review time, API processing time and token usage. It also offers an **assumption-adjustable manual baseline** and makes any savings estimate clear. **Actual measured time-savings results should be inserted here after timed participant trials** using the protocol in `docs/TIME_SAVED_REPORT.md`; do not report seeded example durations as measurements.

## Human judgment by design — 20%

Factual knowledge answers are informational and cannot authorize an action. Consequential decisions are never auto-approved: the assigned human reviewer sees the original question, evidence, a counterargument and a challenge question. Routine low-risk, source-backed decisions can reach a team lead, while higher-risk or unsupported requests reach the founder. Reviewers can question the model and force a new analysis revision. Approvals require explicit confirmation that evidence and uncertainty were reviewed, and high-risk or unsupported approvals require a written rationale. The backend validates these requirements and logs the action.

## Agent design & reliability — 20%

The knowledge-answer workflow is: retrieve → Gemini answer → verify citations → show the informational answer. No relevant evidence means an abstention and no model call. The decision workflow is: classify → retrieve → compose → verify → route → human checkpoint. A deterministic policy floor prevents model output from lowering risk. Production model failures are reported explicitly rather than shown as successful AI output.

## Frugality & accessibility — 15%

No paid runtime models, embeddings, vector databases or subscriptions. PostgreSQL full-text search and native JavaScript guards are free. Gemini calls are limited to typically one free-tier inference per question. Anyone with Node, local PostgreSQL and a free-tier Gemini API key can reproduce AI answers. The workspace can be explored locally without a key, but deterministic approval-workflow examples are **not AI runs**.

## User experience — 10%

Separate employee and founder experiences, direct sourced answers, a source viewer, editable approval workspace, delegation map and clear operational metrics. The key 3-minute demo shows a routine policy question answered directly from the database, then a consequential request routed to a human reviewer.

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

# AI Disclosure Statement — Founder Firewall

**Template for submission; verify actual runtime with your own API account before submitting.**

| AI model / tool | Provider | Exact role | Access plan | Calls per submitted question | Estimated tokens per call |
| --- | --- | --- | --- | --- | --- |
| `gemini-3.5-flash-lite` (default) | Google Gemini Developer API | Answer retrieved company-knowledge questions and prepare policy-backed decision drafts | **Gemini API free tier only** | Usually 1 | Varies with retrieved passages; output capped by the API request |
| `gemini-2.5-flash-lite` (optional alternative) | Google Gemini Developer API | Same role, if explicitly selected | Free tier, where available | Usually 1 | Similar, model thinking usage may vary |
| `gemini-2.5-flash` (optional alternative) | Google Gemini Developer API | Same role, if explicitly selected | Free tier, where available | Usually 1 | Similar, model thinking usage may vary |
| PostgreSQL full-text search | Local PostgreSQL | Retrieve source evidence | Free/open-source; **not a model** | 1 query per run | None |
| JavaScript risk/citation validator | Local Node.js | Risk floors, citation-ID validation, policy gates | Free/open-source; **not AI** | Deterministic steps | None |
| Offline deterministic fallback | Local JavaScript | Local approval-workflow testing without a Gemini key | Free; **not an AI model** | No AI calls | 0 |
| Seeded demonstration fixtures | Local data | Showcase workflow instantly | Free; **not an AI model** | No AI calls | 0 |

**Challenges:** when an authorized human reviewer challenges an AI response, one additional Gemini call is made (if configured). Document text is limited to the top 6 search excerpts (typically 900 characters each); question text is clipped; generation output is capped. Verify actual per-run usage in `agent_runs` and the **Impact & insights** panel, which reports `usageMetadata` tokens from Gemini responses.

**No paid plans, premium subscriptions, paid API credits, paid embeddings, search grounding, tool calling services, or third-party automation subscriptions are used by this repository at runtime.** The `GEMINI_MODEL` allowlist contains free-tier candidate models only; this does not independently enforce the user's account billing status. Use only a free-tier account and verify eligibility in Google AI Studio.

**Free-tier privacy note:** Google's free API tier may use submitted content to improve its products. For this project, send synthetic/internal-demo text only, not real company secrets or personal data. Before processing real organization data, review provider terms and choose an appropriate privacy-preserving architecture.

**AI-assisted building (required declaration):** ChatGPT (OpenAI) assisted in planning, generating, debugging, testing scaffolds, writing UX content, and preparing documentation. ChatGPT is **not a runtime component of the agent**. Team members should add any further builder AI systems they use, including code assistants or image generators, to this statement.

**Verification requirement:** Run an actual test with a personally configured free-tier API key, observe `mode=gemini_free` and nonzero token usage in the UI, and capture that run in the demo video. Do not present offline fallback or seeded examples as successful LLM calls.

Official API pricing: https://ai.google.dev/gemini-api/docs/pricing

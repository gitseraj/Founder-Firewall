# Time-Saved Report — conservative and reproducible

## One concrete task

**Task:** A founder or department lead handles an internal policy/approval question from an employee. Before Founder Firewall, they must locate company documentation, interpret applicable approval boundaries, compose a reply, and communicate the decision. With Founder Firewall, the answer, policy passage, uncertainty and counterargument are prepared so the authorized human can check and decide, with routine cases delegated and sensitive cases retained by the founder.

## What is measured vs estimated

- **Measured by the browser:** the elapsed time from opening the authorized reviewer's request detail to confirming a decision, logged in `decisions.review_seconds`. This is an imperfect proxy for active work time because the founder may switch tabs.
- **Measured by the backend:** request-to-draft processing time in milliseconds, retrieved evidence count and real Gemini token usage.
- **Estimated, not observed:** manual time per question (default 4 minutes). User can adjust 1–15 minutes in the Impact page. The reviewer time is **not** automatically a measurement of the equivalent manual task.
- **Synthetic examples:** the seed contains five approved decisions with **fabricated review durations** solely to make the charts understandable. Do **not** count these as participant measurements.

## Example estimate (NOT study results)

| Quantity | Hypothetical input |
| --- | ---: |
| Routine employee questions / day | 12 |
| Manual handling time / question | 4.0 minutes |
| Baseline manual time | 48 minutes |
| Human review time with agent / question | 0.75 minutes |
| Total human review time with agent | 9 minutes |
| **Potential time saved** | **39 minutes/day** |
| Potential five-day savings | 195 minutes/week |

This assumes comparable quality and ignores time spent maintaining documentation, monitoring exceptions, agent wait time, corrections and occasional manual investigations. Actual savings could be lower, zero, or negative for complicated questions.

## Calculation

`estimated_saved_minutes = approved_questions × manual_baseline_minutes − sum(human_review_seconds)/60` (negative values are shown as losses rather than hidden).

The app computes this transparently, exports case outcomes as CSV and presents mode labels so seeded/heuristic examples cannot be confused with real Gemini runs.

## Honest benchmark protocol for a credible Devpost claim

1. Recruit 2–3 eligible student teammates or founders (do not use any personal data without consent).
2. Prepare 8 synthetic requests covering refunds, discounts, leave, onboarding, incidents and an intentionally missing policy. Give every participant the same policy packet.
3. **Condition A:** each participant finds the policy and drafts a response manually. Time the task from question opening until a final written answer.
4. **Condition B:** participants use Founder Firewall and time through source review, counterargument inspection and final approval. Record mistakes and unresolved cases.
5. Counterbalance order to reduce learning effects. Do **not** use the seeded fabricated durations as measurements.
6. Compute per-case and median time saved, mean or median citation correctness, high-risk escalation recall and the number of unsupported claims.
7. Report number of participants, task set, mean/median handling time, exclusions, standard deviations if useful, model tier, and failure cases. If the result is worse than manual, report that honestly.

**To complete before final submission:** replace all illustrative figures with actual test numbers from a timed experiment. Don't claim a verified 39 minutes/day without such evidence.

**Founder-interruption-specific outcome:** Report the `routing.lead_reviewed` count (cases actually approved by assigned leads), and the count of cases escalated to the founder. This is more directly relevant to the core value proposition than total team time savings alone. Do not conflate the two.

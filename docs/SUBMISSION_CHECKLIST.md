# Devpost submission checklist — priority ordered by judging weight

## Eligibility / hard requirements (finish first)

- [ ] Team has **2–4 members**; each is a currently enrolled higher-education student of the required age. Proof of enrollment is available.
- [ ] The project was built during the competition submission period and pre-existing code/assets are declared.
- [ ] Use a **Gemini API free-tier account** only, or an actually free open-weight runtime model. No paid credits, bills, or premium subscriptions at runtime.
- [ ] No actual third-party personal data or unpublished secrets in the demo, logs, sample DB, screenshots, code or video.
- [ ] Double-check the deadline ambiguity. **Submit before Friday, Dec 18, 2026 at 5:00 PM CET** unless organizer confirms 11 PM CET.

## Business value & time saved (25%)

- [ ] Define one task: internal policy/approval question triage.
- [ ] Time 8 synthetic cases manually and with Founder Firewall with at least 2–3 participants.
- [ ] Publish manual vs AI-assisted median time, sample size, completion quality, negative examples and confidence limits.
- [ ] Show raw anonymized measurement table in `TIME_SAVED_REPORT.md` and note if savings are estimates rather than measurements.

## Human judgment (20%)

- [ ] Demo actually opens a cited source and challenges the AI recommendation.
- [ ] Show a low-risk grounded question assigned to a team lead, and a risky case reserved for the founder.
- [ ] Demo human edits a final reply, checks source review, supplies rationale when high-risk, and approves.
- [ ] Confirm employee sees only approved reply.

## Reliability / design (20%)

- [ ] Test real Gemini run with `mode=gemini_free` and token usage.
- [ ] Test no-evidence escalation, hallucinated citation stripped, quota failure and dangerous refund request.
- [ ] Test double-click/stale run approval rejection and role-specific access.
- [ ] Run `npm run test` and `npm run build` after dependencies are installed.

## Free tier / accessibility (15%)

- [ ] List exact model ID, free-tier plan, calls and token estimates in AI disclosure.
- [ ] Confirm a judge can follow free local setup or click a public free test URL.
- [ ] Confirm no free-tier account accidentally upgraded to paid billing.

## UX (10%)

- [ ] Start with a synthetic seeded workspace; verify immediate entry, public actor switching, ask, review, approval, evidence modal, analytics, rules, responsive viewport.
- [ ] State clearly that the public demo actor selector is not authentication and that no real data should be entered.
- [ ] 3-minute demo has readable text, captions and no fake AI run presented as real.

## Documentation & responsibility (10%)

- [ ] English Devpost page created; public GitHub repo is accessible.
- [ ] 3:00-max video uploaded to YouTube or Vimeo.
- [ ] Architecture diagram included.
- [ ] AI-assisted building statement names ChatGPT and any other builder models actually used.
- [ ] Time-Saved Report, Human Judgment, Responsible AI and failure cases included and accurate.
- [ ] Use accurate verifiable numbers and remove placeholder links from submission draft.

## Submission done only when

- [ ] **Judges can run an actual AI-backed employee → founder → employee workflow at zero cost**.
- [ ] Public repo URL and demo URL were tested in a logged-out browser.
- [ ] Form submission succeeded before the deadline.

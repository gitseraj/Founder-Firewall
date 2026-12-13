# Three-minute demo video storyboard (founder interruption firewall)

**Target length: 2:50–3:00, never more than three minutes.** Capture the real running app with a genuine `gemini_free` analysis, not just seeded examples. Use fast but readable cuts with captions and show the checkpoint clearly. Do not display the private key.

| Time | Screen | Voiceover / proof |
| --- | --- | --- |
| 0:00–0:18 | Landing page + public demo workspace selector | "Founder Firewall answers factual policy questions from company knowledge, and keeps actual approvals with people." |
| 0:18–0:45 | Maya asks a routine remote-work question in Get an answer mode | "Gemini searches the indexed handbook and returns a direct answer with its verified source. This factual lookup does not create an approval ticket." |
| 0:45–1:05 | Show cited source and informational disclaimer | "The answer is grounded in the database, and it is clearly not an authorization to take an action." |
| 1:05–1:28 | Switch to Employee, choose Request a decision, submit $850 refund | "When someone needs an exception or an actual decision, they explicitly start a human-review request instead." |
| 1:28–1:48 | Founder opens refund request and reviews evidence | "Higher-risk actions stay in the approval workflow; the model cannot approve or send anything." |
| 1:48–2:18 | Founder reads evidence, counterargument, challenges AI | "The agent gives its sources and a reason it might be wrong. The founder can challenge the reasoning and generate a new version." |
| 2:18–2:38 | Founder edits reply, checks evidence, rationale, approves | "The server requires explicit review and justification before a high-risk reply can be released." |
| 2:38–2:51 | FounderFreeDay + insights / AI token labels | "We track reviewed decisions and separate real Gemini runs from seeded or local fallback examples." |
| 2:51–3:00 | Architecture and project tagline | "React, Express, PostgreSQL, free-tier Gemini. Fewer founder interruptions. No decisions hidden from humans." |

**Important:** direct answers require a relevant database source and a real Gemini call; without evidence, the app abstains. The category/risk of a decision request may vary with Gemini's response; deterministic safety rules can only raise risk. Clearly label seeded samples and do not claim they were generated live.

**Before recording:** install dependencies, run the full app with Neon and a confirmed free-tier Gemini key, confirm at least one real `gemini_free` model call and exact source references, verify Founder, Employee, and Team Lead workspace switching, record screen with readable source text, add captions, and keep secrets out of the video. Clearly disclose that public personas can be impersonated and use synthetic data only. Final submission video must be on YouTube or Vimeo (≤3 minutes).

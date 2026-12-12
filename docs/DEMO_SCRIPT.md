# Three-minute demo video storyboard (founder interruption firewall)

**Target length: 2:50–3:00, never more than three minutes.** Capture the real running app with a genuine `gemini_free` analysis, not just seeded examples. Use fast but readable cuts with captions and show the checkpoint clearly. Do not display the private key.

| Time | Screen | Voiceover / proof |
| --- | --- | --- |
| 0:00–0:20 | Login + founder overview | "Founders spend their best hours answering repeated internal questions. Our agent prepares the answer from company knowledge and only interrupts the founder when human authority is actually needed." |
| 0:20–0:40 | Maya submits routine remote-work question | "This policy is already documented. Founder Firewall retrieves the exact excerpt, checks risk, and routes a low-risk grounded request to our People Lead — not the founder." |
| 0:40–1:10 | Nina, People Lead, opens her queue + source | "It never auto-approves. The lead checks the actual handbook passage, reviews what might be wrong and confirms the answer." |
| 1:10–1:26 | Nina approves; Maya views final answer | "The employee sees only the approved response. The founder's inbox was not interrupted." |
| 1:26–1:48 | Arjun submits $850 refund / founder inbox | "But for refunds, customer data exposure or undocumented policies, deterministic safety checks route the question to the founder." |
| 1:48–2:18 | Founder reads evidence, counterargument, challenges AI | "The agent gives its sources and a reason it might be wrong. The founder can challenge the reasoning and generate a new version." |
| 2:18–2:38 | Founder edits reply, checks evidence, rationale, approves | "The server requires explicit review and justification before a high-risk reply can be released." |
| 2:38–2:51 | FounderFreeDay + insights / AI token labels | "We track decisions, modeled time savings and actual Gemini token use, separating seeded examples and fallback runs." |
| 2:51–3:00 | Architecture and project tagline | "React, Express, PostgreSQL, free-tier Gemini. Fewer founder interruptions. No decisions hidden from humans." |

**Important:** the category/risk may vary with Gemini's response; the model is allowed to raise risk. If the routine case routes to the founder, explain that the system conservatively escalated, then show an already seeded low-risk lead-assigned example instead of misrepresenting the live run. A second high-risk case can be seeded for pacing, but label it as a sample. Be transparent in the audio about what was generated live.

**Before recording:** install dependencies, run the full app with PostgreSQL and a confirmed free-tier Gemini key, confirm at least one real `gemini_free` model call and exact source references, verify both reviewer logins, record screen with readable source text, add captions, and keep secrets and passwords out of the video. Final submission video must be on YouTube or Vimeo (≤3 minutes).

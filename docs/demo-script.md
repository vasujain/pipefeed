# Pipefeed — 90-second video demo script

The hackathon submission is a **video** (deadline 8:00 PM). Goal: 80-90 seconds, shows the full loop end-to-end, hits all sponsor mentions naturally.

---

## Pre-roll setup (do once before recording)

- [ ] Production deployed at [https://pipefeed.vercel.app](https://pipefeed.vercel.app) with `PIPEFEED_ANALYZE_DEMO=1`
- [ ] `+12073051662` saved as a contact on your phone (so it actually rings, not voicemail)
- [ ] Phone unlocked, ringer on, in shot of your camera (or a colleague's phone for clean angle)
- [ ] Browser at [https://pipefeed.vercel.app](https://pipefeed.vercel.app), zoomed comfortably
- [ ] Optional B-roll tab: [https://pipefeed.vercel.app/gtm](https://pipefeed.vercel.app/gtm) for end-cap pitch frame
- [ ] Screen record tools: `Cmd + Shift + 5` (macOS native) or [Loom](https://loom.com) for shareable link
- [ ] Run a dry pass once. Then re-record clean.

---

## The 90-second take

**0:00 — 0:08 · The hook**

> "Callbook sells to lenders. Lenders are public companies that literally announce on every earnings call how much they're spending on collections technology. Most GTM teams just don't listen. We do."

*[Cursor on the hero — "Every lender CFO leaks their budget. We turn it into Callbook's pipeline."]*

---

**0:08 — 0:18 · Pull from earnings calendar (Apify)**

*[Click "↻ Pull latest via Apify" button. The earnings calendar expands with 12 public lenders — Affirm, SoFi, LendingClub, Upstart, Oportun, Enova, Block, PayPal, Robinhood, plus our 3 demo-ready samples.]*

> "Apify keeps our earnings calendar fresh — twelve public lenders queued this week, three already analyzed, the rest queued for next pull."

*[Click the Northstream Pay card (badged READY) — auto-loads the transcript into the analyzer.]*

> "Pick Northstream Pay, click run analysis."

*[Click "Run analysis →"]*

---

**0:18 — 0:32 · The signals land**

*[Watch the streaming pipeline ticks: Reading transcript → Identifying signals → Generating outbound. Result lands in ~3s.]*

> "In about three seconds, our system extracts seven buying signals — including this one: an *eighty-five million dollar* committed budget for collections AI. The CFO said it on the call. We pulled the verbatim quote, scored it high urgency."

*[Hover the BUDGET signal card with the $85M quote.]*

---

**0:32 — 0:50 · The Callbook lead, featured**

*[Scroll to "Personalized outbound" — the AI for collections lead is pinned at #01 with a green "★ Featured for Callbook AI" banner.]*

> "And specifically for Callbook, we generated this personalized outreach pack. The email opens with Mara Levin's verbatim quote. The call script references their four-hour self-cure window. The talking points map to Callbook's exact ICP — an active eighty-five-million-dollar collections-AI buyer."

*[Hover the email body. Switch briefly to the call tab to show the 3 talking points.]*

---

**0:50 — 1:20 · The mic drop — place the live call**

> "But cold emails get ignored. So we also place the call."

*[Click "Call live" on the Callbook lead. Modal opens. Type your phone number.]*

*[Click "Place call now". Phone rings within ~5 seconds.]*

> "Phone's ringing. Mira here is Callbook's AI agent — dialing out via Vapi today, with Callbook and KugelAudio integration paths wired and ready. Nebius open-model inference is wired as the analyzer fallback."

*[Pick up. Mira speaks her opening line — verbatim CEO quote in the first 30 seconds.]*

> *[Mira: "Hi, this is Mira from Callbook. I just listened to Northstream Pay's Q1 earnings call — Mara Levin said you're investing eighty-five million dollars in collections technology. Wanted to share how we cut cost-to-collect by thirty percent..."]*

*[Live transcript streams into the modal as she speaks. The `$85M` phrase highlights green.]*

---

**1:20 — 1:35 · The full loop — meeting booked**

*[End the call. Recording URL appears. After ~1 second, the green "Meeting booked · handoff complete" overlay fires automatically.]*

> "And we close the loop. Calendar invite to the prospect. Slack handoff brief to the human SDR — prospect, time, hook used, next step, recording link. CRM auto-updated to Meeting Booked stage with $50K projected pipeline. The human takes over from here."

*[Hover over the overlay's three cards: Calendar invite, Slack handoff, CRM update.]*

**1:35 — 1:40 · Close**

> "Earnings call to qualified outbound to live-booked meeting to human handoff — under ninety seconds, fifty cents a touch. **Pipefeed: GTM for Callbook.**"

*[Smile at camera.]*

---

## Sponsor mentions — checklist

Goal: every sponsor named at least once, naturally, in 90 seconds.

| Sponsor | Where mentioned | Talking note |
|---|---|---|
| **Callbook AI** | Hook, lead badge, Mira's identity, closing | "GTM for Callbook" hits 5+ times |
| **Apify** | Earnings calendar pull (~0:08-0:18) | "Apify keeps our earnings calendar fresh" |
| **KugelAudio** | Mira intro frame (~0:50-1:00) | "with Callbook and KugelAudio integration paths wired" |
| **Nebius** | Mira intro frame (~0:55-1:00) | "Nebius open-model inference wired as analyzer fallback" |
| **Vapi** | Same frame | "dialing out via Vapi today" |
| **Frontier Tower** | Optional in extended cut | Tie to "Built tonight at Frontier Tower SF" |

---

## Recording tips

- **Don't sweat retakes.** Analyze is mocked, calls are real but only $0.34 each. You can do 5+ takes for under $2.
- **One real call per take.** Phone has to ring fresh each time. Keep takes back-to-back.
- **Audio matters more than video.** Half-decent mic > pretty webcam. The Mira-quoting-the-CFO moment is the one judges remember.
- **Frame your phone in the shot** when it rings — that's the visual punch.
- **Record at 1080p.** Loom defaults to 720p; bump it.
- **End with the URL in the corner**: `pipefeed.vercel.app` so judges can re-explore on their own.

---

## Submission URLs to bookmark

| What | URL |
|---|---|
| Live app (the demo target) | [https://pipefeed.vercel.app](https://pipefeed.vercel.app) |
| GTM pitch (for video B-roll) | [https://pipefeed.vercel.app/gtm](https://pipefeed.vercel.app/gtm) |
| Ops dashboard | [https://pipefeed.vercel.app/dashboard](https://pipefeed.vercel.app/dashboard) |
| Dev console (cost log + transcript debugging) | [https://pipefeed.vercel.app/dev](https://pipefeed.vercel.app/dev) |
| Deck (Callbook variant) | `/Users/vasu.jain/Downloads/pipefeed/deck/pipefeed-deck-callbook.pdf` |
| Demo script (this file) | `/Users/vasu.jain/Downloads/pipefeed/docs/demo-script.md` |

---

## Submission form

When ready, submit at: [Google Form](https://docs.google.com/forms/d/e/1FAIpQLSem2q9qEwPhR8R9W-3_pLS4-wVpBKMZKJWAmXW5yla6_CMCTg/viewform)

Have ready:
- Video link (Loom or YouTube unlisted)
- Repo link (if you push to GitHub) or live URL ([https://pipefeed.vercel.app](https://pipefeed.vercel.app))
- One-line description: "Pipefeed — A GTM agent for Callbook that mines public lender earnings calls into per-archetype outbound, voiced by an AI SDR who quotes the CFO verbatim. Built on Anthropic, Vapi, KugelAudio, Apify."

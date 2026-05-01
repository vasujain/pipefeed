# Pipefeed

**Earnings calls → fintech pipeline.** Built for the [Callbook AI × Lynk Fintech GTM Hackathon](https://luma.com/sales-hackathon-by-callbookai), April 30 2026 at Frontier Tower SF.

Public fintechs leak budgets, hiring plans, and operational pain on every quarterly earnings call. Most GTM teams ignore them. Pipefeed mines them — extracting buying signals and personalized outbound for ten vendor archetypes in 60 seconds — then places the live call on stage.

---

## What it does

1. Paste an earnings call transcript (or pick one of three pre-loaded fintech samples).
2. Claude Opus 4.7 reads it, extracts company metadata, and tags 5–8 verbatim quotes as **buying signals** — categorized as budget, hiring, pain point, expansion, product, or partnership — each scored for urgency.
3. For ten fintech vendor archetypes (payments, fraud, data, core banking, identity, AI collections, lending ops, treasury, capital markets, RevOps), it generates a **personalized email + voicemail + live-call script**, each one quoting the executive directly.
4. Click **Call live** on any lead → enter a phone number → the AI agent dials out, references the exact CFO quote, and books a meeting. Live transcript streams onto the screen as the call happens.

---

## Stack

- **[Next.js 16](https://nextjs.org/)** with App Router, Turbopack, Tailwind v4
- **[Claude Opus 4.7](https://platform.claude.com/)** with adaptive thinking and structured outputs (JSON Schema)
- **Voice provider** — pluggable. Pick one:
  - **[Callbook AI](https://callbook.ai/)** (preferred for the Callbook hackathon) — uses their pre-configured assistants, custom-field variables, and webhook callbacks. Voice notes via `/generate_voice_note`. Stats via `/calls/client/{id}`.
  - **[Vapi](https://vapi.ai/)** (drop-in fallback) — inline assistant config, ElevenLabs voice + Deepgram + GPT-4o-mini for low-latency turn-taking.
- TypeScript end-to-end
- Server-Sent Events for streaming progress during analysis (so Vercel doesn't timeout)

---

## Quickstart

### 1. Install

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

You need:

| Variable | Required? | Where to get it |
|---|---|---|
| `ANTHROPIC_API_KEY` | yes | [console.anthropic.com](https://console.anthropic.com/settings/keys) |
| **Voice — pick ONE block:** | | |
| `CALLBOOK_API_KEY` | for Callbook | hackathon-issued from [callbook.ai](https://callbook.ai/) |
| `CALLBOOK_ASSISTANT_ID` | for Callbook | UUID of an assistant configured in Callbook's dashboard with the prompt in [docs/callbook-assistant-prompt.md](docs/callbook-assistant-prompt.md) |
| `CALLBOOK_CLIENT_ID` | for Callbook | your Callbook tenant UUID |
| `CALLBOOK_WEBHOOK_SECRET` | optional | shared secret pasted into the webhook URL — generate with `openssl rand -hex 24` |
| `VAPI_API_KEY` | for Vapi | [dashboard.vapi.ai](https://dashboard.vapi.ai/account) |
| `VAPI_PHONE_NUMBER_ID` | for Vapi | [dashboard.vapi.ai/phone-numbers](https://dashboard.vapi.ai/phone-numbers) — copy the UUID, not the digits |
| `VOICE_PROVIDER` | optional | `callbook` or `vapi` — forces a choice when both are configured. Defaults to Callbook. |

> **Don't have voice creds yet?** The analyzer + UI work without them — `/api/call` falls back to a built-in demo mode that simulates a 14-second call with a scripted transcript so the live-call panel is fully demoable. Real provider creds replace the demo seamlessly.

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), pick the **Northstream Pay (BNPL)** sample, and hit **Run analysis**.

> **Gotcha — empty shell exports block .env.local:** Some shells (or AI agent harnesses) export API keys as empty strings. Next.js's dotenv loader skips file values when the key already exists in `process.env`, so you'll see the keys "loaded" but values are empty. If smoke tests show **UNCONFIGURED** despite a populated `.env.local`, run:
>
> ```bash
> unset ANTHROPIC_API_KEY CALLBOOK_API_KEY CALLBOOK_ASSISTANT_ID VAPI_API_KEY VAPI_PHONE_NUMBER_ID
> npm run dev
> ```
>
> Or check the `/dev` console — the env probe shows exactly which keys made it into the process and which provider is active.

### Three local URLs to bookmark

| URL | What it is |
|---|---|
| [http://localhost:3000](http://localhost:3000) | The product itself — analyzer + outbound call modal |
| [http://localhost:3000/dashboard](http://localhost:3000/dashboard) | Ops dashboard — KPIs, throughput, recent activity, cost breakdown |
| [http://localhost:3000/dev](http://localhost:3000/dev) | Developer console — smoke tests, request log, copy-as-cURL, env config |

---

## Demo script (for the hackathon stage)

90-second version:

> "Public fintechs leak their roadmap on every earnings call. CFOs literally name the budget. Most GTM teams just don't listen.
>
> *[paste the Northstream sample, click Run analysis]*
>
> In about 30 seconds, Claude Opus 4.7 extracts seven buying signals — including this one: an $85 million committed budget for collections AI. And then for ten different fintech vendor archetypes, it generates a personalized cold email, a voicemail, and a live-call script — each one quoting Mara Levin directly.
>
> But cold emails get ignored. So we also place the call.
>
> *[click "Call live" on the AI-for-collections lead, type a judge's phone number]*
>
> *[judge's phone rings]*
>
> *[AI agent — voiced by Callbook AI — says "Hi, this is Mira from Callbook. I just listened to Northstream Pay's Q1 earnings call. Mara Levin said you're investing $85 million in collections technology — wanted to share how Callbook helps lenders cut cost-to-collect by 30%..."]*
>
> *[live transcript streams onto the laptop screen as the call happens]*
>
> Mic drop."

---

## Deployment to Vercel

This app is built to deploy on Vercel with zero config beyond env vars.

### One-shot deploy

```bash
npx vercel --prod
```

The CLI will prompt you to link or create a project. After deploy, set environment variables (pick one provider block):

```bash
# always
npx vercel env add ANTHROPIC_API_KEY production

# Callbook (preferred for the hackathon)
npx vercel env add CALLBOOK_API_KEY production
npx vercel env add CALLBOOK_ASSISTANT_ID production
npx vercel env add CALLBOOK_CLIENT_ID production
npx vercel env add CALLBOOK_WEBHOOK_SECRET production

# OR Vapi
npx vercel env add VAPI_API_KEY production
npx vercel env add VAPI_PHONE_NUMBER_ID production
```

Then redeploy:

```bash
npx vercel --prod
```

### Webhooks

Callbook posts call results to `/api/callbook-webhook?secret=…` once a call ends. The route only accepts requests where the `secret` query param matches `CALLBOOK_WEBHOOK_SECRET`. Pipefeed builds the callback URL automatically from `VERCEL_URL` (Vercel sets this) or `PUBLIC_BASE_URL` (set explicitly for other hosts).

### Or via GitHub

1. Push this repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new).
3. In **Project Settings → Environment Variables**, add the keys above.
4. Trigger a deploy.

### Vercel timeout note

`/api/analyze` is set to `maxDuration = 60`. That requires Vercel **Pro** ($20/mo) or **Fluid Compute**. On the free Hobby tier, analysis works locally but may time out at 10s on Vercel.

If you see timeouts on Hobby, edit `app/api/analyze/route.ts`:

```ts
export const maxDuration = 10;
```

…and switch the model to `claude-haiku-4-5` for faster (less rich) analysis. Or upgrade Vercel — recommended for the demo.

---

## Project layout

```
app/
  page.tsx                            # UI — hero, input, results, call modal + live-call panel
  layout.tsx, globals.css             # Root layout + dark theme
  dashboard/page.tsx                  # Ops dashboard — KPIs + system status
  dev/page.tsx                        # Dev console — smoke tests + request log
  api/
    analyze/route.ts                  # POST → SSE → Claude analyzes transcript → JSON
    call/route.ts                     # POST → active voice provider → places call
    callbook-webhook/route.ts         # POST ← Callbook → call results land here
    calls/[id]/route.ts               # GET → live state of a call (transcript + status)
    health/route.ts                   # smoke-test endpoint
    dev/log/route.ts                  # in-memory request log
lib/
  voice/
    index.ts                          # provider selection (callbook | vapi | demo)
    callbook.ts, vapi.ts, types.ts    # per-provider clients
  call-store.ts                       # in-memory live-call state
  prompts.ts, schema.ts, samples.ts   # analyzer prompt, schema, sample transcripts
  mock-analysis.ts                    # canned analyzer output for demo mode
  dev-log.ts, types.ts                # observability + shared types
docs/
  callbook-assistant-prompt.md        # paste this into Callbook's dashboard
  pipefeed-pitch.{docx,pdf}           # written pitch
deck/
  pipefeed-deck-callbook.{pptx,pdf}   # Callbook-branded variant (primary)
  pipefeed-deck-vapi.{pptx,pdf}       # Vapi-branded variant (backup)
.env.example                          # copy to .env.local
README.md                             # you are here
```

---

## What makes this different from a generic outbound bot

Most teams at the hackathon will build:
- Outbound voice bot (Retell/Vapi + Twilio + GPT)
- Lead enrichment SDR
- Demo scheduler
- Cold email generator

Pipefeed's edge:
1. **Earnings calls are an unmined GTM data source.** Every public-company CFO names dollar amounts, hiring plans, and pain points on the record. Pipefeed turns those into outbound triggers in 60 seconds.
2. **Per-archetype personalization, not templates.** Ten different fintech vendor archetypes each get a tailored message — the email a fraud vendor would send is different from the one a lending-ops vendor would send, even from the same source quote.
3. **Voice agent quotes the executive directly.** The first sentence the prospect hears is "I just listened to your CFO say X." That's signal-rich — not generic SDR fluff.

Built in 4 hours at Frontier Tower SF.

---

## Acknowledgements

- Hackathon hosted by [Callbook AI](https://callbook.ai) at [Frontier Tower](https://frontiertower.io)
- Sample transcripts are fabricated — they mimic real fintech earnings call language but are not from any specific company

"use client";

import Link from "next/link";

export default function GtmPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div className="absolute inset-0 grid-bg pointer-events-none" />
        <div className="relative max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
          <Eyebrow>GTM agent · built for Callbook AI</Eyebrow>
          <h1 className="mt-4 text-5xl sm:text-6xl font-bold tracking-tight leading-[1.05]">
            Every lender CFO leaks their budget.{" "}
            <span className="text-emerald-400">We turn it into Callbook&apos;s pipeline.</span>
          </h1>
          <p className="mt-6 text-lg text-[var(--muted)] max-w-2xl mx-auto leading-relaxed">
            Callbook sells to lenders. Lenders are public companies who literally
            announce, on every earnings call, how much they&apos;re investing in
            collections technology. Pipefeed mines those calls, extracts the
            buying signals, generates a personalized outreach pack, and places
            the live call from Callbook in under 90 seconds.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="bg-emerald-400 hover:bg-emerald-300 text-black font-semibold px-6 py-3 rounded-lg transition glow-accent"
            >
              Try the live demo →
            </Link>
            <a
              href="#problem"
              className="text-sm text-[var(--muted)] hover:text-white transition px-4 py-3"
            >
              Or scroll the pitch ↓
            </a>
          </div>
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            <Stat label="ANALYSIS TIME" value="~30s" />
            <Stat label="COST PER TOUCH" value="$0.48" accent />
            <Stat label="CHEAPER THAN A SDR" value="400×" />
            <Stat label="PAYBACK" value="<2 weeks" />
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <Section id="problem" eyebrow="01 · The problem" title="Public companies leak buying signals every 90 days. Nobody listens.">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <Card>
            <CardLabel>WHAT GETS SAID</CardLabel>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-200">
              <Bullet>
                <span className="text-emerald-300 font-mono">Budgets:</span>{" "}
                &ldquo;$85M for risk and collections technology this year.&rdquo;
              </Bullet>
              <Bullet>
                <span className="text-emerald-300 font-mono">Hiring:</span>{" "}
                &ldquo;120 risk analysts by year-end.&rdquo;
              </Bullet>
              <Bullet>
                <span className="text-emerald-300 font-mono">Pain:</span>{" "}
                &ldquo;Our false-positive rate is 4.2%. We are evaluating new
                fraud vendors.&rdquo;
              </Bullet>
              <Bullet>
                <span className="text-emerald-300 font-mono">Expansion:</span>{" "}
                &ldquo;Launching UK Q3, Mexico Q4.&rdquo;
              </Bullet>
              <Bullet>
                <span className="text-emerald-300 font-mono">Partnerships:</span>{" "}
                &ldquo;Walmart exclusive — $1.2B incremental GMV.&rdquo;
              </Bullet>
            </ul>
            <p className="mt-4 text-xs text-[var(--muted)] font-mono">
              Source: actual line items from a single fintech earnings call.
            </p>
          </Card>
          <Card>
            <CardLabel>WHAT GTM TEAMS DO</CardLabel>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-200">
              <Bullet>Generic ZoomInfo lists. Same list every vendor buys.</Bullet>
              <Bullet>
                Cold emails referencing &ldquo;your industry&rdquo; — never the
                actual quote.
              </Bullet>
              <Bullet>
                AI SDR bots that hallucinate. Prospects can tell instantly.
              </Bullet>
              <Bullet>
                Manual research per account. Too slow to scale to 50 fintechs.
              </Bullet>
            </ul>
            <p className="mt-4 text-xs text-amber-300 font-mono italic">
              The signal is on the public record. The market routes around it.
            </p>
          </Card>
        </div>
      </Section>

      {/* SOLUTION */}
      <Section eyebrow="02 · How it works" title="Mine the call. Personalize the touch. Place the call live.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <StepCard
            n="01"
            title="MINE THE CALL"
            time="~30 SEC"
            body="Paste any earnings call. Claude Opus reads it, extracts 5–8 verbatim quotes as buying signals — budget, hiring, pain, expansion, partnerships, product — each scored for urgency."
          />
          <StepCard
            n="02"
            title="PERSONALIZE"
            time="~30 SEC"
            body="For 10 fintech vendor archetypes — payments, fraud, data, identity, AI collections, treasury, lending ops, capital markets, RevOps — generate a tailored email, voicemail, and live-call script. Every message quotes the executive directly."
          />
          <StepCard
            n="03"
            title="CALL LIVE"
            time="ON DEMAND"
            body="One click. AI agent dials via Callbook AI, references the exact CFO quote in the first 30 seconds, books a 15-min meeting. Live transcript streams onto your dashboard."
          />
        </div>
        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 transition font-medium"
          >
            See it work end-to-end on the live demo →
          </Link>
        </div>
      </Section>

      {/* WHY US */}
      <Section eyebrow="03 · Why we win" title="Earnings calls are an unmined GTM data source. Per-archetype personalization is the moat.">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-8">
          <Card>
            <CardLabel>SIGNAL FRESHNESS</CardLabel>
            <p className="mt-3 text-sm text-zinc-200 leading-relaxed">
              Earnings calls are <span className="text-emerald-300 font-semibold">timed-window</span> — every 90 days a public CFO names dollar amounts, vendor RFPs, and hiring plans on the record. Nobody is mining them. We are.
            </p>
          </Card>
          <Card>
            <CardLabel>10 ARCHETYPES, NOT 1 TEMPLATE</CardLabel>
            <p className="mt-3 text-sm text-zinc-200 leading-relaxed">
              Same earnings call → 10 different outbounds. The fraud vendor, the data vendor, and the collections vendor each get a tailored quote-anchored pitch. No template language survives.
            </p>
          </Card>
          <Card>
            <CardLabel>VOICE QUOTES THE EXEC DIRECTLY</CardLabel>
            <p className="mt-3 text-sm text-zinc-200 leading-relaxed">
              First 30 seconds the prospect hears: <em>&ldquo;I just listened to your CFO say X.&rdquo;</em> That&apos;s signal-rich, not generic SDR fluff — and the prospect knows immediately we did the work.
            </p>
          </Card>
        </div>
      </Section>

      {/* MARKET / UNIT ECON */}
      <Section eyebrow="04 · Unit economics" title="$0.48 per outbound touch. ~400× cheaper than a human SDR.">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-8">
          <Card>
            <CardLabel>PER ANALYSIS</CardLabel>
            <div className="mt-3 text-4xl font-bold text-white">$0.03</div>
            <table className="mt-4 w-full text-sm">
              <tbody className="text-[var(--muted)]">
                <Row k="Cached system prompt" v="$0.001" />
                <Row k="Transcript input · ~5K tok" v="$0.005" />
                <Row k="Output · ~5K tok @ Haiku 4.5" v="$0.025" />
              </tbody>
            </table>
            <p className="mt-3 text-xs text-[var(--muted)] italic">
              Prompt caching saves ~30% on repeat calls.
            </p>
          </Card>
          <Card>
            <CardLabel>PER 60-SECOND CALL</CardLabel>
            <div className="mt-3 text-4xl font-bold text-white">$0.34</div>
            <table className="mt-4 w-full text-sm">
              <tbody className="text-[var(--muted)]">
                <Row k="ElevenLabs voice" v="$0.27" />
                <Row k="Voice platform fee" v="$0.05" />
                <Row k="Twilio + transcribe + LLM" v="$0.02" />
              </tbody>
            </table>
            <p className="mt-3 text-xs text-[var(--muted)] italic">
              Pay-as-you-go. Scales linearly.
            </p>
          </Card>
        </div>
        <div className="mt-6 bg-emerald-400 text-black font-mono font-bold tracking-wider py-3 text-center rounded-lg">
          $0.48 PER OUTBOUND TOUCH · 400× CHEAPER THAN A SDR · PAYBACK &lt; 2 WEEKS
        </div>
      </Section>

      {/* GTM MATH */}
      <Section eyebrow="05 · ROI at scale" title="$500 in. $150K ARR out. Per quarter.">
        <div className="mt-8 max-w-3xl mx-auto">
          {[
            { label: "1,000 CALLS PLACED", sub: "$500 total spend", big: "1,000", unit: "calls" },
            { label: "CONNECTED · 4%", sub: "industry baseline", big: "40", unit: "live convos" },
            { label: "BOOKED MEETINGS · 15%", sub: "of connections", big: "6", unit: "meetings" },
            { label: "PIPELINE CREATED · 40%", sub: "of meetings", big: "2.4", unit: "qualified opps" },
          ].map((s) => (
            <FunnelRow key={s.label} {...s} />
          ))}
          <div className="bg-emerald-400 text-black rounded-lg px-5 py-4 my-2 flex justify-between items-center">
            <div>
              <div className="text-xs font-mono font-bold tracking-widest">CLOSED-WON · 60% × $100K ARR</div>
              <div className="text-xs italic mt-0.5">advancing to revenue</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">$150K</div>
              <div className="text-xs font-mono">ARR / qtr</div>
            </div>
          </div>
        </div>
        <p className="mt-6 text-center text-xs font-mono text-emerald-400 tracking-wider font-bold">
          LTV/CAC &gt; 100:1 · PAYBACK &lt; 2 WEEKS · MARGIN SCALES WITH CONVERSION, NOT HEADCOUNT
        </p>
      </Section>

      {/* COMPETITION */}
      <Section eyebrow="06 · Competitive landscape" title="Adjacent — but no one mines earnings calls into per-archetype outbound.">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-8">
          <CompetitorCard
            who="Generic AI SDR (Apollo, Outreach)"
            what="Sequences + email templates. Lead lists from ZoomInfo. Same data every vendor buys."
            edge="We use timed-window public signal nobody mines."
          />
          <CompetitorCard
            who="Voice-bot demos (Retell, Vapi raw)"
            what="Place an outbound call from a static system prompt. No source signal."
            edge="Our agent quotes the CFO verbatim — not generic fluff."
          />
          <CompetitorCard
            who="Lead-enrichment SDRs (Clay, Common Room)"
            what="Enrich a known list with firmographic + intent data. Still requires you to bring the list."
            edge="We generate the list AND the personalization from one input — the call."
          />
          <CompetitorCard
            who="Sell-side research tools (Sentieo, AlphaSense)"
            what="Earnings transcripts for buy-side analysts. Read-only."
            edge="Same data source — we wire it to outbound, not equity research."
          />
        </div>
      </Section>

      {/* ROADMAP */}
      <Section eyebrow="07 · Roadmap" title="From hackathon demo to category-defining outbound platform.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          {[
            { phase: "NEXT 2 WEEKS", title: "Auto-ingest from earnings", body: "Seeking Alpha + IR feeds → calls landed in queue automatically within hours of close." },
            { phase: "MONTH 1", title: "CRM integration", body: "Salesforce + HubSpot two-way sync. Generated leads land directly in pipeline with source attribution." },
            { phase: "MONTH 2", title: "Outcome tracking", body: "Call transcripts → LLM scoring → CRM. Close the loop on which signals convert." },
            { phase: "QUARTER", title: "Compliance layer", body: "TCPA + FDCPA + state-level calling rules. Voice agent self-redirects on do-not-call signals." },
            { phase: "Q2", title: "Multi-source signal", body: "Beyond earnings — job postings, product launches, exec movements. Same engine, more triggers." },
            { phase: "Q3", title: "International", body: "EU + UK + APAC fintech earnings calls. Localized voice agents." },
          ].map((it) => (
            <div key={it.phase} className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 flex gap-4">
              <div className="w-1 bg-emerald-400 rounded shrink-0" />
              <div>
                <div className="text-[10px] font-mono font-bold tracking-widest text-[var(--muted)]">
                  {it.phase}
                </div>
                <div className="text-base font-semibold mt-1">{it.title}</div>
                <p className="mt-1 text-sm text-[var(--muted)] leading-relaxed">{it.body}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* SPONSOR / BUILT-ON WALL */}
      <Section eyebrow="07 · Built on" title="Pluggable voice, ingestion, and inference. Drop-in for the Callbook stack.">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
          <BuiltOnCard
            name="Callbook AI"
            tag="HOST"
            role="Calling platform"
            status="Wired · awaiting public dev API"
            color="emerald"
          />
          <BuiltOnCard
            name="KugelAudio"
            tag="YC S26"
            role="TTS partner"
            status="Wired · KUGEL_API_KEY ready"
            color="emerald"
          />
          <BuiltOnCard
            name="Nebius AI Studio"
            tag="SPONSOR"
            role="Open-model inference fallback"
            status="Wired · Llama 3.3 70B ready when NEBIUS_API_KEY set"
            color="emerald"
          />
          <BuiltOnCard
            name="Apify"
            tag="SPONSOR"
            role="Earnings-call ingestion"
            status="Connector wired · feeds the analyzer"
            color="cyan"
          />
          <BuiltOnCard
            name="Vapi"
            tag="LIVE"
            role="Calling fallback (powers today's demo)"
            status="Configured · placing live calls"
            color="cyan"
          />
          <BuiltOnCard
            name="Anthropic Claude"
            tag="LIVE"
            role="Primary analyzer (Haiku 4.5)"
            status="Configured · structured-JSON signal extraction"
            color="cyan"
          />
        </div>
        <p className="mt-6 text-center text-xs font-mono text-[var(--muted)]">
          Voice providers in <code className="text-emerald-300">lib/voice/</code> ·
          LLM providers in <code className="text-emerald-300">lib/llm/</code> ·
          Apify scraper at <code className="text-emerald-300">lib/scraper/apify.ts</code> —
          one env var swaps any layer.
        </p>
      </Section>

      {/* CTA / ASK */}
      <Section eyebrow="08 · Looking for" title="Design partners. Callbook collaboration. Feedback.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <AskCard
            title="Design-partner fintechs"
            body="3–5 fintech infrastructure vendors who want first crack at the outbound flow we just demoed."
          />
          <AskCard
            title="Callbook collaboration"
            body="Bundle Pipefeed signal-mining with Callbook&apos;s collections voice agent. Two-sided value."
          />
          <AskCard
            title="Hackathon judges"
            body="If this lands, point us at the most useful next person. We&apos;re here through Friday."
          />
        </div>
        <div className="mt-10 text-center">
          <Link
            href="/"
            className="inline-block bg-emerald-400 hover:bg-emerald-300 text-black font-semibold px-8 py-4 rounded-lg transition glow-accent"
          >
            Run the live demo →
          </Link>
          <div className="mt-4 text-xs text-[var(--muted)] font-mono">
            Or grab the deck at /deck/pipefeed-deck-callbook.pdf
          </div>
        </div>
      </Section>

      <footer className="border-t border-[var(--border)] py-8 mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap gap-3 justify-between items-center text-xs text-[var(--muted)] font-mono">
          <span>Pipefeed · Earnings calls → fintech pipeline · Callbook AI hackathon · Apr 30 2026</span>
          <span>Powered by Claude · Callbook AI</span>
        </div>
      </footer>
    </main>
  );
}

// ----------------------------------------------------------------------------
// Components
// ----------------------------------------------------------------------------

function Header() {
  return (
    <header className="border-b border-[var(--border)] sticky top-0 z-30 bg-[var(--background)]/80 backdrop-blur">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <PipefeedMark />
          <span className="font-mono font-bold tracking-[0.18em] text-sm group-hover:text-emerald-400 transition">
            PIPEFEED
          </span>
          <span className="hidden sm:inline text-xs text-[var(--muted)] ml-2 font-mono">
            / gtm
          </span>
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/" className="text-[var(--muted)] hover:text-white transition">
            App
          </Link>
          <Link href="/dashboard" className="text-[var(--muted)] hover:text-white transition">
            Dashboard
          </Link>
          <Link href="/gtm" className="text-emerald-400 font-medium">
            GTM
          </Link>
        </nav>
      </div>
    </header>
  );
}

function PipefeedMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden className="shrink-0">
      <rect width="28" height="28" rx="6" fill="#34D399" />
      <circle cx="14" cy="14" r="2.5" fill="#0A0A0A" />
      <circle cx="14" cy="14" r="5.5" fill="none" stroke="#0A0A0A" strokeWidth="1.2" opacity="0.4" />
      <circle cx="14" cy="14" r="9" fill="none" stroke="#0A0A0A" strokeWidth="1" opacity="0.18" />
    </svg>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-xs font-mono uppercase tracking-widest text-emerald-400">
      {children}
    </div>
  );
}

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="border-b border-[var(--border)] py-16">
      <div className="max-w-6xl mx-auto px-6">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight max-w-4xl leading-tight">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-4">
      <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)] mb-2">
        {label}
      </div>
      <div className={`text-2xl font-bold ${accent ? "text-emerald-400" : "text-white"}`}>
        {value}
      </div>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5">{children}</div>
  );
}

function CardLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
      {children}
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span className="text-emerald-400 shrink-0">▸</span>
      <span>{children}</span>
    </li>
  );
}

function StepCard({
  n,
  title,
  time,
  body,
}: {
  n: string;
  title: string;
  time: string;
  body: string;
}) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 flex flex-col">
      <div className="text-xs font-mono text-[var(--muted)] mb-3">{n}</div>
      <div className="text-sm font-mono font-bold tracking-widest text-emerald-400 mb-2">
        {title}
      </div>
      <p className="text-sm text-zinc-200 leading-relaxed flex-1">{body}</p>
      <div className="mt-4 pt-3 border-t border-[var(--border)] text-xs font-mono text-[var(--muted)] tracking-wider">
        {time}
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <tr className="border-b border-[var(--border)]/50 last:border-0">
      <td className="py-1.5">{k}</td>
      <td className="py-1.5 text-right font-mono text-zinc-300">{v}</td>
    </tr>
  );
}

function FunnelRow({
  label,
  sub,
  big,
  unit,
}: {
  label: string;
  sub: string;
  big: string;
  unit: string;
}) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-5 py-3 my-2 flex justify-between items-center border-l-4 border-l-emerald-400">
      <div>
        <div className="text-xs font-mono font-bold tracking-widest text-zinc-200">{label}</div>
        <div className="text-xs italic text-[var(--muted)] mt-0.5">{sub}</div>
      </div>
      <div className="text-right">
        <div className="text-2xl font-bold text-emerald-400">{big}</div>
        <div className="text-xs font-mono text-[var(--muted)]">{unit}</div>
      </div>
    </div>
  );
}

function CompetitorCard({
  who,
  what,
  edge,
}: {
  who: string;
  what: string;
  edge: string;
}) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5">
      <div className="text-sm font-bold text-zinc-200">{who}</div>
      <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed">{what}</p>
      <div className="mt-3 pt-3 border-t border-[var(--border)] flex gap-2">
        <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 shrink-0">
          OUR EDGE
        </span>
        <span className="text-sm text-emerald-200 leading-relaxed">{edge}</span>
      </div>
    </div>
  );
}

function BuiltOnCard({
  name,
  tag,
  role,
  status,
  color,
}: {
  name: string;
  tag: string;
  role: string;
  status: string;
  color: "emerald" | "cyan";
}) {
  const ring =
    color === "emerald"
      ? "border-emerald-500/30 bg-emerald-500/5"
      : "border-cyan-500/30 bg-cyan-500/5";
  const tagClr =
    color === "emerald"
      ? "text-emerald-300 bg-emerald-500/10 border-emerald-500/30"
      : "text-cyan-300 bg-cyan-500/10 border-cyan-500/30";
  return (
    <div className={`bg-[var(--surface)] border rounded-xl p-5 ${ring}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="text-base font-bold">{name}</div>
        <span
          className={`text-[9px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded border ${tagClr}`}
        >
          {tag}
        </span>
      </div>
      <div className="text-xs text-[var(--muted)] font-mono">{role}</div>
      <div className="mt-3 pt-3 border-t border-[var(--border)] text-xs text-zinc-300 leading-relaxed">
        {status}
      </div>
    </div>
  );
}

function AskCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="bg-[var(--surface)] border border-emerald-500/30 rounded-xl p-5">
      <div className="text-base font-semibold text-emerald-300">{title}</div>
      <p className="mt-2 text-sm text-zinc-300 leading-relaxed">{body}</p>
    </div>
  );
}

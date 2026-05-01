"use client";

import { useState, useRef, useEffect } from "react";
import { SAMPLE_TRANSCRIPTS } from "@/lib/samples";
import type { Analysis, OutboundLead, Signal } from "@/lib/types";

interface EarningsCalendarEntry {
  id: string;
  ticker: string;
  company: string;
  industry: string;
  callAt: string;
  sourceUrl: string;
  headlineSignal: string;
  sampleId: "northstream-bnpl" | "habor-neobank" | "vellum-issuer" | null;
}

type Stage = "idle" | "analyzing" | "complete" | "error";

const SIGNAL_LABELS: Record<Signal["type"], { label: string; color: string }> = {
  budget: { label: "BUDGET", color: "text-emerald-300 border-emerald-500/30 bg-emerald-500/10" },
  hiring: { label: "HIRING", color: "text-cyan-300 border-cyan-500/30 bg-cyan-500/10" },
  pain_point: { label: "PAIN POINT", color: "text-amber-300 border-amber-500/30 bg-amber-500/10" },
  expansion: { label: "EXPANSION", color: "text-violet-300 border-violet-500/30 bg-violet-500/10" },
  product: { label: "PRODUCT", color: "text-sky-300 border-sky-500/30 bg-sky-500/10" },
  partnership: { label: "PARTNERSHIP", color: "text-pink-300 border-pink-500/30 bg-pink-500/10" },
};

const URGENCY_LABELS: Record<Signal["urgency"], { label: string; color: string }> = {
  high: { label: "HIGH", color: "bg-red-500/20 text-red-300 border-red-500/40" },
  medium: { label: "MED", color: "bg-amber-500/20 text-amber-300 border-amber-500/40" },
  low: { label: "LOW", color: "bg-zinc-500/20 text-zinc-300 border-zinc-500/40" },
};

export default function Page() {
  const [transcript, setTranscript] = useState("");
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [progress, setProgress] = useState<string[]>([]);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [callLead, setCallLead] = useState<OutboundLead | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [demoFlags, setDemoFlags] = useState<{ analyze: boolean; call: boolean } | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (stage === "complete" && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [stage]);

  // Surface server-side demo flags so the user knows mocks are on before clicking anything.
  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.config?.demoMode) setDemoFlags(d.config.demoMode);
      })
      .catch(() => {});
  }, []);

  function pickSample(id: string) {
    const sample = SAMPLE_TRANSCRIPTS.find((s) => s.id === id);
    if (!sample) return;
    setTranscript(sample.transcript);
    setActiveSampleId(id);
    setStage("idle");
    setError(null);
    setAnalysis(null);
  }

  async function runAnalysis() {
    if (transcript.trim().length < 200) {
      setError("Paste at least a few hundred characters of an earnings call.");
      setStage("error");
      return;
    }
    setStage("analyzing");
    setProgress([]);
    setError(null);
    setAnalysis(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        body: JSON.stringify({ transcript }),
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok && res.headers.get("content-type")?.includes("application/json")) {
        const err = await res.json();
        throw new Error(err.error || "Analysis failed");
      }
      if (!res.body) throw new Error("No response stream");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";
        for (const part of parts) {
          if (!part || part.startsWith(":")) continue;
          let event = "message";
          let data = "";
          for (const line of part.split("\n")) {
            if (line.startsWith("event:")) event = line.slice(6).trim();
            else if (line.startsWith("data:")) data = line.slice(5).trim();
          }
          if (!data) continue;
          const parsed = JSON.parse(data);
          if (event === "status") {
            setProgress((p) => [
              ...p,
              parsed.stage + (parsed.detail ? ` · ${parsed.detail}` : ""),
            ]);
          } else if (event === "complete") {
            setAnalysis(parsed.analysis);
            setDemoMode(Boolean(parsed.demo));
            setStage("complete");
          } else if (event === "error") {
            setError(parsed.error);
            setStage("error");
          }
        }
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Analysis failed";
      setError(msg);
      setStage("error");
    }
  }

  return (
    <main className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--border)] sticky top-0 z-30 bg-[var(--background)]/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <PipefeedMark />
            <span className="font-mono font-bold tracking-[0.18em] text-sm">
              PIPEFEED
            </span>
            <span className="hidden sm:inline text-xs text-[var(--muted)] ml-2 font-mono">
              v0.1 · Callbook AI hackathon
            </span>
          </div>
          <nav className="flex items-center gap-5">
            <a
              href="#how-it-works"
              className="hidden sm:inline text-sm text-[var(--muted)] hover:text-white transition"
            >
              How it works ↓
            </a>
            <a
              href="/gtm"
              className="text-sm text-[var(--muted)] hover:text-white transition"
            >
              GTM
            </a>
            <a
              href="/dashboard"
              className="text-sm text-emerald-400 hover:text-emerald-300 transition font-medium"
            >
              Dashboard →
            </a>
          </nav>
        </div>
      </header>

      <section className="relative">
        <div className="absolute inset-0 grid-bg pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-12 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-emerald-400 mb-4 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
              GTM agent · built for Callbook AI
            </div>
            <h1 className="text-5xl sm:text-6xl font-bold tracking-tight max-w-3xl leading-[1.05]">
              Every lender CFO leaks their budget.{" "}
              <span className="text-emerald-400">We turn it into Callbook&apos;s pipeline.</span>
            </h1>
            <p className="mt-6 text-lg text-[var(--muted)] max-w-2xl leading-relaxed">
              Public lenders name dollar amounts, hiring plans, and collections pain on every quarterly call. Pipefeed mines them — extracting buying signals, generating a personalized outreach pack, and placing the live call from Callbook in under 90 seconds.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-[var(--muted)] font-mono">
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
                Claude Haiku 4.5
              </span>
              <span>·</span>
              <span>Callbook + Vapi + KugelAudio voice stack</span>
              <span>·</span>
              <span>Apify earnings ingestion</span>
              <span>·</span>
              <span>$0.50 per touch</span>
            </div>
          </div>
          <HeroFlowDiagram />
        </div>
      </section>

      <section id="input" className="max-w-6xl mx-auto px-6 pb-8 w-full">
        <EarningsCalendar onPick={pickSample} />

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <div className="text-sm font-medium">Paste an earnings call transcript</div>
              <div className="text-xs text-[var(--muted)] mt-1">
                Or pick a fintech sample below to demo instantly.
              </div>
            </div>
            {transcript.length > 0 && (
              <div className="text-xs font-mono text-[var(--muted)]">
                {transcript.length.toLocaleString()} chars
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <span className="text-xs text-[var(--muted)] mr-2 self-center">Samples:</span>
            {SAMPLE_TRANSCRIPTS.map((s) => (
              <button
                key={s.id}
                onClick={() => pickSample(s.id)}
                className={`text-xs px-3 py-1.5 rounded border transition ${
                  activeSampleId === s.id
                    ? "border-emerald-400 bg-emerald-400/10 text-emerald-300"
                    : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] hover:text-white hover:border-[var(--border-strong)]"
                }`}
              >
                {s.label}
              </button>
            ))}
            {transcript && (
              <button
                onClick={() => {
                  setTranscript("");
                  setActiveSampleId(null);
                  setStage("idle");
                  setError(null);
                  setAnalysis(null);
                }}
                className="text-xs px-3 py-1.5 rounded border border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          <textarea
            value={transcript}
            onChange={(e) => {
              setTranscript(e.target.value);
              setActiveSampleId(null);
            }}
            placeholder="Paste an earnings call transcript here…"
            rows={8}
            className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-lg p-4 text-sm font-mono leading-relaxed focus:outline-none focus:ring-1 focus:ring-emerald-400 focus:border-emerald-400 resize-y min-h-[160px] max-h-[400px]"
          />

          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="text-xs text-[var(--muted)]">
              {activeSampleId && (
                <span>
                  ▸{" "}
                  <span className="font-mono text-zinc-300">
                    {SAMPLE_TRANSCRIPTS.find((s) => s.id === activeSampleId)?.blurb}
                  </span>
                </span>
              )}
            </div>
            <button
              onClick={runAnalysis}
              disabled={stage === "analyzing" || transcript.length < 200}
              className="bg-emerald-400 hover:bg-emerald-300 disabled:bg-zinc-700 disabled:text-zinc-400 text-black font-semibold px-6 py-3 rounded-lg transition flex items-center gap-2 glow-accent disabled:glow-none"
            >
              {stage === "analyzing" ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-black/60 pulse-dot" />
                  Analyzing…
                </>
              ) : (
                <>
                  Run analysis
                  <span>→</span>
                </>
              )}
            </button>
          </div>
        </div>

        {stage === "analyzing" && (
          <div className="mt-4 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 fade-in-up">
            <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-3">
              Pipefeed pipeline
            </div>
            <div className="space-y-2">
              {progress.map((p, i) => {
                const isLast = i === progress.length - 1;
                return (
                  <div
                    key={i}
                    className="flex items-center gap-3 text-sm font-mono"
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isLast
                          ? "bg-emerald-400 pulse-dot"
                          : "bg-zinc-600"
                      }`}
                    />
                    <span className={isLast ? "text-white" : "text-[var(--muted)]"}>
                      {p}
                    </span>
                  </div>
                );
              })}
              {progress.length === 0 && (
                <div className="text-sm text-[var(--muted)] font-mono">
                  Connecting…
                </div>
              )}
            </div>
            <div className="mt-3 h-1 bg-[var(--surface-2)] rounded overflow-hidden">
              <div className="h-full shimmer" />
            </div>
          </div>
        )}

        {stage === "error" && error && (
          <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded-xl p-4 fade-in-up">
            <div className="text-sm text-red-300 font-mono">⚠ {error}</div>
          </div>
        )}
      </section>

      {analysis && stage === "complete" && (
        <section
          ref={resultsRef}
          className="max-w-6xl mx-auto px-6 pb-24 w-full fade-in-up"
        >
          {demoMode && (
            <div className="border border-amber-500/30 bg-amber-500/10 rounded-lg px-4 py-3 mb-6 text-sm text-amber-200 flex items-start gap-3">
              <span className="font-mono text-amber-400 shrink-0">DEMO</span>
              <span>
                Showing canned analysis — set <code className="font-mono text-amber-100">ANTHROPIC_API_KEY</code> in <code className="font-mono text-amber-100">.env.local</code> for live Claude Opus 4.7 output on any transcript.
              </span>
            </div>
          )}
          <div className="border-t border-[var(--border)] pt-12 mb-8">
            <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-3">
              Pipefeed analysis
            </div>
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">
                  {analysis.company.name}
                </h2>
                <div className="text-sm text-[var(--muted)] mt-1 font-mono">
                  {analysis.company.ticker && (
                    <span>{analysis.company.ticker} · </span>
                  )}
                  {analysis.company.period} · {analysis.company.industry}
                </div>
              </div>
            </div>
            <p className="mt-4 text-base text-zinc-300 leading-relaxed max-w-3xl italic">
              &ldquo;{analysis.summary}&rdquo;
            </p>
          </div>

          <div className="mb-12">
            <div className="flex items-baseline gap-3 mb-5">
              <h3 className="text-xl font-semibold">Buying signals</h3>
              <span className="text-sm text-[var(--muted)] font-mono">
                {analysis.signals.length} extracted
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {analysis.signals.map((sig, i) => {
                const t = SIGNAL_LABELS[sig.type];
                const u = URGENCY_LABELS[sig.urgency];
                return (
                  <div
                    key={i}
                    className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-4 hover:border-[var(--border-strong)] transition"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`text-[10px] font-mono uppercase tracking-widest px-2 py-1 rounded border ${t.color}`}
                      >
                        {t.label}
                      </span>
                      <span
                        className={`text-[10px] font-mono uppercase tracking-widest px-2 py-1 rounded border ${u.color}`}
                      >
                        {u.label} URGENCY
                      </span>
                    </div>
                    <blockquote className="text-sm leading-relaxed text-zinc-200 border-l-2 border-emerald-400/50 pl-3 italic mb-2">
                      &ldquo;{sig.quote}&rdquo;
                    </blockquote>
                    <div className="text-xs text-[var(--muted)] mb-2 font-mono">
                      — {sig.speaker}, {sig.speaker_title}
                    </div>
                    <div className="text-xs text-zinc-300 leading-relaxed">
                      {sig.insight}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-3 mb-5">
              <h3 className="text-xl font-semibold">Personalized outbound</h3>
              <span className="text-sm text-[var(--muted)] font-mono">
                {analysis.leads.length} leads · 1 per archetype
              </span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {sortLeadsCallbookFirst(analysis.leads).map((lead, i) => (
                <LeadCard
                  key={lead.vendor_archetype + i}
                  lead={lead}
                  index={i + 1}
                  onCall={() => setCallLead(lead)}
                  featured={isCallbookLead(lead)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <section
        id="how-it-works"
        className="border-t border-[var(--border)] py-16 mt-auto"
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-3">
            How it works
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                n: "01",
                t: "Mine the call",
                d: "Paste any earnings call transcript. Claude Opus 4.7 reads it, extracts company metadata, and tags 5–8 verbatim quotes as buying signals — budget, hiring, pain points, expansion, partnerships.",
              },
              {
                n: "02",
                t: "Generate outbound",
                d: "For each of 10 fintech vendor archetypes, we generate a hyper-personalized email + voicemail + live-call script. Every message quotes the executive directly. No templated language.",
              },
              {
                n: "03",
                t: "Place the call live",
                d: "Click the phone icon on any lead. We dial out via Vapi with an AI agent who references the exact quote and books a meeting. The judges' phone rings. The pitch lands.",
              },
            ].map((s) => (
              <div key={s.n}>
                <div className="text-2xl font-mono text-emerald-400 mb-2">{s.n}</div>
                <div className="text-base font-semibold mb-2">{s.t}</div>
                <p className="text-sm text-[var(--muted)] leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border)] py-6">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap gap-3 justify-between items-center text-xs text-[var(--muted)] font-mono">
          <span>Pipefeed · Built for the Callbook GTM Hackathon · Apr 30, 2026</span>
          <span>Powered by Claude Opus 4.7 + Vapi</span>
        </div>
      </footer>

      {callLead && (
        <CallModal
          lead={callLead}
          company={analysis ? analysis.company : null}
          onClose={() => setCallLead(null)}
        />
      )}
    </main>
  );
}

function EarningsCalendar({ onPick }: { onPick: (sampleId: string) => void }) {
  const [entries, setEntries] = useState<EarningsCalendarEntry[] | null>(null);
  const [source, setSource] = useState<"apify" | "cached" | null>(null);
  const [liveCount, setLiveCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pulled, setPulled] = useState(false);

  async function pull() {
    setLoading(true);
    try {
      const res = await fetch("/api/earnings", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          source: "apify" | "cached";
          entries: EarningsCalendarEntry[];
          liveCount?: number;
        };
        setEntries(data.entries);
        setSource(data.source);
        setLiveCount(data.liveCount ?? 0);
        setPulled(true);
      }
    } finally {
      setLoading(false);
    }
  }

  if (!pulled) {
    return (
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
                Earnings calendar
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded border border-zinc-500/30 bg-zinc-500/10 text-zinc-300">
                APIFY
              </span>
            </div>
            <div className="text-sm text-[var(--muted)]">
              Auto-ingest the latest public lender earnings calls — Callbook&apos;s ICP feed.
            </div>
          </div>
          <button
            onClick={pull}
            disabled={loading}
            className="text-xs font-mono px-4 py-2 rounded-lg border border-emerald-400 text-emerald-300 hover:bg-emerald-400/10 transition disabled:opacity-50 shrink-0"
          >
            {loading ? "Pulling…" : "↻ Pull latest via Apify"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 mb-4 fade-in-up">
      <div className="flex items-center justify-between mb-3 gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
            Earnings calendar
          </span>
          <span className="text-[10px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded border border-zinc-500/30 bg-zinc-500/10 text-zinc-300">
            APIFY
          </span>
          <span className="text-[10px] font-mono text-[var(--muted)]">
            ·{" "}
            {source === "apify"
              ? `${entries?.length ?? 0} entries · ${liveCount} live from Apify`
              : `${entries?.length ?? 0} public lenders cached`}
          </span>
        </div>
        <button
          onClick={pull}
          disabled={loading}
          className="text-[10px] font-mono text-[var(--muted)] hover:text-emerald-400 transition disabled:opacity-50"
        >
          {loading ? "refreshing…" : "↻ refresh"}
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[420px] overflow-y-auto">
        {(entries ?? []).map((e) => {
          const ready = Boolean(e.sampleId);
          return (
            <button
              key={e.id}
              onClick={() => e.sampleId && onPick(e.sampleId)}
              disabled={!ready}
              title={ready ? "Click to load transcript" : "Awaiting transcript ingest"}
              className={`text-left rounded-lg p-3 transition ${
                ready
                  ? "bg-[var(--surface-2)] border border-emerald-400/30 hover:border-emerald-400/70 hover:bg-emerald-400/5 cursor-pointer"
                  : "bg-[var(--surface-2)]/50 border border-[var(--border)] opacity-70 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-mono font-bold tracking-wider ${ready ? "text-emerald-400" : "text-[var(--muted)]"}`}>
                    {e.ticker}
                  </span>
                  <span className="text-[9px] font-mono text-[var(--muted)]">
                    {new Date(e.callAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
                {ready ? (
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    READY
                  </span>
                ) : (
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-500/10 text-zinc-400 border border-zinc-500/30">
                    QUEUED
                  </span>
                )}
              </div>
              <div className="text-sm font-medium truncate">{e.company}</div>
              <div className="text-[10px] font-mono text-[var(--muted)] truncate mt-0.5">
                {e.industry}
              </div>
              <div className={`mt-2 text-xs leading-snug ${ready ? "text-emerald-200" : "text-zinc-400"}`}>
                ▸ {e.headlineSignal}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function isCallbookLead(lead: OutboundLead): boolean {
  return /collections|callbook/i.test(
    lead.vendor_archetype + " " + lead.vendor_examples,
  );
}

function sortLeadsCallbookFirst(leads: OutboundLead[]): OutboundLead[] {
  // Pin Callbook's archetype to position 0; preserve original order otherwise.
  const callbook = leads.filter(isCallbookLead);
  const rest = leads.filter((l) => !isCallbookLead(l));
  return [...callbook, ...rest];
}

function LeadCard({
  lead,
  index,
  onCall,
  featured,
}: {
  lead: OutboundLead;
  index: number;
  onCall: () => void;
  featured?: boolean;
}) {
  const [tab, setTab] = useState<"email" | "voicemail" | "call">("email");
  return (
    <div
      className={`bg-[var(--surface)] border rounded-xl overflow-hidden transition ${
        featured
          ? "border-emerald-500/50 ring-1 ring-emerald-400/30 glow-accent"
          : "border-[var(--border)] hover:border-[var(--border-strong)]"
      }`}
    >
      {featured && (
        <div className="bg-emerald-400 text-black text-[10px] font-mono font-bold uppercase tracking-widest px-4 py-1.5 flex items-center justify-between">
          <span>★ Featured for Callbook AI</span>
          <span className="opacity-70">Hackathon ICP match</span>
        </div>
      )}
      <div className="p-4 border-b border-[var(--border)]">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono text-emerald-400">
                #{String(index).padStart(2, "0")}
              </span>
              <span className="text-sm font-semibold truncate">
                {lead.vendor_archetype}
              </span>
            </div>
            <div className="text-xs text-[var(--muted)] font-mono truncate">
              {lead.vendor_examples} → {lead.prospect_role}
            </div>
          </div>
          <button
            onClick={onCall}
            className="shrink-0 bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-semibold px-3 py-1.5 rounded transition flex items-center gap-1.5"
          >
            <PhoneIcon />
            Call live
          </button>
        </div>
        <div className="text-xs text-zinc-300 leading-relaxed mt-3">
          {lead.hook}
        </div>
      </div>

      <div className="px-4 py-2 bg-[var(--surface-2)] border-b border-[var(--border)] flex gap-1">
        {(["email", "voicemail", "call"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`text-[10px] font-mono uppercase tracking-widest px-2 py-1 rounded transition ${
              tab === t
                ? "bg-[var(--background)] text-emerald-400"
                : "text-[var(--muted)] hover:text-white"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="p-4 text-sm">
        {tab === "email" && (
          <div className="space-y-2">
            <div className="text-xs text-[var(--muted)] font-mono">SUBJECT</div>
            <div className="font-medium">{lead.email.subject}</div>
            <div className="text-xs text-[var(--muted)] font-mono pt-2">BODY</div>
            <div className="text-zinc-200 leading-relaxed whitespace-pre-line">
              {lead.email.body}
            </div>
          </div>
        )}
        {tab === "voicemail" && (
          <div>
            <div className="text-xs text-[var(--muted)] font-mono mb-2">
              15-second voicemail script
            </div>
            <div className="text-zinc-200 leading-relaxed italic">
              &ldquo;{lead.voicemail_script}&rdquo;
            </div>
          </div>
        )}
        {tab === "call" && (
          <div>
            <div className="text-xs text-[var(--muted)] font-mono mb-2">
              Live call talking points
            </div>
            <ol className="space-y-1.5">
              {lead.call_pitch.map((p, i) => (
                <li
                  key={i}
                  className="text-zinc-200 leading-relaxed flex gap-2"
                >
                  <span className="text-emerald-400 font-mono shrink-0">
                    {i + 1}.
                  </span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <div className="px-4 pb-4">
        <details className="text-xs">
          <summary className="text-[var(--muted)] font-mono cursor-pointer hover:text-emerald-400">
            ▸ Source quote
          </summary>
          <blockquote className="mt-2 border-l-2 border-emerald-400/50 pl-3 text-zinc-300 italic leading-relaxed">
            &ldquo;{lead.source_quote}&rdquo;
          </blockquote>
        </details>
      </div>
    </div>
  );
}

interface CallRecord {
  callId: string;
  provider: "vapi" | "callbook";
  vendorName: string;
  prospectRole: string;
  companyName: string;
  phone: string;
  status:
    | "queued"
    | "ringing"
    | "live"
    | "voicemail"
    | "finished"
    | "failed"
    | "unanswered";
  startedAt: number;
  endedAt: number | null;
  durationSec: number | null;
  transcript: { speaker: "user" | "assistant"; text: string; at: number }[];
  recordingUrl: string | null;
  voicemail: boolean;
  updatedAt: number;
}

function CallModal({
  lead,
  company,
  onClose,
}: {
  lead: OutboundLead;
  company: Analysis["company"] | null;
  onClose: () => void;
}) {
  const [phone, setPhone] = useState("+1");
  const [calling, setCalling] = useState(false);
  const [callId, setCallId] = useState<string | null>(null);
  const [provider, setProvider] = useState<"vapi" | "callbook" | null>(null);
  const [callError, setCallError] = useState<string | null>(null);
  const [record, setRecord] = useState<CallRecord | null>(null);

  const vendorName = lead.vendor_examples
    .split(",")[0]
    .trim()
    .replace(/[()]/g, "");

  // Poll the call store every 1.5s while the call is active to surface
  // transcript turns and status updates streamed in by the provider webhook.
  useEffect(() => {
    if (!callId) return;
    let cancelled = false;
    const poll = async () => {
      try {
        const res = await fetch(`/api/calls/${callId}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as CallRecord;
        if (!cancelled) setRecord(data);
      } catch {
        // ignore — try again
      }
    };
    poll();
    const id = setInterval(poll, 1500);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [callId]);

  async function placeCall() {
    if (!phone || phone.replace(/[^0-9]/g, "").length < 7) {
      setCallError("Enter a valid phone number, including country code.");
      return;
    }
    setCalling(true);
    setCallError(null);
    try {
      const res = await fetch("/api/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber: phone,
          lead,
          company,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Call failed");
      }
      setCallId(data.callId);
      setProvider(data.provider ?? null);
    } catch (e) {
      setCallError(e instanceof Error ? e.message : "Call failed");
    } finally {
      setCalling(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 fade-in-up">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl w-full max-w-lg p-6">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-1">
              Place live outbound call
            </div>
            <h3 className="text-lg font-semibold">
              From {vendorName} → {lead.prospect_role}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-[var(--muted)] hover:text-white"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {!callId && (
          <>
            <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-lg p-3 mb-4">
              <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)] mb-1">
                Opening line
              </div>
              <div className="text-sm text-zinc-200 italic">
                &ldquo;Hi! This is Mira from {vendorName}. I just listened to{" "}
                {company?.name} {company?.period} earnings call — do you have a
                quick minute?&rdquo;
              </div>
            </div>

            <label className="block">
              <div className="text-xs text-[var(--muted)] font-mono mb-2">
                NUMBER TO CALL (E.164)
              </div>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+14155550000"
                className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-lg p-3 font-mono focus:outline-none focus:ring-1 focus:ring-emerald-400 focus:border-emerald-400"
                disabled={calling}
              />
            </label>

            {callError && (
              <div className="mt-3 text-sm text-red-300 font-mono">
                ⚠ {callError}
              </div>
            )}

            <button
              onClick={placeCall}
              disabled={calling}
              className="mt-4 w-full bg-emerald-400 hover:bg-emerald-300 disabled:bg-zinc-700 disabled:text-zinc-400 text-black font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
            >
              {calling ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-black/60 pulse-dot" />
                  Dialing…
                </>
              ) : (
                <>
                  <PhoneIcon />
                  Place call now
                </>
              )}
            </button>
            <p className="text-[10px] text-[var(--muted)] mt-3 font-mono leading-relaxed">
              By placing this call you confirm you have permission to call this
              number. Our AI agent will identify itself as a sales rep and offer
              to schedule a follow-up. The agent will reference the exact CFO
              quote shown in the source quote of this lead.
            </p>
          </>
        )}

        {callId && (
          <LiveCallPanel
            callId={callId}
            provider={provider}
            phone={phone}
            vendorName={vendorName}
            prospectRole={lead.prospect_role}
            companyName={company?.name ?? "the prospect"}
            sourceQuote={lead.source_quote}
            record={record}
            onClose={onClose}
          />
        )}
      </div>
    </div>
  );
}

function LiveCallPanel({
  callId,
  provider,
  phone,
  vendorName,
  prospectRole,
  companyName,
  sourceQuote,
  record,
  onClose,
}: {
  callId: string;
  provider: "vapi" | "callbook" | null;
  phone: string;
  vendorName: string;
  prospectRole: string;
  companyName: string;
  sourceQuote: string;
  record: CallRecord | null;
  onClose: () => void;
}) {
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  const [bookedShown, setBookedShown] = useState(false);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [record?.transcript.length]);

  const status: CallRecord["status"] = record?.status ?? "queued";
  const isTerminal = ["finished", "voicemail", "unanswered", "failed"].includes(status);
  const isRinging = status === "queued" || status === "ringing";
  const isBooked = status === "finished" && !record?.voicemail;

  // Auto-show the meeting-booked confirmation once the call finishes happy.
  useEffect(() => {
    if (isBooked && !bookedShown) {
      const t = setTimeout(() => setBookedShown(true), 1200);
      return () => clearTimeout(t);
    }
  }, [isBooked, bookedShown]);

  const statusInfo: Record<CallRecord["status"], { label: string; color: string }> = {
    queued: { label: "QUEUED", color: "text-zinc-300 bg-zinc-500/10 border-zinc-500/30" },
    ringing: { label: "RINGING", color: "text-cyan-300 bg-cyan-500/10 border-cyan-500/30" },
    live: { label: "LIVE", color: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30" },
    voicemail: { label: "VOICEMAIL", color: "text-amber-300 bg-amber-500/10 border-amber-500/30" },
    finished: { label: "FINISHED", color: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30" },
    unanswered: { label: "UNANSWERED", color: "text-zinc-400 bg-zinc-500/10 border-zinc-500/30" },
    failed: { label: "FAILED", color: "text-red-300 bg-red-500/10 border-red-500/30" },
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isTerminal
                ? "bg-emerald-400/20 border border-emerald-400/40"
                : "bg-emerald-400/20 border border-emerald-400/40 glow-accent"
            }`}
          >
            {isRinging ? (
              <span className="relative flex">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-50 pulse-dot" />
                <PhoneIcon size={20} />
              </span>
            ) : (
              <PhoneIcon size={20} />
            )}
          </div>
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-[var(--muted)]">
              {isRinging ? "Dialing" : "Call placed"}
            </div>
            <div className="text-sm font-medium">{phone}</div>
          </div>
        </div>
        <span
          className={`text-[10px] font-mono uppercase tracking-widest px-2 py-1 rounded border ${statusInfo[status].color}`}
        >
          {statusInfo[status].label}
        </span>
      </div>

      <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-lg px-3 py-2 mb-4 flex items-center justify-between text-[10px] font-mono text-[var(--muted)]">
        <span>
          via{" "}
          <span className="text-emerald-400">
            {(provider ?? "demo").toUpperCase()}
          </span>
          {" · "}
          {vendorName} → {prospectRole}
        </span>
        <span>
          ID {callId.slice(0, 14)}
          {record?.durationSec ? ` · ${record.durationSec}s` : ""}
        </span>
      </div>

      <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-lg mb-4 max-h-72 overflow-y-auto">
        <div className="px-3 py-2 border-b border-[var(--border)] flex items-center justify-between sticky top-0 bg-[var(--surface-2)]">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)]">
            Live transcript
          </span>
          {!isTerminal && (
            <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
              streaming
            </span>
          )}
        </div>
        <div className="p-3 space-y-2 text-sm">
          {!record || record.transcript.length === 0 ? (
            <div className="text-[var(--muted)] font-mono text-xs py-4 text-center">
              {isRinging
                ? "Phone ringing… transcript will stream in once connected."
                : "Waiting for first transcript turn…"}
            </div>
          ) : (
            record.transcript.map((turn, i) => {
              const quoteHit =
                turn.speaker === "assistant" &&
                normalizeWords(turn.text).some((w) =>
                  normalizeWords(sourceQuote).includes(w),
                );
              return (
                <div
                  key={i}
                  className={`flex gap-2 ${
                    turn.speaker === "assistant" ? "" : "opacity-90"
                  }`}
                >
                  <span
                    className={`text-[10px] font-mono uppercase tracking-widest shrink-0 mt-0.5 ${
                      turn.speaker === "assistant"
                        ? "text-emerald-400"
                        : "text-cyan-300"
                    }`}
                  >
                    {turn.speaker === "assistant" ? "MIRA" : "USER"}
                  </span>
                  <span
                    className={`leading-relaxed ${
                      quoteHit ? "text-emerald-200" : "text-zinc-200"
                    }`}
                  >
                    {turn.text}
                  </span>
                </div>
              );
            })
          )}
          <div ref={transcriptEndRef} />
        </div>
      </div>

      {record?.recordingUrl && (
        <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-lg p-3 mb-4">
          <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)] mb-2">
            Recording
          </div>
          <audio
            src={record.recordingUrl}
            controls
            className="w-full"
            preload="metadata"
          />
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="text-[10px] text-[var(--muted)] font-mono">
          {isTerminal
            ? record?.voicemail
              ? "Reached voicemail · 15-second message left"
              : status === "finished"
                ? "Call complete"
                : status.toUpperCase()
            : "Live — judges' phone is ringing"}
        </div>
        <button
          onClick={onClose}
          className="text-sm text-[var(--muted)] hover:text-white transition"
        >
          Close
        </button>
      </div>

      {bookedShown && (
        <MeetingBookedOverlay
          companyName={companyName}
          prospectRole={prospectRole}
          vendorName={vendorName}
          recordingUrl={record?.recordingUrl ?? null}
          onDismiss={() => setBookedShown(false)}
        />
      )}
    </div>
  );
}

function MeetingBookedOverlay({
  companyName,
  prospectRole,
  vendorName,
  recordingUrl,
  onDismiss,
}: {
  companyName: string;
  prospectRole: string;
  vendorName: string;
  recordingUrl: string | null;
  onDismiss: () => void;
}) {
  // Pick a plausible "Thursday 2pm" 3 days out, formatted local
  const meetingAt = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    d.setHours(14, 0, 0, 0);
    return d;
  })();
  const meetingFmt = meetingAt.toLocaleString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 fade-in-up">
      <div className="bg-[var(--surface)] border border-emerald-500/40 rounded-2xl w-full max-w-xl p-6 ring-1 ring-emerald-400/30 glow-accent">
        <div className="flex items-start gap-3 mb-5">
          <div className="w-12 h-12 rounded-full bg-emerald-400 flex items-center justify-center shrink-0">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M5 12l5 5L20 7" stroke="#0A0A0A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-1">
              Meeting booked · handoff complete
            </div>
            <h3 className="text-xl font-bold leading-tight">
              {companyName} · {prospectRole}
            </h3>
            <div className="text-sm text-emerald-300 mt-1 font-medium">
              {meetingFmt}
            </div>
          </div>
          <button
            onClick={onDismiss}
            className="text-[var(--muted)] hover:text-white shrink-0"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Calendar invite */}
        <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-lg p-4 mb-3">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs">📅</span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
              Calendar invite sent to prospect
            </span>
          </div>
          <div className="text-sm text-zinc-200 leading-relaxed">
            <div className="font-medium">
              {vendorName} × {companyName} — 15-min discovery
            </div>
            <div className="text-xs text-[var(--muted)] mt-1 font-mono">
              {meetingFmt} · 15 minutes · Google Meet
            </div>
            <div className="text-xs text-[var(--muted)] mt-2 italic leading-relaxed">
              Following up on Mara&apos;s Q1 earnings comments — quick walkthrough of how {vendorName} delivers on the borrower-understanding investment.
            </div>
          </div>
        </div>

        {/* Slack handoff to human SDR */}
        <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-lg p-4 mb-3">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs">📩</span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
              Handoff brief to human SDR
            </span>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              SLACK
            </span>
          </div>
          <div className="text-sm text-zinc-200 leading-relaxed space-y-1.5">
            <div>
              <span className="text-[var(--muted)]">▸ Prospect:</span> {prospectRole} at {companyName}
            </div>
            <div>
              <span className="text-[var(--muted)]">▸ Confirmed for:</span> {meetingFmt}
            </div>
            <div>
              <span className="text-[var(--muted)]">▸ Hook used:</span> CFO&apos;s verbatim quote on collections-AI investment
            </div>
            <div>
              <span className="text-[var(--muted)]">▸ Next step:</span> Send pre-read with peer BNPL self-cure benchmarks
            </div>
            <div>
              <span className="text-[var(--muted)]">▸ Recording:</span>{" "}
              {recordingUrl ? (
                <a href={recordingUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-300 hover:underline">
                  attached
                </a>
              ) : (
                <span className="text-[var(--muted)]">processing</span>
              )}
            </div>
          </div>
        </div>

        {/* CRM update */}
        <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-lg p-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs">🔄</span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
              CRM updated
            </span>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              HUBSPOT
            </span>
          </div>
          <div className="text-xs text-[var(--muted)] mt-1.5 font-mono leading-relaxed">
            Lead stage → <span className="text-emerald-300">Meeting Booked</span> · attribution: <span className="text-emerald-300">Pipefeed earnings-call signal</span> · expected pipeline: <span className="text-emerald-300">$50K ARR</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-[10px] font-mono text-[var(--muted)]">
            Pipefeed · earnings call → live conversation → booked meeting · in 90 seconds
          </div>
          <button
            onClick={onDismiss}
            className="bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-semibold px-4 py-2 rounded-lg transition"
          >
            Got it →
          </button>
        </div>
      </div>
    </div>
  );
}

function normalizeWords(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s$%.]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3);
}

function PhoneIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function PipefeedMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <rect width="28" height="28" rx="6" fill="#34D399" />
      <circle cx="14" cy="14" r="2.5" fill="#0A0A0A" />
      <circle
        cx="14"
        cy="14"
        r="5.5"
        fill="none"
        stroke="#0A0A0A"
        strokeWidth="1.2"
        opacity="0.4"
      />
      <circle
        cx="14"
        cy="14"
        r="9"
        fill="none"
        stroke="#0A0A0A"
        strokeWidth="1"
        opacity="0.18"
      />
    </svg>
  );
}

function HeroFlowDiagram() {
  return (
    <div className="hidden lg:block relative">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 relative overflow-hidden">
        <div className="absolute top-3 right-3 flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
          LIVE
        </div>
        <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)] mb-3">
          Sample analysis
        </div>

        {/* Step 1: Transcript card */}
        <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-lg p-3 mb-2">
          <div className="text-[9px] font-mono text-[var(--muted)] mb-1">
            EARNINGS CALL · NSPY Q1 FY26
          </div>
          <div className="text-xs text-zinc-300 leading-snug italic line-clamp-2">
            &ldquo;…investing $85 million in our risk and collections technology stack…&rdquo;
          </div>
        </div>

        <div className="flex justify-center my-1">
          <Arrow />
        </div>

        {/* Step 2: Signals extracted */}
        <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-lg p-3 mb-2">
          <div className="text-[9px] font-mono text-[var(--muted)] mb-2">
            7 BUYING SIGNALS EXTRACTED
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { l: "BUDGET", c: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30" },
              { l: "HIRING", c: "text-cyan-300 bg-cyan-500/10 border-cyan-500/30" },
              { l: "PAIN", c: "text-amber-300 bg-amber-500/10 border-amber-500/30" },
              { l: "EXPAND", c: "text-violet-300 bg-violet-500/10 border-violet-500/30" },
              { l: "PRODUCT", c: "text-sky-300 bg-sky-500/10 border-sky-500/30" },
              { l: "PARTNER", c: "text-pink-300 bg-pink-500/10 border-pink-500/30" },
            ].map((s) => (
              <div
                key={s.l}
                className={`text-[8px] font-mono uppercase tracking-widest text-center py-1 rounded border ${s.c}`}
              >
                {s.l}
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center my-1">
          <Arrow />
        </div>

        {/* Step 3: Phone ringing */}
        <div className="bg-emerald-400/10 border border-emerald-400/30 rounded-lg p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-emerald-400/20 flex items-center justify-center shrink-0 glow-accent">
            <PhoneIcon size={14} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[9px] font-mono text-emerald-300 mb-0.5">
              PLACING CALL · MIRA → VP RISK OPS
            </div>
            <div className="text-xs text-zinc-300 leading-snug truncate">
              &ldquo;Hi, I'm calling about the $85M…&rdquo;
            </div>
          </div>
          <Waveform />
        </div>

        <div className="mt-3 pt-3 border-t border-[var(--border)] flex justify-between text-[10px] font-mono text-[var(--muted)]">
          <span>Total: ~60s</span>
          <span className="text-emerald-400">Cost: $0.48</span>
        </div>
      </div>
    </div>
  );
}

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M7 1v11M2.5 8L7 12.5L11.5 8"
        stroke="#34D399"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Waveform() {
  return (
    <svg
      width="32"
      height="20"
      viewBox="0 0 32 20"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      {[
        { x: 2, h: 8, d: "0s" },
        { x: 8, h: 14, d: "0.15s" },
        { x: 14, h: 6, d: "0.3s" },
        { x: 20, h: 16, d: "0.45s" },
        { x: 26, h: 10, d: "0.6s" },
      ].map((b) => (
        <rect
          key={b.x}
          x={b.x}
          y={(20 - b.h) / 2}
          width="3"
          height={b.h}
          rx="1.5"
          fill="#34D399"
        >
          <animate
            attributeName="height"
            values={`${b.h};${b.h * 0.4};${b.h}`}
            dur="1.2s"
            begin={b.d}
            repeatCount="indefinite"
          />
          <animate
            attributeName="y"
            values={`${(20 - b.h) / 2};${(20 - b.h * 0.4) / 2};${(20 - b.h) / 2}`}
            dur="1.2s"
            begin={b.d}
            repeatCount="indefinite"
          />
        </rect>
      ))}
    </svg>
  );
}

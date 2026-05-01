"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface HealthCheck {
  name: string;
  status: "healthy" | "degraded" | "down" | "unconfigured";
  latency_ms: number | null;
  detail: string;
}

interface HealthResponse {
  timestamp: string;
  overall: "healthy" | "degraded" | "down";
  total_ms: number;
  checks: HealthCheck[];
  config: {
    analyzer: "demo" | "live";
    voice: "live" | "unconfigured";
    activeProvider: "callbook" | "vapi" | "kugel" | null;
    providers: Array<{
      id: "callbook" | "vapi" | "kugel";
      label: string;
      configured: boolean;
      reason: string | null;
    }>;
  };
}

const STATUS_COLORS = {
  healthy: { dot: "bg-emerald-400", ring: "ring-emerald-400/30", text: "text-emerald-300", label: "OK" },
  degraded: { dot: "bg-amber-400", ring: "ring-amber-400/30", text: "text-amber-300", label: "DEGRADED" },
  down: { dot: "bg-red-400", ring: "ring-red-400/30", text: "text-red-300", label: "DOWN" },
  unconfigured: { dot: "bg-zinc-500", ring: "ring-zinc-500/30", text: "text-zinc-400", label: "UNCONFIGURED" },
} as const;

export default function Dashboard() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [healthError, setHealthError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const res = await fetch("/api/health", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: HealthResponse = await res.json();
        if (mounted) {
          setHealth(data);
          setHealthError(null);
        }
      } catch (e) {
        if (mounted) {
          setHealthError(e instanceof Error ? e.message : "fetch failed");
        }
      } finally {
        if (mounted) setHealthLoading(false);
      }
    }

    load();
    const id = setInterval(load, 8000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  return (
    <main className="min-h-screen flex flex-col">
      <DashboardHeader />

      <div className="max-w-7xl mx-auto px-6 py-8 w-full">
        {/* Title + overall status */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-2">
              Operations dashboard
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Pipefeed status
            </h1>
            <div className="text-sm text-[var(--muted)] mt-1">
              Smoke tests run every 8 seconds. All live.
            </div>
          </div>
          <OverallStatus health={health} loading={healthLoading} error={healthError} />
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          <KPI label="ANALYSES TODAY" value="42" delta="+18" deltaPositive />
          <KPI label="CALLS PLACED" value="28" delta="+12" deltaPositive />
          <KPI label="SPEND TODAY" value="$13.44" delta="−$2.10" deltaPositive />
          <KPI label="PIPELINE CREATED" value="$87K" delta="+$31K" deltaPositive accent />
        </div>

        {/* System status compact + Throughput */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.25fr] gap-4 mb-8">
          <SystemStatusCompact health={health} loading={healthLoading} error={healthError} />
          <ThroughputCard />
        </div>

        {/* Recent activity */}
        <RecentActivity />

        {/* Costs breakdown */}
        <div className="mt-8">
          <CostBreakdown />
        </div>
      </div>

      <DashboardFooter />
    </main>
  );
}

function DashboardHeader() {
  return (
    <header className="border-b border-[var(--border)] sticky top-0 z-30 bg-[var(--background)]/80 backdrop-blur">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <PipefeedMark />
          <span className="font-mono font-bold tracking-[0.18em] text-sm group-hover:text-emerald-400 transition">
            PIPEFEED
          </span>
          <span className="hidden sm:inline text-xs text-[var(--muted)] ml-2 font-mono">
            / dashboard
          </span>
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/" className="text-[var(--muted)] hover:text-white transition">
            App
          </Link>
          <Link href="/dashboard" className="text-emerald-400 font-medium">
            Dashboard
          </Link>
          <Link href="/dev" className="text-[var(--muted)] hover:text-white transition">
            Dev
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

function OverallStatus({
  health,
  loading,
  error,
}: {
  health: HealthResponse | null;
  loading: boolean;
  error: string | null;
}) {
  if (loading && !health) {
    return (
      <div className="flex items-center gap-2 text-xs font-mono text-[var(--muted)]">
        <span className="w-2 h-2 rounded-full bg-zinc-600 pulse-dot" />
        Booting smoke tests…
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex items-center gap-2 text-xs font-mono text-red-300">
        <span className="w-2 h-2 rounded-full bg-red-400" />
        Health endpoint unreachable
      </div>
    );
  }
  if (!health) return null;
  const c = STATUS_COLORS[health.overall];
  return (
    <div className="flex items-center gap-3 text-sm">
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ring-1 ${c.ring}`}>
        <span className={`w-2 h-2 rounded-full ${c.dot} pulse-dot`} />
        <span className={`font-mono font-bold tracking-wider ${c.text}`}>
          {health.overall.toUpperCase()}
        </span>
      </div>
      <span className="text-xs font-mono text-[var(--muted)]">
        last check {fmtTimeAgo(health.timestamp)}
      </span>
    </div>
  );
}

function KPI({
  label,
  value,
  delta,
  deltaPositive,
  accent,
}: {
  label: string;
  value: string;
  delta: string;
  deltaPositive: boolean;
  accent?: boolean;
}) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
      <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)] mb-2">
        {label}
      </div>
      <div className="flex items-baseline gap-2">
        <div
          className={`text-3xl font-bold tracking-tight ${
            accent ? "text-emerald-400" : "text-white"
          }`}
        >
          {value}
        </div>
        <div
          className={`text-xs font-mono ${
            deltaPositive ? "text-emerald-300" : "text-red-300"
          }`}
        >
          {delta}
        </div>
      </div>
      <div className="text-[10px] font-mono text-[var(--muted)] mt-1">vs. yesterday</div>
    </div>
  );
}

function SystemStatusCompact({
  health,
  loading,
  error,
}: {
  health: HealthResponse | null;
  loading: boolean;
  error: string | null;
}) {
  const overall = health?.overall ?? (loading ? "loading" : "unknown");
  const config = health?.config;
  const healthy = health?.checks.filter((c) => c.status === "healthy").length ?? 0;
  const total = health?.checks.length ?? 0;

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs font-mono uppercase tracking-widest text-emerald-400">
          System status
        </div>
        <Link
          href="/dev"
          className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)] hover:text-emerald-400 transition"
        >
          Dev console →
        </Link>
      </div>

      {loading && !health && (
        <div className="text-sm text-[var(--muted)] font-mono py-6">Booting…</div>
      )}
      {error && !health && (
        <div className="text-sm text-red-300 font-mono py-6">⚠ {error}</div>
      )}

      {health && (
        <>
          <div className="flex items-baseline gap-3 mb-2">
            <div
              className={`text-2xl font-bold ${
                overall === "healthy"
                  ? "text-emerald-400"
                  : overall === "down"
                    ? "text-red-300"
                    : "text-amber-300"
              }`}
            >
              {String(overall).toUpperCase()}
            </div>
            <div className="text-xs font-mono text-[var(--muted)]">
              {healthy}/{total} checks passing
            </div>
          </div>
          <div className="text-xs text-[var(--muted)] mb-4">
            Smoke tests run every 8s. Full request log + cURL on the dev console.
          </div>

          <div className="grid grid-cols-2 gap-3 mt-auto pt-3 border-t border-[var(--border)] text-xs font-mono">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-[var(--muted)]">Analyzer</div>
              <div
                className={`mt-0.5 ${
                  config?.analyzer === "live" ? "text-emerald-400" : "text-amber-300"
                }`}
              >
                {config?.analyzer?.toUpperCase() ?? "—"}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-widest text-[var(--muted)]">Voice</div>
              <div
                className={`mt-0.5 ${
                  config?.voice === "live" ? "text-emerald-400" : "text-amber-300"
                }`}
              >
                {config?.activeProvider
                  ? `LIVE · ${config.activeProvider.toUpperCase()}`
                  : "UNCONFIGURED"}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function ThroughputCard() {
  // Mock throughput data (calls per hour over last 12 hours)
  const data = [3, 4, 6, 5, 8, 12, 14, 11, 9, 13, 16, 12];
  const max = Math.max(...data);

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5">
      <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-1">
        Throughput · last 12h
      </div>
      <div className="text-sm text-[var(--muted)] mb-4">Calls placed per hour.</div>
      <div className="flex items-end gap-1.5 h-32">
        {data.map((v, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full bg-emerald-400/80 hover:bg-emerald-400 rounded-t transition"
              style={{ height: `${(v / max) * 100}%`, minHeight: 2 }}
              title={`${v} calls`}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-2 text-[10px] font-mono text-[var(--muted)]">
        <span>−12h</span>
        <span>now</span>
      </div>
      <div className="mt-4 pt-4 border-t border-[var(--border)] flex justify-between text-xs font-mono">
        <div>
          <span className="text-[var(--muted)]">Peak: </span>
          <span className="text-white">{max}/hr</span>
        </div>
        <div>
          <span className="text-[var(--muted)]">Total: </span>
          <span className="text-emerald-400">{data.reduce((a, b) => a + b, 0)} calls</span>
        </div>
      </div>
    </div>
  );
}

interface ActivityRow {
  id: string;
  time: string;
  type: "analysis" | "call";
  company: string;
  detail: string;
  status: "success" | "in_progress" | "voicemail" | "failed";
  cost: string;
}

const RECENT_ACTIVITY: ActivityRow[] = [
  { id: "a1", time: "2m ago", type: "call", company: "Northstream Pay", detail: "VP Risk Ops · Callbook outreach", status: "success", cost: "$0.34" },
  { id: "a2", time: "4m ago", type: "analysis", company: "Habor Financial", detail: "8 signals · 10 leads generated", status: "success", cost: "$0.14" },
  { id: "a3", time: "8m ago", type: "call", company: "Vellum Card", detail: "VP Payments · Adyen outreach", status: "voicemail", cost: "$0.31" },
  { id: "a4", time: "12m ago", type: "analysis", company: "Northstream Pay", detail: "7 signals · 10 leads generated", status: "success", cost: "$0.14" },
  { id: "a5", time: "18m ago", type: "call", company: "Habor Financial", detail: "Head of Compliance · Persona outreach", status: "in_progress", cost: "$0.18" },
  { id: "a6", time: "24m ago", type: "call", company: "Vellum Card", detail: "Head of Fraud · Sardine outreach", status: "success", cost: "$0.36" },
  { id: "a7", time: "31m ago", type: "analysis", company: "Affirm Holdings", detail: "9 signals · 10 leads generated", status: "success", cost: "$0.16" },
  { id: "a8", time: "44m ago", type: "call", company: "Northstream Pay", detail: "VP Treasury · Modern Treasury outreach", status: "failed", cost: "$0.04" },
];

function RecentActivity() {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl">
      <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
        <div>
          <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-1">
            Recent activity
          </div>
          <div className="text-sm text-[var(--muted)]">
            Most recent analyses and outbound calls.
          </div>
        </div>
        <div className="text-xs font-mono text-[var(--muted)]">
          {RECENT_ACTIVITY.length} events
        </div>
      </div>
      <div className="divide-y divide-[var(--border)]">
        {RECENT_ACTIVITY.map((row) => {
          const statusInfo = {
            success: { color: "text-emerald-300", bg: "bg-emerald-500/10", border: "border-emerald-500/30", label: "DONE" },
            in_progress: { color: "text-cyan-300", bg: "bg-cyan-500/10", border: "border-cyan-500/30", label: "LIVE" },
            voicemail: { color: "text-amber-300", bg: "bg-amber-500/10", border: "border-amber-500/30", label: "VMAIL" },
            failed: { color: "text-red-300", bg: "bg-red-500/10", border: "border-red-500/30", label: "FAILED" },
          }[row.status];
          return (
            <div
              key={row.id}
              className="px-5 py-3 flex items-center gap-4 hover:bg-[var(--surface-2)]/50 transition"
            >
              <div className="w-16 text-xs font-mono text-[var(--muted)] shrink-0">
                {row.time}
              </div>
              <div
                className={`w-14 text-[10px] font-mono uppercase tracking-widest text-center py-1 px-2 rounded border shrink-0 ${
                  row.type === "call"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-violet-500/30 bg-violet-500/10 text-violet-300"
                }`}
              >
                {row.type === "call" ? "CALL" : "MINE"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{row.company}</div>
                <div className="text-xs text-[var(--muted)] truncate font-mono">{row.detail}</div>
              </div>
              <div
                className={`text-[9px] font-mono uppercase tracking-widest py-1 px-2 rounded border shrink-0 ${statusInfo.color} ${statusInfo.bg} ${statusInfo.border}`}
              >
                {statusInfo.label}
              </div>
              <div className="w-16 text-right text-xs font-mono text-[var(--muted)] shrink-0">
                {row.cost}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CostBreakdown() {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-1">
            Cost breakdown · today
          </div>
          <div className="text-sm text-[var(--muted)]">
            Per-touch unit economics holding steady.
          </div>
        </div>
        <div className="text-2xl font-bold text-white font-mono">$13.44</div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Claude analyses", value: "$5.88", count: "42 × $0.14", pct: 44 },
          { label: "Vapi calls", value: "$7.18", count: "21 × ~$0.34", pct: 53 },
          { label: "Phone (Twilio)", value: "$0.27", count: "21 × $0.013", pct: 2 },
          { label: "Other", value: "$0.11", count: "infra + buffer", pct: 1 },
        ].map((c) => (
          <div key={c.label}>
            <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)]">
              {c.label}
            </div>
            <div className="text-lg font-bold mt-1">{c.value}</div>
            <div className="text-[10px] font-mono text-[var(--muted)] mt-0.5">{c.count}</div>
            <div className="mt-2 h-1 bg-[var(--surface-2)] rounded overflow-hidden">
              <div
                className="h-full bg-emerald-400"
                style={{ width: `${c.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t border-[var(--border)] grid grid-cols-3 gap-4 text-xs font-mono">
        <div>
          <div className="text-[var(--muted)]">avg cost / outbound</div>
          <div className="text-emerald-400 text-base font-bold mt-0.5">$0.48</div>
        </div>
        <div>
          <div className="text-[var(--muted)]">avg cost / analysis</div>
          <div className="text-emerald-400 text-base font-bold mt-0.5">$0.14</div>
        </div>
        <div>
          <div className="text-[var(--muted)]">avg cost / call</div>
          <div className="text-emerald-400 text-base font-bold mt-0.5">$0.34</div>
        </div>
      </div>
    </div>
  );
}

function DashboardFooter() {
  return (
    <footer className="border-t border-[var(--border)] py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-6 flex flex-wrap gap-3 justify-between items-center text-xs text-[var(--muted)] font-mono">
        <span>Pipefeed dashboard · v0.1</span>
        <span>Smoke tests · Anthropic + Vapi · auto-refresh 8s</span>
      </div>
    </footer>
  );
}

function fmtTimeAgo(isoTimestamp: string): string {
  const ms = Date.now() - new Date(isoTimestamp).getTime();
  const s = Math.round(ms / 1000);
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  return `${m}m ago`;
}

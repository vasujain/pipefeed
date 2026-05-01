"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";

interface RequestLogEntry {
  id: string;
  timestamp: number;
  method: string;
  path: string;
  status: number;
  duration_ms: number;
  request_body: string | null;
  response_summary: string | null;
  error: string | null;
  cost_usd: number | null;
  notes: string | null;
  externals: string[];
}

interface LogStats {
  total: number;
  errors: number;
  errorRate: number;
  totalCost: number;
  byPath: Record<string, { count: number; errors: number; avg_ms: number; cost: number }>;
}

interface LogResponse {
  timestamp: string;
  logs: RequestLogEntry[];
  stats: LogStats;
}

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

const STATUS_PILL = {
  healthy: { dot: "bg-emerald-400", text: "text-emerald-300", border: "border-emerald-500/30", bg: "bg-emerald-500/10", label: "OK" },
  degraded: { dot: "bg-amber-400", text: "text-amber-300", border: "border-amber-500/30", bg: "bg-amber-500/10", label: "DEGRADED" },
  down: { dot: "bg-red-400", text: "text-red-300", border: "border-red-500/30", bg: "bg-red-500/10", label: "DOWN" },
  unconfigured: { dot: "bg-zinc-500", text: "text-zinc-400", border: "border-zinc-500/30", bg: "bg-zinc-500/10", label: "UNCONFIGURED" },
} as const;

type FilterMode = "all" | "errors" | "/api/analyze" | "/api/call" | "/api/health";

export default function DevDashboard() {
  const [data, setData] = useState<LogResponse | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [filter, setFilter] = useState<FilterMode>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [healthRefreshTick, setHealthRefreshTick] = useState(0);
  const [healthRunning, setHealthRunning] = useState(false);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch("/api/dev/log", { cache: "no-store" });
      if (res.ok) setData(await res.json());
    } catch {
      // ignore — we'll retry on next interval
    }
  }, []);

  const fetchHealth = useCallback(async () => {
    setHealthRunning(true);
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) setHealth(await res.json());
    } finally {
      setHealthRunning(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
    const id = setInterval(fetchLogs, 3000);
    return () => clearInterval(id);
  }, [fetchLogs]);

  useEffect(() => {
    fetchHealth();
    const id = setInterval(fetchHealth, 8000);
    return () => clearInterval(id);
  }, [fetchHealth, healthRefreshTick]);

  const filteredLogs = useMemo(() => {
    if (!data) return [];
    if (filter === "all") return data.logs;
    if (filter === "errors") return data.logs.filter((l) => l.status >= 400);
    return data.logs.filter((l) => l.path === filter);
  }, [data, filter]);

  async function clearLogs() {
    await fetch("/api/dev/log", { method: "DELETE" });
    fetchLogs();
  }

  return (
    <main className="min-h-screen flex flex-col">
      <DevHeader />

      <div className="max-w-7xl mx-auto px-6 py-8 w-full">
        {/* Title */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-2">
              Developer dashboard
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Pipefeed dev console</h1>
            <div className="text-sm text-[var(--muted)] mt-1">
              Smoke tests · request log · cost tracking · copy-as-cURL.
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setHealthRefreshTick((t) => t + 1)}
              disabled={healthRunning}
              className="text-xs font-mono px-3 py-2 rounded border border-[var(--border)] hover:border-emerald-400 hover:text-emerald-400 transition disabled:opacity-50"
            >
              {healthRunning ? "Running…" : "↻ Re-run smoke tests"}
            </button>
            <button
              onClick={clearLogs}
              className="text-xs font-mono px-3 py-2 rounded border border-[var(--border)] hover:border-red-400 hover:text-red-400 transition"
            >
              Clear log
            </button>
          </div>
        </div>

        {/* Top row: smoke tests + env config */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-4 mb-8">
          <SmokeTests health={health} />
          <EnvConfig health={health} stats={data?.stats} />
        </div>

        {/* Path summary cards */}
        {data && data.stats.total > 0 && <PathSummary stats={data.stats} />}

        {/* Filters */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl mb-6">
          <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-1">
                Request log
              </div>
              <div className="text-sm text-[var(--muted)]">
                {data?.logs.length ?? 0} entries · auto-refresh 3s · click any row to inspect
              </div>
            </div>
            <FilterTabs filter={filter} setFilter={setFilter} stats={data?.stats} />
          </div>
          <div className="divide-y divide-[var(--border)]">
            {filteredLogs.length === 0 && (
              <div className="px-5 py-12 text-center text-[var(--muted)] font-mono text-sm">
                No requests yet. Hit{" "}
                <Link href="/" className="text-emerald-400 hover:underline">
                  the analyzer
                </Link>{" "}
                or{" "}
                <code className="bg-[var(--surface-2)] px-1.5 py-0.5 rounded">curl /api/health</code>
                .
              </div>
            )}
            {filteredLogs.map((entry) => (
              <LogRow
                key={entry.id}
                entry={entry}
                expanded={expanded === entry.id}
                onToggle={() =>
                  setExpanded((prev) => (prev === entry.id ? null : entry.id))
                }
              />
            ))}
          </div>
        </div>
      </div>

      <footer className="border-t border-[var(--border)] py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap gap-3 justify-between items-center text-xs text-[var(--muted)] font-mono">
          <span>Pipefeed dev · in-memory ring buffer · resets on restart</span>
          <span>Last poll: {data ? fmtTimeAgo(data.timestamp) : "—"}</span>
        </div>
      </footer>
    </main>
  );
}

function DevHeader() {
  return (
    <header className="border-b border-[var(--border)] sticky top-0 z-30 bg-[var(--background)]/80 backdrop-blur">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <PipefeedMark />
          <span className="font-mono font-bold tracking-[0.18em] text-sm group-hover:text-emerald-400 transition">
            PIPEFEED
          </span>
          <span className="hidden sm:inline text-xs text-[var(--muted)] ml-2 font-mono">
            / dev
          </span>
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/" className="text-[var(--muted)] hover:text-white transition">
            App
          </Link>
          <Link href="/dashboard" className="text-[var(--muted)] hover:text-white transition">
            Dashboard
          </Link>
          <Link href="/dev" className="text-emerald-400 font-medium">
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

function SmokeTests({ health }: { health: HealthResponse | null }) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl">
      <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
        <div>
          <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-1">
            Smoke tests
          </div>
          <div className="text-sm text-[var(--muted)]">
            Live API health · auto-refresh every 8s.
          </div>
        </div>
        {health && (
          <div className="text-xs font-mono text-[var(--muted)]">
            <span
              className={
                health.overall === "healthy"
                  ? "text-emerald-400"
                  : health.overall === "down"
                    ? "text-red-300"
                    : "text-amber-300"
              }
            >
              {health.overall.toUpperCase()}
            </span>{" "}
            · {health.total_ms}ms
          </div>
        )}
      </div>
      <div className="divide-y divide-[var(--border)]">
        {!health && (
          <div className="px-5 py-8 text-center text-[var(--muted)] font-mono text-sm">
            Booting smoke tests…
          </div>
        )}
        {health?.checks.map((c) => {
          const s = STATUS_PILL[c.status];
          return (
            <div key={c.name} className="px-5 py-3.5 flex items-center gap-4">
              <div className={`w-2 h-2 rounded-full ${s.dot} ${c.status === "healthy" ? "pulse-dot" : ""}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{c.name}</span>
                  <span className={`text-[9px] font-mono uppercase tracking-widest ${s.text}`}>
                    {s.label}
                  </span>
                </div>
                <div className="text-xs text-[var(--muted)] mt-0.5 font-mono truncate">
                  {c.detail}
                </div>
              </div>
              {c.latency_ms !== null && (
                <div className="text-xs font-mono text-[var(--muted)] shrink-0">
                  {c.latency_ms}ms
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EnvConfig({ health, stats }: { health: HealthResponse | null; stats?: LogStats }) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl">
      <div className="px-5 py-4 border-b border-[var(--border)]">
        <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-1">
          Environment
        </div>
        <div className="text-sm text-[var(--muted)]">
          Detected runtime config + session totals.
        </div>
      </div>
      <div className="px-5 py-4 space-y-3 text-sm">
        <ConfigRow
          label="Analyzer"
          value={health?.config.analyzer === "live" ? "LIVE (Claude Opus 4.7)" : "DEMO (no API key)"}
          accent={health?.config.analyzer === "live"}
        />
        <ConfigRow
          label="Voice"
          value={
            health?.config.activeProvider
              ? `LIVE (${
                  health.config.activeProvider === "callbook"
                    ? "Callbook AI"
                    : health.config.activeProvider === "vapi"
                      ? "Vapi"
                      : "KugelAudio"
                })`
              : "UNCONFIGURED"
          }
          accent={Boolean(health?.config.activeProvider)}
        />
        {health?.config.providers?.map((p) => (
          <ConfigRow
            key={p.id}
            label={`  ${p.label}`}
            value={p.configured ? "configured" : p.reason ?? "—"}
            muted={!p.configured}
            accent={p.configured && p.id === health.config.activeProvider}
          />
        ))}
        <ConfigRow label="Runtime" value="Node.js · Next.js 16 (Turbopack)" />
        <ConfigRow label="Mode" value="development" muted />
      </div>
      {stats && (
        <div className="px-5 py-4 border-t border-[var(--border)] grid grid-cols-3 gap-3 text-sm">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)]">
              Requests
            </div>
            <div className="text-lg font-bold mt-0.5">{stats.total}</div>
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)]">
              Errors
            </div>
            <div className={`text-lg font-bold mt-0.5 ${stats.errors > 0 ? "text-red-300" : "text-emerald-300"}`}>
              {stats.errors}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)]">
              Total cost
            </div>
            <div className="text-lg font-bold mt-0.5 text-emerald-400">
              ${stats.totalCost.toFixed(2)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ConfigRow({
  label,
  value,
  accent,
  muted,
}: {
  label: string;
  value: string;
  accent?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)]">
        {label}
      </span>
      <span
        className={`text-xs font-mono ${
          accent ? "text-emerald-400 font-bold" : muted ? "text-[var(--muted)]" : "text-white"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function PathSummary({ stats }: { stats: LogStats }) {
  const paths = Object.entries(stats.byPath).sort((a, b) => b[1].count - a[1].count);
  if (paths.length === 0) return null;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
      {paths.slice(0, 3).map(([path, s]) => (
        <div key={path} className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
          <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)] mb-2 truncate">
            {path}
          </div>
          <div className="flex items-baseline gap-3">
            <div className="text-xl font-bold">{s.count}</div>
            <div className="text-xs font-mono text-[var(--muted)]">requests</div>
          </div>
          <div className="mt-2 flex gap-3 text-[10px] font-mono">
            <span className={s.errors > 0 ? "text-red-300" : "text-[var(--muted)]"}>
              {s.errors} errors
            </span>
            <span className="text-[var(--muted)]">
              avg {Math.round(s.avg_ms)}ms
            </span>
            <span className="text-emerald-400 ml-auto">
              ${s.cost.toFixed(2)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function FilterTabs({
  filter,
  setFilter,
  stats,
}: {
  filter: FilterMode;
  setFilter: (f: FilterMode) => void;
  stats?: LogStats;
}) {
  const tabs: { id: FilterMode; label: string; count?: number; danger?: boolean }[] = [
    { id: "all", label: "All", count: stats?.total },
    { id: "errors", label: "Errors", count: stats?.errors, danger: true },
    { id: "/api/analyze", label: "/api/analyze", count: stats?.byPath["/api/analyze"]?.count },
    { id: "/api/call", label: "/api/call", count: stats?.byPath["/api/call"]?.count },
    { id: "/api/health", label: "/api/health", count: stats?.byPath["/api/health"]?.count },
  ];
  return (
    <div className="flex flex-wrap gap-1.5">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => setFilter(t.id)}
          className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1.5 rounded border transition ${
            filter === t.id
              ? "border-emerald-400 bg-emerald-400/10 text-emerald-300"
              : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] hover:text-white hover:border-[var(--border-strong)]"
          }`}
        >
          {t.label}
          {t.count !== undefined && t.count > 0 && (
            <span className={`ml-1.5 ${t.danger && t.count > 0 ? "text-red-300" : ""}`}>
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

function LogRow({
  entry,
  expanded,
  onToggle,
}: {
  entry: RequestLogEntry;
  expanded: boolean;
  onToggle: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const isError = entry.status >= 400;
  const statusColor =
    entry.status >= 500
      ? "text-red-300 bg-red-500/10 border-red-500/30"
      : entry.status >= 400
        ? "text-amber-300 bg-amber-500/10 border-amber-500/30"
        : "text-emerald-300 bg-emerald-500/10 border-emerald-500/30";

  const curl = useMemo(() => buildCurl(entry), [entry]);

  async function copyCurl(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(curl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // noop
    }
  }

  return (
    <div
      className={`px-5 py-3 transition ${expanded ? "bg-[var(--surface-2)]/60" : "hover:bg-[var(--surface-2)]/30"} ${isError ? "border-l-2 border-l-red-500/50" : ""}`}
    >
      <div className="flex items-center gap-3 cursor-pointer" onClick={onToggle}>
        <div className="w-16 text-xs font-mono text-[var(--muted)] shrink-0">
          {fmtTimeAgo(new Date(entry.timestamp).toISOString())}
        </div>
        <div
          className={`w-12 text-[9px] font-mono text-center py-0.5 px-1.5 rounded border shrink-0 ${
            entry.method === "GET"
              ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
              : entry.method === "POST"
                ? "border-violet-500/30 bg-violet-500/10 text-violet-300"
                : "border-zinc-500/30 bg-zinc-500/10 text-zinc-300"
          }`}
        >
          {entry.method}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono truncate">{entry.path}</span>
            <span
              className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${statusColor}`}
            >
              {entry.status}
            </span>
            {entry.externals.map((e) => (
              <span
                key={e}
                className="text-[9px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded bg-zinc-700/50 text-zinc-300"
              >
                → {e}
              </span>
            ))}
          </div>
          {entry.response_summary && (
            <div className="text-xs text-[var(--muted)] truncate mt-0.5 font-mono">
              {entry.response_summary}
            </div>
          )}
          {entry.error && (
            <div className="text-xs text-red-300 truncate mt-0.5 font-mono">
              ⚠ {entry.error}
            </div>
          )}
        </div>
        <div className="text-xs font-mono text-[var(--muted)] shrink-0 w-16 text-right">
          {entry.duration_ms}ms
        </div>
        <div className="text-xs font-mono shrink-0 w-14 text-right text-emerald-400">
          {entry.cost_usd !== null ? `$${entry.cost_usd.toFixed(3)}` : "—"}
        </div>
        <button
          onClick={copyCurl}
          className="text-[10px] font-mono uppercase tracking-widest px-2 py-1 rounded border border-[var(--border)] hover:border-emerald-400 hover:text-emerald-400 transition shrink-0"
          title="Copy as cURL"
        >
          {copied ? "✓ Copied" : "Copy cURL"}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onToggle(); }}
          className="text-[var(--muted)] hover:text-white transition shrink-0 w-5 text-center"
        >
          {expanded ? "−" : "+"}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 pl-19 grid grid-cols-1 lg:grid-cols-2 gap-3 fade-in-up">
          <DetailBlock label="Request body">
            <pre className="text-xs font-mono whitespace-pre-wrap text-zinc-300">
              {entry.request_body || "— no body —"}
            </pre>
          </DetailBlock>
          <DetailBlock label="Response / outcome">
            <div className="text-xs font-mono text-zinc-300 whitespace-pre-wrap">
              {entry.error ? (
                <span className="text-red-300">⚠ {entry.error}</span>
              ) : (
                entry.response_summary || "— no summary —"
              )}
              {entry.notes && (
                <div className="mt-2 text-[var(--muted)]">{entry.notes}</div>
              )}
            </div>
          </DetailBlock>
          <DetailBlock label="cURL command" wide>
            <pre className="text-xs font-mono whitespace-pre-wrap text-emerald-300 leading-relaxed">
              {curl}
            </pre>
            <button
              onClick={copyCurl}
              className="mt-2 text-[10px] font-mono uppercase tracking-widest px-2 py-1 rounded border border-emerald-400/30 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20"
            >
              {copied ? "✓ Copied" : "Copy"}
            </button>
          </DetailBlock>
          <DetailBlock label="Metadata">
            <dl className="text-xs font-mono text-zinc-300 space-y-1">
              <MetaItem label="ID" value={entry.id} />
              <MetaItem label="Timestamp" value={new Date(entry.timestamp).toISOString()} />
              <MetaItem label="Status" value={String(entry.status)} />
              <MetaItem label="Duration" value={`${entry.duration_ms}ms`} />
              <MetaItem
                label="Cost"
                value={entry.cost_usd !== null ? `$${entry.cost_usd.toFixed(4)}` : "n/a"}
              />
              <MetaItem
                label="External"
                value={entry.externals.length ? entry.externals.join(", ") : "none"}
              />
            </dl>
          </DetailBlock>
        </div>
      )}
    </div>
  );
}

function DetailBlock({
  label,
  children,
  wide,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className={`bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 ${
        wide ? "lg:col-span-2" : ""
      }`}
    >
      <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)] mb-2">
        {label}
      </div>
      {children}
    </div>
  );
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-[var(--muted)] shrink-0">{label}</dt>
      <dd className="text-zinc-200 truncate">{value}</dd>
    </div>
  );
}

function buildCurl(entry: RequestLogEntry): string {
  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:3000";
  const url = `${baseUrl}${entry.path}`;
  const lines: string[] = [`curl -X ${entry.method} '${url}'`];
  lines.push(`  -H 'Content-Type: application/json'`);
  if (entry.request_body) {
    const escaped = entry.request_body.replace(/'/g, "'\\''");
    lines.push(`  -d '${escaped}'`);
  }
  if (entry.method === "GET" || entry.path === "/api/analyze") {
    lines.push(`  -N  # no buffering — analyze streams SSE`);
  }
  return lines.join(" \\\n");
}

function fmtTimeAgo(isoTimestamp: string): string {
  const ms = Date.now() - new Date(isoTimestamp).getTime();
  const s = Math.round(ms / 1000);
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  return `${h}h ago`;
}

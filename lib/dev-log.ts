/**
 * Request log for the developer dashboard.
 *
 * Persists to Upstash KV when configured (so logs survive across Vercel's
 * serverless invocations). Falls back to an in-memory ring buffer for local
 * dev without a KV store.
 *
 * All exported functions are async — callers should await them.
 */

import { isKvConfigured, kvDel, kvLpush, kvLrange, kvLtrim } from "./kv";

export interface RequestLogEntry {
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
  /** Names of external services this request hit (e.g. "anthropic", "vapi"). */
  externals: string[];
}

const MAX = 200;
const KEY = "pipefeed:reqlog";

// In-memory fallback (used when KV isn't configured)
let memLogs: RequestLogEntry[] = [];

export async function logRequest(
  entry: Omit<RequestLogEntry, "id" | "timestamp">,
): Promise<RequestLogEntry> {
  const full: RequestLogEntry = {
    id: `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
    ...entry,
  };
  if (isKvConfigured()) {
    try {
      await kvLpush(KEY, full);
      // Keep only the most recent MAX entries.
      await kvLtrim(KEY, 0, MAX - 1);
    } catch (e) {
      // Don't let log failures break the request — log to console + memory.
      console.error("dev-log KV write failed:", e);
      memLogs.unshift(full);
      if (memLogs.length > MAX) memLogs = memLogs.slice(0, MAX);
    }
  } else {
    memLogs.unshift(full);
    if (memLogs.length > MAX) memLogs = memLogs.slice(0, MAX);
  }
  return full;
}

export async function getLogs(): Promise<RequestLogEntry[]> {
  if (isKvConfigured()) {
    try {
      return await kvLrange<RequestLogEntry>(KEY, 0, MAX - 1);
    } catch (e) {
      console.error("dev-log KV read failed:", e);
      return [...memLogs];
    }
  }
  return [...memLogs];
}

export async function clearLogs(): Promise<void> {
  if (isKvConfigured()) {
    try {
      await kvDel(KEY);
    } catch (e) {
      console.error("dev-log KV clear failed:", e);
    }
  }
  memLogs = [];
}

export async function getStats(): Promise<{
  total: number;
  errors: number;
  errorRate: number;
  totalCost: number;
  byPath: Record<string, { count: number; errors: number; avg_ms: number; cost: number }>;
}> {
  const logs = await getLogs();
  const total = logs.length;
  const errors = logs.filter((l) => l.status >= 400).length;
  const totalCost = logs.reduce((sum, l) => sum + (l.cost_usd ?? 0), 0);
  const byPath: Record<string, { count: number; errors: number; avg_ms: number; cost: number }> = {};
  for (const l of logs) {
    if (!byPath[l.path]) byPath[l.path] = { count: 0, errors: 0, avg_ms: 0, cost: 0 };
    const e = byPath[l.path];
    e.count += 1;
    if (l.status >= 400) e.errors += 1;
    e.avg_ms = (e.avg_ms * (e.count - 1) + l.duration_ms) / e.count;
    e.cost += l.cost_usd ?? 0;
  }
  return { total, errors, errorRate: total ? errors / total : 0, totalCost, byPath };
}

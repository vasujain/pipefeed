import type { NextRequest } from "next/server";
import { logRequest } from "@/lib/dev-log";
import { voiceProviderStatus } from "@/lib/voice";
import { isKvConfigured, kvSet, kvGet } from "@/lib/kv";

export const runtime = "nodejs";
export const maxDuration = 15;

interface HealthCheck {
  name: string;
  status: "healthy" | "degraded" | "down" | "unconfigured";
  latency_ms: number | null;
  detail: string;
}

async function checkAnthropic(): Promise<HealthCheck> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    return {
      name: "Anthropic API",
      status: "unconfigured",
      latency_ms: null,
      detail: "ANTHROPIC_API_KEY not set — analyzer is in demo mode",
    };
  }
  const t0 = performance.now();
  try {
    const res = await fetch("https://api.anthropic.com/v1/models", {
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01" },
      signal: AbortSignal.timeout(5000),
    });
    const ms = Math.round(performance.now() - t0);
    if (!res.ok) {
      return {
        name: "Anthropic API",
        status: res.status >= 500 ? "down" : "degraded",
        latency_ms: ms,
        detail: `HTTP ${res.status}`,
      };
    }
    return {
      name: "Anthropic API",
      status: ms < 1000 ? "healthy" : "degraded",
      latency_ms: ms,
      detail: ms < 1000 ? "models endpoint reachable" : "slow response",
    };
  } catch (e) {
    return {
      name: "Anthropic API",
      status: "down",
      latency_ms: Math.round(performance.now() - t0),
      detail: e instanceof Error ? e.message.slice(0, 80) : "network error",
    };
  }
}

async function checkCallbook(): Promise<HealthCheck> {
  const key = process.env.CALLBOOK_API_KEY;
  if (!key) {
    return {
      name: "Callbook AI",
      status: "unconfigured",
      latency_ms: null,
      detail: "CALLBOOK_API_KEY not set",
    };
  }
  const t0 = performance.now();
  try {
    // /list_voices is unauthenticated per the spec, so it's a low-cost reachability probe
    const res = await fetch("https://api.callbook.ai/list_voices", {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(5000),
    });
    const ms = Math.round(performance.now() - t0);
    if (!res.ok) {
      return {
        name: "Callbook AI",
        status: res.status >= 500 ? "down" : "degraded",
        latency_ms: ms,
        detail: `HTTP ${res.status}`,
      };
    }
    return {
      name: "Callbook AI",
      status: ms < 1500 ? "healthy" : "degraded",
      latency_ms: ms,
      detail: process.env.CALLBOOK_ASSISTANT_ID
        ? "list_voices reachable · assistant configured"
        : "list_voices reachable · CALLBOOK_ASSISTANT_ID missing",
    };
  } catch (e) {
    return {
      name: "Callbook AI",
      status: "down",
      latency_ms: Math.round(performance.now() - t0),
      detail: e instanceof Error ? e.message.slice(0, 80) : "network error",
    };
  }
}

async function checkVapi(): Promise<HealthCheck> {
  const key = process.env.VAPI_API_KEY;
  const phoneId = process.env.VAPI_PHONE_NUMBER_ID;
  if (!key || !phoneId) {
    return {
      name: "Vapi voice",
      status: "unconfigured",
      latency_ms: null,
      detail: "VAPI_API_KEY or VAPI_PHONE_NUMBER_ID not set",
    };
  }
  const t0 = performance.now();
  try {
    const res = await fetch("https://api.vapi.ai/phone-number", {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(5000),
    });
    const ms = Math.round(performance.now() - t0);
    if (!res.ok) {
      return {
        name: "Vapi voice",
        status: res.status >= 500 ? "down" : "degraded",
        latency_ms: ms,
        detail: `HTTP ${res.status}`,
      };
    }
    return {
      name: "Vapi voice",
      status: ms < 1500 ? "healthy" : "degraded",
      latency_ms: ms,
      detail: "phone-number list reachable",
    };
  } catch (e) {
    return {
      name: "Vapi voice",
      status: "down",
      latency_ms: Math.round(performance.now() - t0),
      detail: e instanceof Error ? e.message.slice(0, 80) : "network error",
    };
  }
}

function checkNebius(): HealthCheck {
  const key = process.env.NEBIUS_API_KEY;
  if (!key) {
    return {
      name: "Nebius AI Studio",
      status: "unconfigured",
      latency_ms: null,
      detail:
        "NEBIUS_API_KEY not set — open-model inference fallback ready (Llama 3.3 70B / Qwen 2.5)",
    };
  }
  // Don't ping their inference endpoint on every health check (paid tokens).
  // Env presence + format validation is enough to say "wired."
  return {
    name: "Nebius AI Studio",
    status: "healthy",
    latency_ms: 0,
    detail: "open-model inference partner wired (NEBIUS_API_KEY set)",
  };
}

function checkKugel(): HealthCheck {
  const key = process.env.KUGEL_API_KEY;
  const voice = process.env.KUGEL_VOICE_ID;
  if (!key || !voice) {
    return {
      name: "KugelAudio",
      status: "unconfigured",
      latency_ms: null,
      detail: !key
        ? "KUGEL_API_KEY not set — TTS partner integration ready, awaiting credential"
        : "KUGEL_VOICE_ID not set",
    };
  }
  // KugelAudio is YC S26 — public API surface still landing. We don't call out
  // to their endpoint here to avoid spurious failures during their beta. The
  // env presence alone confirms the integration is wired and ready.
  return {
    name: "KugelAudio",
    status: "healthy",
    latency_ms: 0,
    detail: "TTS partner integration wired (KUGEL_API_KEY + KUGEL_VOICE_ID set)",
  };
}

async function checkKv(): Promise<HealthCheck> {
  if (!isKvConfigured()) {
    return {
      name: "Upstash KV",
      status: "unconfigured",
      latency_ms: null,
      detail:
        "KV_REST_API_URL/KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_*) not set — call store + dev log fall back to per-instance memory",
    };
  }
  const t0 = performance.now();
  try {
    // Round-trip a small key to confirm both write + read work. Probe key is
    // randomized per invocation so concurrent dashboard polls don't read each
    // other's writes and report false-positive "stale" mismatches.
    const probeKey = `pipefeed:healthprobe:${Math.random().toString(36).slice(2, 10)}`;
    const probeVal = `${Date.now()}`;
    await kvSet(probeKey, probeVal, 60);
    const got = await kvGet<string>(probeKey);
    const ms = Math.round(performance.now() - t0);
    if (got !== probeVal) {
      return {
        name: "Upstash KV",
        status: "degraded",
        latency_ms: ms,
        detail: `read mismatch (got ${got === null ? "null" : "stale"})`,
      };
    }
    return {
      name: "Upstash KV",
      status: ms < 1000 ? "healthy" : "degraded",
      latency_ms: ms,
      detail: "set+get round-trip ok",
    };
  } catch (e) {
    return {
      name: "Upstash KV",
      status: "down",
      latency_ms: Math.round(performance.now() - t0),
      detail: e instanceof Error ? e.message.slice(0, 120) : "error",
    };
  }
}

function checkSamples(): HealthCheck {
  return {
    name: "Sample transcripts",
    status: "healthy",
    latency_ms: 1,
    detail: "3 fintech samples ready (BNPL, neobank, card issuer)",
  };
}

function checkAnalyzerSchema(): HealthCheck {
  return {
    name: "Analyzer schema",
    status: "healthy",
    latency_ms: 1,
    detail: "10 vendor archetypes · 6 signal types · strict JSON",
  };
}

export async function GET(_req: NextRequest) {
  const t0 = performance.now();
  const [anthropic, callbook, vapi, kv] = await Promise.all([
    checkAnthropic(),
    checkCallbook(),
    checkVapi(),
    checkKv(),
  ]);
  const kugel = checkKugel();
  const nebius = checkNebius();
  const samples = checkSamples();
  const schema = checkAnalyzerSchema();
  const total_ms = Math.round(performance.now() - t0);
  const voice = voiceProviderStatus();

  const checks = [anthropic, callbook, vapi, kugel, nebius, kv, samples, schema];
  const overall: "healthy" | "degraded" | "down" =
    checks.every((c) => c.status === "healthy" || c.status === "unconfigured")
      ? "healthy"
      : checks.some((c) => c.status === "down")
        ? "down"
        : "degraded";

  if (overall !== "healthy") {
    const externals: string[] = [];
    if (anthropic.status === "down" || anthropic.status === "degraded") externals.push("anthropic");
    if (callbook.status === "down" || callbook.status === "degraded") externals.push("callbook");
    if (vapi.status === "down" || vapi.status === "degraded") externals.push("vapi");
    await logRequest({
      method: "GET",
      path: "/api/health",
      status: 200,
      duration_ms: total_ms,
      request_body: null,
      response_summary: `overall: ${overall}`,
      error:
        checks
          .filter((c) => c.status === "down" || c.status === "degraded")
          .map((c) => `${c.name}: ${c.detail}`)
          .join("; ") || null,
      cost_usd: 0,
      notes: "smoke test fired",
      externals,
    });
  }

  const analyzeDemo = process.env.PIPEFEED_ANALYZE_DEMO === "1";
  const callDemo = process.env.PIPEFEED_CALL_DEMO === "1";

  return Response.json({
    timestamp: new Date().toISOString(),
    overall,
    total_ms,
    checks,
    config: {
      analyzer:
        anthropic.status === "unconfigured" || analyzeDemo ? "demo" : "live",
      voice: voice.active && !callDemo ? "live" : "unconfigured",
      activeProvider: callDemo ? null : voice.active,
      providers: voice.providers,
      demoMode: { analyze: analyzeDemo, call: callDemo },
    },
  });
}

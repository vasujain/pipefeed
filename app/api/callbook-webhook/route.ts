import type { NextRequest } from "next/server";
import { applyCallbookResult } from "@/lib/call-store";
import { logRequest } from "@/lib/dev-log";

export const runtime = "nodejs";
export const maxDuration = 15;

interface CallbookWebhookBody {
  call_id?: string;
  assistant_id?: string;
  transcription?: Array<{ speaker: "user" | "assistant"; text: string }>;
  variables?: {
    voicemail?: boolean;
    call_duration?: number;
    [k: string]: unknown;
  };
  status?: string;
  audio?: string;
}

export async function POST(req: NextRequest) {
  const t0 = performance.now();
  const url = new URL(req.url);
  const expected = process.env.CALLBOOK_WEBHOOK_SECRET;

  if (expected) {
    const got = url.searchParams.get("secret");
    if (got !== expected) {
      await logRequest({
        method: "POST",
        path: "/api/callbook-webhook",
        status: 401,
        duration_ms: Math.round(performance.now() - t0),
        request_body: null,
        response_summary: null,
        error: "Webhook secret mismatch",
        cost_usd: 0,
        notes: null,
        externals: ["callbook"],
      });
      return Response.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  let body: CallbookWebhookBody;
  try {
    body = (await req.json()) as CallbookWebhookBody;
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }

  if (!body.call_id) {
    return Response.json({ error: "missing call_id" }, { status: 400 });
  }

  const updated = await applyCallbookResult(body.call_id, {
    transcription: body.transcription,
    variables: body.variables,
    status: body.status,
    audio: body.audio,
  });

  await logRequest({
    method: "POST",
    path: "/api/callbook-webhook",
    status: 200,
    duration_ms: Math.round(performance.now() - t0),
    request_body: JSON.stringify({
      call_id: body.call_id,
      status: body.status,
      turns: body.transcription?.length ?? 0,
      voicemail: body.variables?.voicemail,
    }),
    response_summary: updated
      ? `→ ${updated.status} · ${updated.transcript.length} turns · ${updated.durationSec ?? "?"}s`
      : "call_id not in store (stale or pre-restart)",
    error: null,
    cost_usd: 0,
    notes: null,
    externals: ["callbook"],
  });

  return Response.json({ ok: true });
}

import type { NextRequest } from "next/server";
import {
  applyVapiEndOfCall,
  applyVapiStatus,
  applyVapiTranscript,
} from "@/lib/call-store";
import { logRequest } from "@/lib/dev-log";

export const runtime = "nodejs";
export const maxDuration = 15;

interface VapiServerMessage {
  message?: {
    type?: string;
    role?: "user" | "assistant";
    transcriptType?: "partial" | "final";
    transcript?: string;
    status?: string;
    endedReason?: string;
    call?: { id?: string };
    artifact?: {
      transcript?: string;
      recording?: { stereoUrl?: string; mono?: { combinedUrl?: string }; combinedUrl?: string };
      messages?: Array<{ role: string; message: string }>;
    };
    recordingUrl?: string;
    durationSeconds?: number;
  };
}

export async function POST(req: NextRequest) {
  const t0 = performance.now();
  const expected = process.env.VAPI_WEBHOOK_SECRET;
  if (expected) {
    const got = req.headers.get("x-vapi-secret");
    if (got !== expected) {
      await logRequest({
        method: "POST",
        path: "/api/vapi-webhook",
        status: 401,
        duration_ms: Math.round(performance.now() - t0),
        request_body: null,
        response_summary: null,
        error: "Vapi webhook secret mismatch",
        cost_usd: 0,
        notes: null,
        externals: ["vapi"],
      });
      return Response.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  let body: VapiServerMessage;
  try {
    body = (await req.json()) as VapiServerMessage;
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }

  const message = body.message;
  if (!message) return Response.json({ ok: true });

  const callId = message.call?.id;
  const type = message.type ?? "unknown";

  let summary = type;

  if (callId) {
    if (type === "transcript" && message.role && message.transcript) {
      const role = message.role === "user" ? "user" : "assistant";
      const isFinal = message.transcriptType === "final";
      await applyVapiTranscript(callId, role, message.transcript, isFinal);
      summary = `${type} · ${role} · ${message.transcriptType ?? "?"} · "${message.transcript.slice(0, 40)}"`;
    } else if (type === "status-update" && message.status) {
      await applyVapiStatus(callId, message.status);
      summary = `${type} · ${message.status}`;
    } else if (type === "end-of-call-report") {
      const recordingUrl =
        message.artifact?.recording?.stereoUrl ??
        message.artifact?.recording?.combinedUrl ??
        message.artifact?.recording?.mono?.combinedUrl ??
        message.recordingUrl ??
        null;
      await applyVapiEndOfCall(callId, {
        endedReason: message.endedReason,
        durationSec: message.durationSeconds,
        recordingUrl,
        messages: message.artifact?.messages,
      });
      summary = `${type} · ${message.endedReason ?? "ended"} · ${message.artifact?.messages?.length ?? 0} turns`;
    }
  }

  await logRequest({
    method: "POST",
    path: "/api/vapi-webhook",
    status: 200,
    duration_ms: Math.round(performance.now() - t0),
    request_body: JSON.stringify({ type, callId: callId?.slice(0, 16) }),
    response_summary: summary,
    error: null,
    cost_usd: 0,
    notes: null,
    externals: ["vapi"],
  });

  return Response.json({ ok: true });
}

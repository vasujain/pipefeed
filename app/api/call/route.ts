import type { NextRequest } from "next/server";
import { logRequest } from "@/lib/dev-log";
import { activeVoiceProvider, extractVendorName, type PlaceCallInput } from "@/lib/voice";
import { applyCallbookResult, initCall } from "@/lib/call-store";

export const runtime = "nodejs";
export const maxDuration = 30;

interface CallRequest {
  phoneNumber: string;
  lead: PlaceCallInput["lead"];
  company: PlaceCallInput["company"];
}

export async function POST(req: NextRequest) {
  const t0 = performance.now();
  const explicitDemo = process.env.PIPEFEED_CALL_DEMO === "1";
  const provider = explicitDemo ? null : activeVoiceProvider();
  const { phoneNumber, lead, company } = (await req.json()) as CallRequest;

  const cleaned = phoneNumber.replace(/[\s\-().]/g, "");
  const e164 = cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
  if (!/^\+[1-9]\d{6,14}$/.test(e164)) {
    await logRequest({
      method: "POST",
      path: "/api/call",
      status: 400,
      duration_ms: Math.round(performance.now() - t0),
      request_body: JSON.stringify({
        phoneNumber: redactPhone(phoneNumber),
        vendor: lead?.vendor_archetype,
      }),
      response_summary: null,
      error: "Invalid phone number (not E.164)",
      cost_usd: 0,
      notes: null,
      externals: [],
    });
    return Response.json(
      { error: "Invalid phone number. Use E.164 format, e.g. +14155550000." },
      { status: 400 },
    );
  }

  // Demo mode — neither Callbook nor Vapi configured (or PIPEFEED_CALL_DEMO=1).
  // Simulate a call so the UI live-panel is exercisable without real creds.
  if (!provider) {
    return runDemoCall({ e164, lead, company, t0 });
  }

  const publicBaseUrl = derivePublicBaseUrl(req);

  try {
    const result = await provider.placeCall({
      phoneE164: e164,
      lead,
      company,
      publicBaseUrl,
    });
    await initCall({
      callId: result.callId,
      provider: result.provider === "demo" ? "vapi" : result.provider,
      vendorName: result.vendorName,
      prospectRole: lead.prospect_role,
      companyName: company.name,
      phone: redactPhone(e164),
    });
    await logRequest({
      method: "POST",
      path: "/api/call",
      status: 200,
      duration_ms: Math.round(performance.now() - t0),
      request_body: JSON.stringify({
        phoneNumber: redactPhone(e164),
        vendor: result.vendorName,
        archetype: lead.vendor_archetype,
        company: company.name,
        provider: result.provider,
      }),
      response_summary: `200 OK · ${result.provider} call ${result.callId.slice(0, 16)} (${result.status})`,
      error: null,
      cost_usd: result.estimatedCostUsd,
      notes: `${result.provider} → ${result.vendorName} → ${lead.prospect_role}`,
      externals: [result.provider],
    });
    return Response.json({
      callId: result.callId,
      status: result.status,
      vendor: result.vendorName,
      provider: result.provider,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Call failed";
    console.error("Call route error:", error);
    await logRequest({
      method: "POST",
      path: "/api/call",
      status: 500,
      duration_ms: Math.round(performance.now() - t0),
      request_body: JSON.stringify({
        phoneNumber: redactPhone(e164),
        provider: provider.id,
      }),
      response_summary: null,
      error: message,
      cost_usd: 0,
      notes: `${provider.id} placement failed`,
      externals: [provider.id],
    });
    return Response.json({ error: message }, { status: 500 });
  }
}

async function runDemoCall({
  e164,
  lead,
  company,
  t0,
}: {
  e164: string;
  lead: PlaceCallInput["lead"];
  company: PlaceCallInput["company"];
  t0: number;
}): Promise<Response> {
  const callId = `demo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const vendorName = extractVendorName(lead);
  await initCall({
    callId,
    provider: "callbook",
    vendorName,
    prospectRole: lead.prospect_role,
    companyName: company.name,
    phone: redactPhone(e164),
  });
  // Simulate webhook-style transcript turns arriving over ~12 seconds.
  scheduleDemoTurns(callId, lead, company, vendorName);
  await logRequest({
    method: "POST",
    path: "/api/call",
    status: 200,
    duration_ms: Math.round(performance.now() - t0),
    request_body: JSON.stringify({
      phoneNumber: redactPhone(e164),
      vendor: vendorName,
      archetype: lead.vendor_archetype,
      company: company.name,
      provider: "demo",
    }),
    response_summary: `200 OK · demo call ${callId.slice(0, 16)} (queued)`,
    error: null,
    cost_usd: 0,
    notes: "demo mode — no provider configured",
    externals: [],
  });
  return Response.json({
    callId,
    status: "queued",
    vendor: vendorName,
    provider: "callbook",
    demo: true,
  });
}

function scheduleDemoTurns(
  callId: string,
  lead: PlaceCallInput["lead"],
  company: PlaceCallInput["company"],
  vendorName: string,
) {
  const turns: Array<{ speaker: "assistant" | "user"; text: string; delay: number }> = [
    {
      speaker: "assistant",
      text: `Hi! This is Mira calling from ${vendorName}. I just listened to ${company.name}'s ${company.period} earnings call — do you have a quick minute?`,
      delay: 1500,
    },
    { speaker: "user", text: "Sure, what's this about?", delay: 4500 },
    {
      speaker: "assistant",
      text: `On the call your team said: "${lead.source_quote.slice(0, 220)}". That's exactly the problem we solve.`,
      delay: 7000,
    },
    {
      speaker: "user",
      text: "Interesting. Send me a calendar invite — Thursday at 2pm works.",
      delay: 10500,
    },
    {
      speaker: "assistant",
      text: "Perfect — confirming Thursday 2pm. Thanks for your time!",
      delay: 12500,
    },
  ];
  const accum: typeof turns = [];
  for (const turn of turns) {
    setTimeout(() => {
      accum.push(turn);
      // fire-and-forget — setTimeout can't await; errors logged inside the store
      void applyCallbookResult(callId, {
        transcription: accum.map((t) => ({ speaker: t.speaker, text: t.text })),
        status: turn === turns[turns.length - 1] ? "finished" : "live",
        variables:
          turn === turns[turns.length - 1]
            ? { call_duration: 14, voicemail: false }
            : undefined,
      });
    }, turn.delay);
  }
}

function derivePublicBaseUrl(req: NextRequest): string | undefined {
  // Vercel sets this on production deployments. Falls back to the request URL.
  const fromEnv = process.env.PUBLIC_BASE_URL || process.env.VERCEL_URL;
  if (fromEnv) {
    return fromEnv.startsWith("http") ? fromEnv : `https://${fromEnv}`;
  }
  try {
    const url = new URL(req.url);
    return `${url.protocol}//${url.host}`;
  } catch {
    return undefined;
  }
}

function redactPhone(num: string | undefined | null): string {
  if (!num) return "?";
  if (num.length <= 5) return num;
  return num.slice(0, 2) + "***" + num.slice(-4);
}

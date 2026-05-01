import {
  extractVendorName,
  type PlaceCallInput,
  type PlaceCallResult,
  type VoiceProvider,
} from "./types";

const CALLBOOK_BASE = "https://api.callbook.ai";

/**
 * Callbook's assistant prompt lives in their dashboard, not in our code.
 * We pass per-call context via the request body fields below; the assistant's
 * saved prompt template substitutes them in.
 *
 * Variable mapping (request body key → prompt slot):
 *   name             → {{name}}            — prospect role
 *   location         → {{location}}        — company name
 *   product_interest → {{product_interest}}— vendor archetype
 *   custom_field_1   → {{custom_field_1}}  — vendor name (e.g. "Stripe")
 *   custom_field_2   → {{custom_field_2}}  — verbatim CFO quote
 *   custom_field_3   → {{custom_field_3}}  — quarter (e.g. "Q1 FY2026")
 *   custom_field_4   → {{custom_field_4}}  — three call-pitch talking points
 */
export const callbookProvider: VoiceProvider = {
  id: "callbook",
  label: "Callbook AI",

  isConfigured() {
    return Boolean(
      process.env.CALLBOOK_API_KEY && process.env.CALLBOOK_ASSISTANT_ID,
    );
  },

  unconfiguredReason() {
    if (!process.env.CALLBOOK_API_KEY) return "CALLBOOK_API_KEY missing";
    if (!process.env.CALLBOOK_ASSISTANT_ID) return "CALLBOOK_ASSISTANT_ID missing";
    return null;
  },

  async placeCall(input: PlaceCallInput): Promise<PlaceCallResult> {
    const apiKey = process.env.CALLBOOK_API_KEY!;
    const assistantId = process.env.CALLBOOK_ASSISTANT_ID!;
    const webhookSecret = process.env.CALLBOOK_WEBHOOK_SECRET;
    const vendorName = extractVendorName(input.lead);

    const callbackUrl = buildCallbackUrl(input.publicBaseUrl, webhookSecret);
    const body: Record<string, string> = {
      phone: input.phoneE164,
      name: input.lead.prospect_role,
      location: input.company.name,
      product_interest: input.lead.vendor_archetype,
      custom_field_1: vendorName,
      custom_field_2: input.lead.source_quote,
      custom_field_3: input.company.period,
      custom_field_4: input.lead.call_pitch
        .map((p, i) => `${i + 1}. ${p}`)
        .join("\n"),
    };
    if (callbackUrl) body.callback_url = callbackUrl;

    const url = `${CALLBOOK_BASE}/crm/webhook/new_call/api/${encodeURIComponent(
      assistantId,
    )}`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    if (!response.ok) {
      throw new Error(
        `Callbook API error (${response.status}): ${text.slice(0, 300)}`,
      );
    }
    const data = JSON.parse(text) as { call_id: string; status?: string };
    return {
      callId: data.call_id,
      status: data.status ?? "queued",
      provider: "callbook",
      vendorName,
      estimatedCostUsd: 0.34,
    };
  },
};

function buildCallbackUrl(
  publicBaseUrl: string | undefined,
  secret: string | undefined,
): string | null {
  if (!publicBaseUrl) return null;
  const base = publicBaseUrl.replace(/\/$/, "");
  const url = `${base}/api/callbook-webhook`;
  return secret
    ? `${url}?secret=${encodeURIComponent(secret)}`
    : url;
}

// ============================================================================
// Voice notes — separate Callbook surface, used to pre-render voicemail OGGs
// ============================================================================

export interface CallbookVoice {
  vid: string;
  country: string;
  gender: string;
  subDetail?: string;
}

export async function listCallbookVoices(): Promise<CallbookVoice[]> {
  const apiKey = process.env.CALLBOOK_API_KEY;
  if (!apiKey) return [];
  const res = await fetch(`${CALLBOOK_BASE}/list_voices`, {
    headers: { Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { voices?: CallbookVoice[] };
  return data.voices ?? [];
}

export interface CallbookVoiceNote {
  id: string;
  path: string;
  duration: number;
}

export async function generateCallbookVoiceNote(args: {
  vid: string;
  text: string;
}): Promise<CallbookVoiceNote | null> {
  const apiKey = process.env.CALLBOOK_API_KEY;
  const clientId = process.env.CALLBOOK_CLIENT_ID;
  if (!apiKey || !clientId) return null;
  const res = await fetch(`${CALLBOOK_BASE}/generate_voice_note`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      vid: args.vid,
      text: args.text,
      client_id: clientId,
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as CallbookVoiceNote;
  return data;
}

// ============================================================================
// Stats — replaces mocked dashboard KPIs once real Callbook data flows
// ============================================================================

export interface CallbookStats {
  client_id: string;
  total_calls: number;
  total_duration: number;
  status_counts: {
    finished?: number;
    unanswered?: number;
    failed?: number;
  };
}

export async function getCallbookStats(): Promise<CallbookStats | null> {
  const apiKey = process.env.CALLBOOK_API_KEY;
  const clientId = process.env.CALLBOOK_CLIENT_ID;
  if (!apiKey || !clientId) return null;
  const res = await fetch(
    `${CALLBOOK_BASE}/calls/client/${encodeURIComponent(clientId)}`,
    {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(5000),
    },
  );
  if (!res.ok) return null;
  return (await res.json()) as CallbookStats;
}

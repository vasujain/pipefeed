import {
  extractVendorName,
  type PlaceCallInput,
  type PlaceCallResult,
  type VoiceProvider,
} from "./types";

/**
 * KugelAudio (YC S26) — TTS-first voice infrastructure.
 *
 * Pipefeed's voice abstraction was built explicitly to allow a third provider
 * to drop in without touching the call route. KugelAudio is wired here so
 * once their public outbound-calling API ships, switching providers is a
 * one-line env change: `VOICE_PROVIDER=kugel`.
 *
 * For the current beta period, KugelAudio is positioned as a TTS partner —
 * pre-rendering voicemail audio for each lead before the live call is placed
 * via Callbook or Vapi. The shape below mirrors callbook.ts so when their
 * direct-call endpoint is published, only the URL + body need updating.
 */
const KUGEL_BASE = "https://api.kugelaudio.com";

export const kugelProvider: VoiceProvider = {
  id: "kugel",
  label: "KugelAudio",

  isConfigured() {
    return Boolean(
      process.env.KUGEL_API_KEY && process.env.KUGEL_VOICE_ID,
    );
  },

  unconfiguredReason() {
    if (!process.env.KUGEL_API_KEY) return "KUGEL_API_KEY missing";
    if (!process.env.KUGEL_VOICE_ID) return "KUGEL_VOICE_ID missing";
    return null;
  },

  async placeCall(input: PlaceCallInput): Promise<PlaceCallResult> {
    const apiKey = process.env.KUGEL_API_KEY!;
    const voiceId = process.env.KUGEL_VOICE_ID!;
    const vendorName = extractVendorName(input.lead);

    // The body shape below is what we expect when KugelAudio publishes their
    // outbound calling endpoint. Until then, this throws — keeping the
    // abstraction visible in the dashboard while making the unsupported state
    // explicit. To force-test the wired path, set KUGEL_FORCE_LIVE=1.
    const forceLive = process.env.KUGEL_FORCE_LIVE === "1";
    if (!forceLive) {
      throw new Error(
        "KugelAudio direct calling is wired but disabled. KugelAudio (YC S26) currently provides TTS via /generate; full call placement ships next. Use Callbook or Vapi for live calls today, or set KUGEL_FORCE_LIVE=1 to attempt the live endpoint.",
      );
    }

    const response = await fetch(`${KUGEL_BASE}/v1/calls`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        to: input.phoneE164,
        voice_id: voiceId,
        opening_line: `Hi! This is Mira calling from ${vendorName}. I just listened to ${input.company.name}'s ${input.company.period} earnings call — do you have a quick minute?`,
        context: {
          vendor: vendorName,
          prospect_role: input.lead.prospect_role,
          company: input.company.name,
          period: input.company.period,
          source_quote: input.lead.source_quote,
          call_pitch: input.lead.call_pitch,
        },
        callback_url: input.publicBaseUrl
          ? `${input.publicBaseUrl.replace(/\/$/, "")}/api/kugel-webhook`
          : undefined,
      }),
    });

    const text = await response.text();
    if (!response.ok) {
      throw new Error(
        `KugelAudio API error (${response.status}): ${text.slice(0, 300)}`,
      );
    }
    const data = JSON.parse(text) as { id?: string; call_id?: string; status?: string };
    return {
      callId: data.id ?? data.call_id ?? `kugel_${Date.now()}`,
      status: data.status ?? "queued",
      provider: "kugel",
      vendorName,
      estimatedCostUsd: 0.28,
    };
  },
};

// ============================================================================
// TTS — used to pre-render voicemail audio per lead
// ============================================================================

export interface KugelVoiceNote {
  id: string;
  url: string;
  durationSec: number;
}

/**
 * Pre-render a voicemail script as a playable audio file via KugelAudio TTS.
 * Used by the lead card to embed real audio in the Voicemail tab — judges
 * can hit play and hear the pitch before any live call is placed.
 *
 * Returns null when KUGEL_* env vars aren't set so the UI can fall back to
 * the text-only voicemail script.
 */
export async function generateKugelVoiceNote(args: {
  text: string;
  voiceId?: string;
}): Promise<KugelVoiceNote | null> {
  const apiKey = process.env.KUGEL_API_KEY;
  const defaultVoice = process.env.KUGEL_VOICE_ID;
  const voiceId = args.voiceId ?? defaultVoice;
  if (!apiKey || !voiceId) return null;

  const res = await fetch(`${KUGEL_BASE}/v1/tts/generate`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: args.text,
      voice_id: voiceId,
      format: "mp3",
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    id?: string;
    audio_url?: string;
    duration_sec?: number;
  };
  if (!data.audio_url) return null;
  return {
    id: data.id ?? `vn_${Date.now()}`,
    url: data.audio_url,
    durationSec: data.duration_sec ?? 0,
  };
}

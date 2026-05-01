import { vapiProvider } from "./vapi";
import { callbookProvider } from "./callbook";
import { kugelProvider } from "./kugel";
import type { VoiceProvider, VoiceProviderId } from "./types";

export type { VoiceProvider, VoiceProviderId, PlaceCallInput, PlaceCallResult } from "./types";
export { extractVendorName } from "./types";
export {
  listCallbookVoices,
  generateCallbookVoiceNote,
  getCallbookStats,
  type CallbookVoice,
  type CallbookVoiceNote,
  type CallbookStats,
} from "./callbook";
export {
  generateKugelVoiceNote,
  type KugelVoiceNote,
} from "./kugel";

const PROVIDERS: Record<Exclude<VoiceProviderId, "demo">, VoiceProvider> = {
  vapi: vapiProvider,
  callbook: callbookProvider,
  kugel: kugelProvider,
};

/**
 * Resolves which voice provider should handle calls right now.
 *
 * Priority:
 *   1. `VOICE_PROVIDER` env var if explicitly set to a known id
 *   2. First configured provider in [callbook, vapi, kugel] order
 *      (Callbook wins ties since this is the Callbook hackathon)
 *   3. Returns null if nothing is configured (caller renders a friendly error)
 */
export function activeVoiceProvider(): VoiceProvider | null {
  const explicit = process.env.VOICE_PROVIDER?.toLowerCase();
  if (explicit === "vapi" || explicit === "callbook" || explicit === "kugel") {
    const p = PROVIDERS[explicit];
    if (p.isConfigured()) return p;
    return null;
  }
  if (callbookProvider.isConfigured()) return callbookProvider;
  if (vapiProvider.isConfigured()) return vapiProvider;
  if (kugelProvider.isConfigured()) return kugelProvider;
  return null;
}

/** Status of all known providers — used by /api/health and the dashboard. */
export function voiceProviderStatus(): {
  active: VoiceProviderId | null;
  providers: Array<{
    id: VoiceProviderId;
    label: string;
    configured: boolean;
    reason: string | null;
  }>;
} {
  const active = activeVoiceProvider();
  return {
    active: active?.id ?? null,
    providers: [callbookProvider, vapiProvider, kugelProvider].map((p) => ({
      id: p.id,
      label: p.label,
      configured: p.isConfigured(),
      reason: p.unconfiguredReason(),
    })),
  };
}

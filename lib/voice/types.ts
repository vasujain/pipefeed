import type { OutboundLead, Analysis } from "@/lib/types";

export type VoiceProviderId = "vapi" | "callbook" | "kugel" | "demo";

export interface PlaceCallInput {
  phoneE164: string;
  lead: OutboundLead;
  company: Pick<Analysis["company"], "name" | "period">;
  /** Public base URL (e.g. https://pipefeed.vercel.app) used to build the
   *  callback URL for providers that POST results back. Optional in dev. */
  publicBaseUrl?: string;
}

export interface PlaceCallResult {
  callId: string;
  status: string;
  provider: VoiceProviderId;
  vendorName: string;
  /** Estimated cost for the call placement, USD. */
  estimatedCostUsd: number;
}

export interface VoiceProvider {
  id: VoiceProviderId;
  /** Human-friendly name shown in UI/dashboard. */
  label: string;
  /** Whether the provider has all required env vars set. */
  isConfigured(): boolean;
  /** A short reason why the provider is not configured. */
  unconfiguredReason(): string | null;
  /** Place an outbound call. Throws on hard failure. */
  placeCall(input: PlaceCallInput): Promise<PlaceCallResult>;
}

/** Pull the most-likely vendor name out of `vendor_examples` ("Stripe, Adyen, Checkout.com" → "Stripe"). */
export function extractVendorName(lead: OutboundLead): string {
  return (
    lead.vendor_examples.split(",")[0].trim().replace(/[()]/g, "") ||
    lead.vendor_archetype
  );
}

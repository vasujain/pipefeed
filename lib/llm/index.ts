export {
  analyzeWithNebius,
  isNebiusConfigured,
  nebiusUnconfiguredReason,
  type NebiusAnalysisInput,
  type NebiusAnalysisResult,
} from "./nebius";

export type LlmProviderId = "anthropic" | "nebius";

export interface LlmProviderStatus {
  id: LlmProviderId;
  label: string;
  configured: boolean;
  reason: string | null;
}

/** Status of all known LLM providers. Anthropic is the primary, Nebius is the fallback. */
export function llmProviderStatus(): LlmProviderStatus[] {
  return [
    {
      id: "anthropic",
      label: "Anthropic Claude",
      configured: Boolean(process.env.ANTHROPIC_API_KEY),
      reason: process.env.ANTHROPIC_API_KEY ? null : "ANTHROPIC_API_KEY missing",
    },
    {
      id: "nebius",
      label: "Nebius AI Studio",
      configured: Boolean(process.env.NEBIUS_API_KEY),
      reason: process.env.NEBIUS_API_KEY
        ? null
        : "NEBIUS_API_KEY missing — open-model inference fallback ready",
    },
  ];
}

/**
 * Nebius AI Studio — open-model inference partner.
 *
 * Wired against Nebius's OpenAI-compatible chat-completions endpoint
 * (https://api.studio.nebius.ai/v1) so the analyzer can fall back to
 * Llama 3.3 70B / Qwen 2.5 72B if Anthropic is unavailable, over budget,
 * or rate-limited. Same JSON-schema-constrained output, different model.
 *
 * Hackathon coupon (Builders & Brews SF 2026-04):
 *   https://nebius.com/promo-code?utm_promo_event_code=2026-04-builders-and-brews-sf
 *
 * The default analyze path stays on Anthropic. Set LLM_PROVIDER=nebius to
 * force the fallback (or wire a future cost-aware router that switches
 * mid-call).
 */

const NEBIUS_BASE = "https://api.studio.nebius.ai/v1";
const DEFAULT_MODEL =
  process.env.NEBIUS_MODEL ?? "meta-llama/Meta-Llama-3.1-70B-Instruct";

export function isNebiusConfigured(): boolean {
  return Boolean(process.env.NEBIUS_API_KEY);
}

export function nebiusUnconfiguredReason(): string | null {
  if (!process.env.NEBIUS_API_KEY) return "NEBIUS_API_KEY missing";
  return null;
}

export interface NebiusAnalysisInput {
  systemPrompt: string;
  transcript: string;
  jsonSchema: Record<string, unknown>;
}

export interface NebiusAnalysisResult {
  /** Parsed JSON output matching the analyzer schema. */
  output: unknown;
  /** Model name used. */
  model: string;
  /** Approximate cost in USD. */
  costUsd: number;
}

/**
 * Run an analyzer-style structured-output completion against Nebius. Returns
 * the parsed JSON. Throws on hard failure so the caller can fall back.
 */
export async function analyzeWithNebius(
  args: NebiusAnalysisInput,
): Promise<NebiusAnalysisResult> {
  const key = process.env.NEBIUS_API_KEY;
  if (!key) throw new Error("NEBIUS_API_KEY missing");

  const res = await fetch(`${NEBIUS_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      messages: [
        { role: "system", content: args.systemPrompt },
        {
          role: "user",
          content: `Analyze this earnings call transcript and produce structured JSON output:\n\n${args.transcript}`,
        },
      ],
      // Nebius supports OpenAI-style JSON mode for schema-constrained output.
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "earnings_analysis",
          schema: args.jsonSchema,
          strict: true,
        },
      },
      temperature: 0.4,
      max_tokens: 8000,
    }),
    signal: AbortSignal.timeout(45000),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `Nebius API error (${res.status}): ${text.slice(0, 300)}`,
    );
  }
  const data = (await res.json()) as {
    choices: Array<{ message: { content: string } }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  const content = data.choices?.[0]?.message?.content ?? "";
  if (!content) throw new Error("Nebius returned empty content");

  let output: unknown;
  try {
    output = JSON.parse(content);
  } catch (e) {
    throw new Error(
      `Nebius output was not valid JSON: ${
        e instanceof Error ? e.message : "parse error"
      }`,
    );
  }

  // Llama 3.x 70B on Nebius is roughly $0.40/M input, $1.20/M output —
  // ~3-5× cheaper than Haiku 4.5. Round estimate for a typical analyze call.
  const inputTokens = data.usage?.prompt_tokens ?? 5000;
  const outputTokens = data.usage?.completion_tokens ?? 4000;
  const costUsd =
    (inputTokens / 1_000_000) * 0.4 + (outputTokens / 1_000_000) * 1.2;

  return { output, model: DEFAULT_MODEL, costUsd };
}

import Anthropic from "@anthropic-ai/sdk";
import type { NextRequest } from "next/server";
import { ANALYZER_SYSTEM_PROMPT } from "@/lib/prompts";
import { ANALYSIS_SCHEMA } from "@/lib/schema";
import { pickMockFor } from "@/lib/mock-analysis";
import { logRequest } from "@/lib/dev-log";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const t0 = performance.now();
  const body = (await req.json()) as { transcript?: string };
  const transcript = body.transcript?.trim();

  if (!transcript || transcript.length < 200) {
    await logRequest({
      method: "POST",
      path: "/api/analyze",
      status: 400,
      duration_ms: Math.round(performance.now() - t0),
      request_body: JSON.stringify({ transcript_length: body?.transcript?.length ?? 0 }),
      response_summary: "transcript too short",
      error: "Transcript too short (< 200 chars)",
      cost_usd: 0,
      notes: null,
      externals: [],
    });
    return new Response(
      JSON.stringify({ error: "Transcript is too short. Paste at least a few hundred characters of an earnings call." }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let success = false;
      let errorMessage: string | null = null;
      let analysisSummary: string | null = null;
      let isDemo = false;
      let costUsd: number | null = null;
      let externals: string[] = [];
      const send = (event: string, data: unknown) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );
      };

      // Periodic keepalive so the connection doesn't get cut by proxies
      const keepalive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(`: keepalive\n\n`));
        } catch {
          // noop — controller may already be closed
        }
      }, 15000);

      try {
        send("status", { stage: "Reading transcript", detail: `${transcript.length.toLocaleString()} chars` });

        // Demo mode: when no API key is configured, OR when PIPEFEED_ANALYZE_DEMO=1
        // is set explicitly, return canned analysis instantly. Lets you iterate on
        // the UI without burning Anthropic credits.
        const explicitDemo = process.env.PIPEFEED_ANALYZE_DEMO === "1";
        if (!process.env.ANTHROPIC_API_KEY || explicitDemo) {
          isDemo = true;
          const mock = pickMockFor(transcript);
          await new Promise((r) => setTimeout(r, 800));
          send("status", { stage: "Identifying buying signals (demo mode)" });
          await new Promise((r) => setTimeout(r, 1400));
          send("status", { stage: "Generating outbound messages (demo mode)" });
          await new Promise((r) => setTimeout(r, 1200));
          send("complete", { analysis: mock, demo: true });
          success = true;
          analysisSummary = `demo mode · ${mock.company.name} · ${mock.signals.length} signals · ${mock.leads.length} leads`;
          costUsd = 0;
          return;
        }

        externals = ["anthropic"];
        const client = new Anthropic();
        const messageStream = client.messages.stream({
          // Haiku 4.5 — chosen for speed within Vercel's 60s maxDuration cap.
          // The strict JSON schema enforces output structure regardless of
          // model capability, so Haiku produces the same shape as Sonnet/Opus
          // would, just ~3x faster (~12-20s instead of 50+s) and ~3x cheaper.
          model: "claude-haiku-4-5-20251001",
          max_tokens: 10000,
          system: [
            {
              type: "text",
              text: ANALYZER_SYSTEM_PROMPT,
              cache_control: { type: "ephemeral" },
            },
          ],
          output_config: {
            format: {
              type: "json_schema",
              schema: ANALYSIS_SCHEMA as Record<string, unknown>,
            },
          },
          messages: [
            {
              role: "user",
              content: `Analyze this earnings call transcript and produce the structured JSON output:\n\n${transcript}`,
            },
          ],
        });

        let stage = "";
        for await (const event of messageStream) {
          if (event.type === "content_block_start") {
            const blockType = (event.content_block as { type?: string }).type;
            if (blockType === "thinking" && stage !== "thinking") {
              stage = "thinking";
              send("status", { stage: "Identifying buying signals" });
            } else if (blockType === "text" && stage !== "text") {
              stage = "text";
              send("status", { stage: "Generating outbound messages" });
            }
          }
        }

        const finalMessage = await messageStream.finalMessage();

        // The SDK auto-parses when output_config.format is set; fall back to
        // manual JSON.parse if parsed_output is unavailable for any reason.
        let analysis = (finalMessage as { parsed_output?: unknown }).parsed_output;
        if (!analysis) {
          const textBlock = finalMessage.content.find((b) => b.type === "text");
          if (!textBlock || textBlock.type !== "text") {
            throw new Error("Model returned no text content");
          }
          try {
            analysis = JSON.parse(textBlock.text);
          } catch (parseErr) {
            console.error(
              "JSON parse error",
              parseErr,
              textBlock.text.slice(0, 500),
            );
            throw new Error("Model output was not valid JSON. Try again.");
          }
        }

        send("complete", { analysis });
        success = true;
        const a = analysis as { signals?: unknown[]; leads?: unknown[] } | undefined;
        analysisSummary = `${a?.signals?.length ?? "?"} signals · ${a?.leads?.length ?? "?"} leads`;
        // Token-based estimate at Haiku 4.5 pricing (~$1/M input, ~$5/M output).
        // ~5K input + ~5K output ≈ $0.03 per call.
        costUsd = 0.03;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Analysis failed";
        console.error("Analyze route error:", error);
        errorMessage = message;
        send("error", { error: message });
      } finally {
        clearInterval(keepalive);
        controller.close();
        await logRequest({
          method: "POST",
          path: "/api/analyze",
          status: success ? 200 : 500,
          duration_ms: Math.round(performance.now() - t0),
          request_body: JSON.stringify({ transcript_length: transcript.length }),
          response_summary: success
            ? `200 OK · ${analysisSummary}${isDemo ? " · DEMO" : ""}`
            : null,
          error: errorMessage,
          cost_usd: costUsd,
          notes: isDemo ? "demo mode (no ANTHROPIC_API_KEY)" : null,
          externals,
        });
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

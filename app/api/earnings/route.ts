import type { NextRequest } from "next/server";
import { logRequest } from "@/lib/dev-log";
import { runApifyEarningsScraper, isApifyConfigured } from "@/lib/scraper/apify";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET(_req: NextRequest) {
  const t0 = performance.now();
  const result = await runApifyEarningsScraper();
  const duration = Math.round(performance.now() - t0);
  await logRequest({
    method: "GET",
    path: "/api/earnings",
    status: 200,
    duration_ms: duration,
    request_body: null,
    response_summary: `${result.entries.length} calls · ${result.liveCount} live from Apify · source=${result.source}`,
    error: null,
    cost_usd: result.source === "apify" ? 0.005 : 0,
    notes: isApifyConfigured() ? null : "Apify unconfigured — using cached calendar",
    externals: result.source === "apify" ? ["apify"] : [],
  });
  return Response.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}

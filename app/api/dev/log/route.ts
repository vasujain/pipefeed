import type { NextRequest } from "next/server";
import { clearLogs, getLogs, getStats } from "@/lib/dev-log";

export const runtime = "nodejs";

export async function GET(_req: NextRequest) {
  const [logs, stats] = await Promise.all([getLogs(), getStats()]);
  return Response.json(
    { timestamp: new Date().toISOString(), logs, stats },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function DELETE(_req: NextRequest) {
  await clearLogs();
  return Response.json({ cleared: true });
}

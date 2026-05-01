import type { NextRequest } from "next/server";
import { getCall } from "@/lib/call-store";

export const runtime = "nodejs";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const record = await getCall(id);
  if (!record) {
    return Response.json({ error: "call not found" }, { status: 404 });
  }
  return Response.json(record, {
    headers: { "Cache-Control": "no-store" },
  });
}

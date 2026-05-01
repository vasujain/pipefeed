/**
 * Live call state — call placement, transcript turns, recording URL.
 *
 * Persists to Upstash KV when configured so that:
 *   - the live-call panel (browser polls /api/calls/[id]) reads the same
 *     record that the provider webhook writes to, even when those handlers
 *     run on different Vercel serverless instances
 *   - recent calls survive cold starts
 *
 * Falls back to in-memory when KV isn't configured (local dev).
 *
 * All exported functions are async — callers must await.
 */

import {
  isKvConfigured,
  kvGet,
  kvLpush,
  kvLrange,
  kvLtrim,
  kvMget,
  kvSet,
} from "./kv";

export type CallStatus =
  | "queued"
  | "ringing"
  | "live"
  | "voicemail"
  | "finished"
  | "failed"
  | "unanswered";

export interface TranscriptTurn {
  speaker: "user" | "assistant";
  text: string;
  /** Server-side receive timestamp (ms). */
  at: number;
  /** True while a partial transcript is being updated (Vapi only). */
  partial?: boolean;
}

export interface CallRecord {
  callId: string;
  provider: "vapi" | "callbook" | "kugel";
  vendorName: string;
  prospectRole: string;
  companyName: string;
  phone: string; // already redacted
  status: CallStatus;
  startedAt: number;
  endedAt: number | null;
  durationSec: number | null;
  transcript: TranscriptTurn[];
  recordingUrl: string | null;
  voicemail: boolean;
  /** Last update timestamp; clients poll this to detect changes. */
  updatedAt: number;
}

const MAX_CALLS = 50;
const TTL_SEC = 60 * 60 * 24; // 24h — call records auto-expire
const ORDER_KEY = "pipefeed:calls:order";
const recordKey = (callId: string) => `pipefeed:call:${callId}`;

// In-memory fallback for local dev without KV
const memCalls: Record<string, CallRecord> = {};
const memOrder: string[] = [];

function touch(record: CallRecord) {
  record.updatedAt = Date.now();
}

async function readRecord(callId: string): Promise<CallRecord | null> {
  if (isKvConfigured()) {
    try {
      return await kvGet<CallRecord>(recordKey(callId));
    } catch (e) {
      console.error("call-store KV read failed:", e);
      return memCalls[callId] ?? null;
    }
  }
  return memCalls[callId] ?? null;
}

async function writeRecord(record: CallRecord): Promise<void> {
  if (isKvConfigured()) {
    try {
      await kvSet(recordKey(record.callId), record, TTL_SEC);
      return;
    } catch (e) {
      console.error("call-store KV write failed:", e);
    }
  }
  memCalls[record.callId] = record;
}

export async function initCall(args: {
  callId: string;
  provider: CallRecord["provider"];
  vendorName: string;
  prospectRole: string;
  companyName: string;
  phone: string;
}): Promise<CallRecord> {
  const record: CallRecord = {
    callId: args.callId,
    provider: args.provider,
    vendorName: args.vendorName,
    prospectRole: args.prospectRole,
    companyName: args.companyName,
    phone: args.phone,
    status: "queued",
    startedAt: Date.now(),
    endedAt: null,
    durationSec: null,
    transcript: [],
    recordingUrl: null,
    voicemail: false,
    updatedAt: Date.now(),
  };
  await writeRecord(record);
  if (isKvConfigured()) {
    try {
      await kvLpush(ORDER_KEY, args.callId);
      await kvLtrim(ORDER_KEY, 0, MAX_CALLS - 1);
    } catch (e) {
      console.error("call-store KV order push failed:", e);
    }
  } else {
    memOrder.unshift(args.callId);
    if (memOrder.length > MAX_CALLS) {
      const dropped = memOrder.splice(MAX_CALLS);
      for (const id of dropped) delete memCalls[id];
    }
  }
  return record;
}

export async function getCall(callId: string): Promise<CallRecord | null> {
  return readRecord(callId);
}

export async function listCalls(): Promise<CallRecord[]> {
  if (isKvConfigured()) {
    try {
      const ids = await kvLrange<string>(ORDER_KEY, 0, MAX_CALLS - 1);
      if (ids.length === 0) return [];
      const records = await kvMget<CallRecord>(ids.map(recordKey));
      return records.filter((r): r is CallRecord => r !== null);
    } catch (e) {
      console.error("call-store KV listCalls failed:", e);
    }
  }
  return memOrder.map((id) => memCalls[id]).filter(Boolean);
}

export async function applyCallbookResult(
  callId: string,
  result: {
    transcription?: Array<{ speaker: "user" | "assistant"; text: string }>;
    variables?: {
      voicemail?: boolean;
      call_duration?: number;
    };
    status?: string;
    audio?: string;
  },
): Promise<CallRecord | null> {
  const record = await readRecord(callId);
  if (!record) return null;
  if (result.transcription) {
    record.transcript = result.transcription.map((t) => ({
      speaker: t.speaker,
      text: t.text,
      at: Date.now(),
    }));
  }
  if (result.audio) record.recordingUrl = result.audio;
  if (result.variables?.voicemail !== undefined) {
    record.voicemail = Boolean(result.variables.voicemail);
  }
  if (result.variables?.call_duration !== undefined) {
    record.durationSec = result.variables.call_duration;
  }
  if (result.status) {
    const s = result.status.toLowerCase();
    if (s === "finished") record.status = record.voicemail ? "voicemail" : "finished";
    else if (s === "unanswered") record.status = "unanswered";
    else if (s === "failed") record.status = "failed";
    else if (s === "ringing") record.status = "ringing";
    else if (s === "live") record.status = "live";
    record.endedAt = ["finished", "voicemail", "unanswered", "failed"].includes(record.status)
      ? Date.now()
      : record.endedAt;
  }
  touch(record);
  await writeRecord(record);
  return record;
}

export async function setCallStatus(
  callId: string,
  status: CallStatus,
): Promise<CallRecord | null> {
  const record = await readRecord(callId);
  if (!record) return null;
  record.status = status;
  if (["finished", "voicemail", "unanswered", "failed"].includes(status)) {
    record.endedAt = Date.now();
  }
  touch(record);
  await writeRecord(record);
  return record;
}

// ============================================================================
// Vapi-specific reducers — fold transcript / status / end-of-call events into
// the same CallRecord shape Callbook produces.
// ============================================================================

export async function applyVapiTranscript(
  callId: string,
  role: "user" | "assistant",
  text: string,
  isFinal: boolean,
): Promise<CallRecord | null> {
  const record = await readRecord(callId);
  if (!record) return null;
  const trimmed = text.trim();
  if (!trimmed) return record;

  const last = record.transcript[record.transcript.length - 1];
  if (last && last.speaker === role && last.partial) {
    last.text = trimmed;
    last.at = Date.now();
    last.partial = !isFinal;
  } else {
    record.transcript.push({
      speaker: role,
      text: trimmed,
      at: Date.now(),
      partial: !isFinal,
    });
  }
  if (record.status === "queued" || record.status === "ringing") {
    record.status = "live";
  }
  touch(record);
  await writeRecord(record);
  return record;
}

export async function applyVapiStatus(
  callId: string,
  vapiStatus: string,
): Promise<CallRecord | null> {
  const record = await readRecord(callId);
  if (!record) return null;
  const s = vapiStatus.toLowerCase();
  let next: CallStatus | null = null;
  if (s === "queued") next = "queued";
  else if (s === "ringing") next = "ringing";
  else if (s === "in-progress") next = "live";
  else if (s === "forwarding") next = "live";
  else if (s === "ended") next = "finished";
  if (next) {
    record.status = next;
    if (["finished", "voicemail", "unanswered", "failed"].includes(next)) {
      record.endedAt = Date.now();
    }
    touch(record);
    await writeRecord(record);
  }
  return record;
}

export async function applyVapiEndOfCall(
  callId: string,
  payload: {
    endedReason?: string;
    durationSec?: number;
    recordingUrl?: string | null;
    messages?: Array<{ role: string; message: string }>;
  },
): Promise<CallRecord | null> {
  const record = await readRecord(callId);
  if (!record) return null;

  if (payload.messages && payload.messages.length > 0) {
    record.transcript = payload.messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({
        speaker: m.role as "user" | "assistant",
        text: (m.message ?? "").trim(),
        at: Date.now(),
        partial: false,
      }))
      .filter((t) => t.text.length > 0);
  }
  if (payload.recordingUrl) record.recordingUrl = payload.recordingUrl;
  if (payload.durationSec !== undefined) record.durationSec = payload.durationSec;

  const reason = (payload.endedReason ?? "").toLowerCase();
  if (reason.includes("voicemail")) {
    record.status = "voicemail";
    record.voicemail = true;
  } else if (reason.includes("no-answer") || reason.includes("unanswered") || reason.includes("declined")) {
    record.status = "unanswered";
  } else if (reason.includes("error") || reason.includes("failed")) {
    record.status = "failed";
  } else {
    record.status = "finished";
  }
  record.endedAt = Date.now();
  touch(record);
  await writeRecord(record);
  return record;
}

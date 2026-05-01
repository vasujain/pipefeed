/**
 * Lightweight Upstash REST client. No SDK dependency — `fetch` only.
 *
 * Reads either the Vercel marketplace `KV_*` env vars or the direct Upstash
 * `UPSTASH_REDIS_REST_*` ones, so it works regardless of how the integration
 * was provisioned.
 *
 * When neither is set, `isKvConfigured()` returns false and callers should
 * fall back to in-memory state (local dev without an Upstash store, or a
 * misconfigured deploy).
 */

const URL =
  process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export function isKvConfigured(): boolean {
  return Boolean(URL && TOKEN);
}

interface UpstashResponse {
  result?: unknown;
  error?: string;
}

async function command(args: (string | number)[]): Promise<unknown> {
  if (!URL || !TOKEN) throw new Error("KV not configured");
  const res = await fetch(URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args.map(String)),
    // 5s soft cap — webhook handlers must stay snappy
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    throw new Error(`KV ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  const data = (await res.json()) as UpstashResponse;
  if (data.error) throw new Error(`KV error: ${data.error}`);
  return data.result;
}

export async function kvGet<T>(key: string): Promise<T | null> {
  const raw = await command(["GET", key]);
  if (raw === null || raw === undefined) return null;
  if (typeof raw !== "string") return raw as T;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return raw as unknown as T;
  }
}

export async function kvSet(
  key: string,
  value: unknown,
  ttlSeconds?: number,
): Promise<void> {
  const v = typeof value === "string" ? value : JSON.stringify(value);
  if (ttlSeconds && ttlSeconds > 0) {
    await command(["SET", key, v, "EX", ttlSeconds]);
  } else {
    await command(["SET", key, v]);
  }
}

export async function kvDel(...keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  await command(["DEL", ...keys]);
}

export async function kvLpush(key: string, value: unknown): Promise<number> {
  const v = typeof value === "string" ? value : JSON.stringify(value);
  return Number(await command(["LPUSH", key, v]));
}

export async function kvLtrim(
  key: string,
  start: number,
  stop: number,
): Promise<void> {
  await command(["LTRIM", key, start, stop]);
}

export async function kvLrange<T>(
  key: string,
  start: number,
  stop: number,
): Promise<T[]> {
  const raw = (await command(["LRANGE", key, start, stop])) as
    | string[]
    | null
    | undefined;
  if (!raw) return [];
  return raw.map((s) => {
    try {
      return JSON.parse(s) as T;
    } catch {
      return s as unknown as T;
    }
  });
}

/** Fetch many JSON values in parallel; returns the same length as `keys`. */
export async function kvMget<T>(keys: string[]): Promise<(T | null)[]> {
  if (keys.length === 0) return [];
  const raw = (await command(["MGET", ...keys])) as (string | null)[];
  return raw.map((s) => {
    if (s === null || s === undefined) return null;
    try {
      return JSON.parse(s) as T;
    } catch {
      return s as unknown as T;
    }
  });
}

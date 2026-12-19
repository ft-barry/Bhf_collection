import { headers } from "next/headers";

type RateLimitConfig = {
  /** Logical bucket namespace, e.g. "checkout", "auth:signin", "contact" */
  bucket: string;
  /** Unique identifier (IP address, user ID, or composite key) */
  identifier: string;
  /** Maximum requests allowed within windowMs */
  limit: number;
  /** Window duration in milliseconds */
  windowMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

type MemoryEntry = {
  count: number;
  resetAt: number;
};

const MAX_MEMORY_KEYS = 5_000;
const memoryStore = new Map<string, MemoryEntry>();

function pruneMemoryStore(now: number) {
  if (memoryStore.size < MAX_MEMORY_KEYS) return;
  for (const [k, entry] of memoryStore.entries()) {
    if (entry.resetAt <= now) {
      memoryStore.delete(k);
    }
  }
  // If still above cap, drop oldest entries
  while (memoryStore.size >= MAX_MEMORY_KEYS) {
    const firstKey = memoryStore.keys().next().value;
    if (!firstKey) break;
    memoryStore.delete(firstKey);
  }
}

function checkMemoryRateLimit(config: RateLimitConfig): RateLimitResult {
  const now = Date.now();
  pruneMemoryStore(now);

  const key = `${config.bucket}:${config.identifier}`;
  const existing = memoryStore.get(key);

  if (!existing || existing.resetAt <= now) {
    memoryStore.set(key, {
      count: 1,
      resetAt: now + config.windowMs,
    });
    return {
      allowed: true,
      remaining: Math.max(0, config.limit - 1),
      retryAfterSeconds: Math.ceil(config.windowMs / 1000),
    };
  }

  if (existing.count >= config.limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  memoryStore.set(key, existing);

  return {
    allowed: true,
    remaining: Math.max(0, config.limit - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

/**
 * Distributed fixed-window counter via Upstash Redis REST API when configured
 * (`UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`). Falls back cleanly
 * to the bounded in-memory limiter if Upstash is not configured.
 */
async function checkUpstashRateLimit(
  config: RateLimitConfig
): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const windowSec = Math.max(1, Math.ceil(config.windowMs / 1000));
  const windowSlot = Math.floor(Date.now() / config.windowMs);
  const redisKey = `bhf:rl:${config.bucket}:${config.identifier}:${windowSlot}`;

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["EXPIRE", redisKey, windowSec, "NX"],
      ]),
      cache: "no-store",
    });

    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ result?: unknown }>;
    const count = Number(data?.[0]?.result ?? 0);
    if (!Number.isFinite(count) || count <= 0) return null;

    const allowed = count <= config.limit;
    return {
      allowed,
      remaining: Math.max(0, config.limit - count),
      retryAfterSeconds: windowSec,
    };
  } catch {
    return null;
  }
}

export async function enforceRateLimit(
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const upstashResult = await checkUpstashRateLimit(config);
  if (upstashResult) return upstashResult;
  return checkMemoryRateLimit(config);
}

export function extractClientIp(headerSource: Headers): string {
  const realIp = headerSource.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);

  const forwarded = headerSource.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }

  return "unknown";
}

export async function getRequestClientIp(): Promise<string> {
  try {
    const hdrs = await headers();
    return extractClientIp(hdrs);
  } catch {
    return "unknown";
  }
}

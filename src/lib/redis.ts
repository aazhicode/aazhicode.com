import "server-only";

import { Redis } from "@upstash/redis";

let _redis: Redis | null | undefined;

/**
 * Upstash Redis client, or null when Redis isn't configured.
 * Everything that uses Redis falls back gracefully, so the site still works without it.
 */
export function getRedis(): Redis | null {
  if (_redis !== undefined) return _redis;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  _redis = url && token ? new Redis({ url, token }) : null;
  return _redis;
}

export const CACHE_KEYS = {
  settings: "aazhi:settings",
  services: "aazhi:services",
  projects: "aazhi:projects",
} as const;

const DEFAULT_TTL = 60 * 60; // 1 hour; admin edits invalidate immediately anyway

/** Read-through cache: return the cached value, or load it, store it and return it. */
export async function cached<T>(key: string, loader: () => Promise<T>, ttl = DEFAULT_TTL) {
  const redis = getRedis();
  if (redis) {
    try {
      const hit = await redis.get<T>(key);
      if (hit !== null && hit !== undefined) return hit;
    } catch (err) {
      console.error(`[redis] get ${key} failed`, err);
    }
  }

  const value = await loader();

  if (redis) {
    try {
      await redis.set(key, value, { ex: ttl });
    } catch (err) {
      console.error(`[redis] set ${key} failed`, err);
    }
  }
  return value;
}

export async function invalidate(...keys: string[]) {
  const redis = getRedis();
  if (!redis || keys.length === 0) return;
  try {
    await redis.del(...keys);
  } catch (err) {
    console.error("[redis] del failed", err);
  }
}

/**
 * Fixed-window rate limit. Returns true when the request is allowed.
 * Without Redis it always allows.
 */
export async function rateLimit(id: string, limit: number, windowSeconds: number) {
  const redis = getRedis();
  if (!redis) return true;
  const key = `aazhi:rl:${id}`;
  try {
    const count = await redis.incr(key);
    if (count === 1) await redis.expire(key, windowSeconds);
    return count <= limit;
  } catch (err) {
    console.error("[redis] rate limit failed", err);
    return true;
  }
}

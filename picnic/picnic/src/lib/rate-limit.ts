import "server-only";
import { createHash } from "node:crypto";

/**
 * Fixed-window in-memory limiter. Good enough for a single-instance class event;
 * swap for Redis/Upstash if you deploy to multiple serverless instances.
 */
type Bucket = { count: number; resetAt: number };
const g = globalThis as unknown as { __picnicRl?: Map<string, Bucket> };
const buckets = (g.__picnicRl ??= new Map());

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 10_000) for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    return { ok: true, retryAfter: 0 };
  }
  b.count++;
  return { ok: b.count <= limit, retryAfter: Math.ceil((b.resetAt - now) / 1000) };
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] || req.headers.get("x-real-ip") || "local").trim();
}

/** One-way hash so we can rate-limit / spot abuse without storing raw IPs. */
export function fingerprint(req: Request): string {
  const salt = process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "picnic";
  return createHash("sha256").update(`${salt}:${clientIp(req)}`).digest("hex").slice(0, 16);
}

export function tooMany(retryAfter: number, message = "Slow down — try again shortly.") {
  return Response.json({ error: message }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
}

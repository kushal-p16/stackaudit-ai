/**
 * Simple in-memory, per-IP sliding-window rate limiter.
 *
 * This is intentionally dependency-free (no Redis/Upstash) because StackAudit's
 * public API is low-volume and horizontal scale happens at the edge. If we
 * outgrow this, swap the internals for Upstash Ratelimit — the surface API
 * stays the same.
 *
 * See ARCHITECTURE.md for the scaling plan.
 */

type Bucket = { count: number; resetAt: number };

const g = globalThis as unknown as { __rlBuckets?: Map<string, Bucket> };
if (!g.__rlBuckets) g.__rlBuckets = new Map();
const buckets = g.__rlBuckets;

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  resetAt: number;
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { ok: true, remaining: limit - 1, resetAt };
  }

  if (bucket.count >= limit) {
    return { ok: false, remaining: 0, resetAt: bucket.resetAt };
  }

  bucket.count += 1;
  return { ok: true, remaining: limit - bucket.count, resetAt: bucket.resetAt };
}

export function ipFromHeaders(headers: Headers): string {
  return (
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip') ||
    'unknown'
  );
}

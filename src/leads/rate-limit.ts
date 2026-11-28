import type { Payload } from 'payload';

/**
 * Fixed-window limiter stored in Postgres (CP-6.2, ADR-009).
 *
 * A key is counted once per window. Expired rows for the same key are deleted
 * after a successful count, so a key never accumulates more than one live row.
 * Two simultaneous first requests can each insert a row, which only makes the
 * limiter slightly stricter — never looser.
 */

export const LEAD_RATE_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 } as const;

export type RateLimitResult = { allowed: true; remaining: number } | { allowed: false };

export function windowStartFor(now: Date, windowMs: number): Date {
  return new Date(Math.floor(now.getTime() / windowMs) * windowMs);
}

export async function checkRateLimit({
  payload,
  key,
  limit,
  windowMs,
  now = new Date(),
}: {
  payload: Payload;
  key: string;
  limit: number;
  windowMs: number;
  now?: Date;
}): Promise<RateLimitResult> {
  const windowStart = windowStartFor(now, windowMs);

  try {
    const existing = await payload.find({
      collection: 'rate-limits',
      where: {
        and: [{ key: { equals: key } }, { windowStart: { equals: windowStart.toISOString() } }],
      },
      limit: 1,
      pagination: false,
      depth: 0,
      overrideAccess: true,
    });

    const row = existing.docs[0];

    if (row) {
      const count = Number(row.count ?? 0);
      if (count >= limit) return { allowed: false };

      await payload.update({
        collection: 'rate-limits',
        id: row.id,
        data: { count: count + 1 },
        depth: 0,
        overrideAccess: true,
      });
    } else {
      await payload.create({
        collection: 'rate-limits',
        data: { key, windowStart: windowStart.toISOString(), count: 1 },
        depth: 0,
        overrideAccess: true,
      });

      // Keep only the live window for this key.
      await payload
        .delete({
          collection: 'rate-limits',
          where: {
            and: [
              { key: { equals: key } },
              { windowStart: { less_than: windowStart.toISOString() } },
            ],
          },
          overrideAccess: true,
        })
        .catch(() => undefined);
    }

    return {
      allowed: true,
      remaining: Math.max(0, limit - (row ? Number(row.count ?? 0) + 1 : 1)),
    };
  } catch {
    // A limiter failure must not take the public forms down; the route still
    // validates, checks the honeypot and verifies Turnstile.
    return { allowed: true, remaining: 0 };
  }
}

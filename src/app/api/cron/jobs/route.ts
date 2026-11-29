import { timingSafeEqual } from 'node:crypto';
import { getPayload } from 'payload';

import config from '@payload-config';
import { cleanupLeadPhotos } from '@/photos/retention';

export const dynamic = 'force-dynamic';

function authorized(header: string | null, secret: string): boolean {
  const expected = `Bearer ${secret}`;
  if (!header || header.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(header), Buffer.from(expected));
}

/**
 * Runs Payload's queued jobs, including scheduled publish and unpublish
 * (CP-4.3), then the customer photo retention pass (CP-6.3). Call it from the
 * host's cron with `Authorization: Bearer $CRON_SECRET`; see docs/OPERATIONS.md.
 */
export async function GET(request: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return Response.json(
      { ok: false, error: 'CRON_SECRET is not configured.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  if (!authorized(request.headers.get('authorization'), secret)) {
    return Response.json(
      { ok: false, error: 'Unauthorized.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const payload = await getPayload({ config });
  const result = await payload.jobs.run({ allQueues: true, limit: 100, overrideAccess: true });

  // Unclaimed photo uploads and leads past their retention date are removed
  // here so the job needs no second cron entry (docs/STORAGE.md §5).
  const photos = await cleanupLeadPhotos({ payload }).catch((error: unknown) => {
    payload.logger.error({ err: error, msg: 'Customer photo retention pass failed' });
    return null;
  });

  return Response.json(
    {
      ok: true,
      noJobsRemaining: result.noJobsRemaining ?? false,
      remaining: result.remainingJobsFromQueried,
      retention: photos,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

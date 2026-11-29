import type { Payload } from 'payload';

import { COUNT_LIMITS, PHOTO_LIMITS } from '../cms/limits';
import { verifyPhotoToken } from './token';

/**
 * Redeems a photo token when a lead is submitted (CP-6.3, docs/API.md §5).
 *
 * Only photos that are still unclaimed are attached, so a token cannot steal a
 * photo that already belongs to another lead. Photos are capped again here
 * because the token is the only thing linking an upload to an enquiry.
 */
export async function attachLeadPhotos({
  payload,
  token,
  leadId,
  secret = process.env.PAYLOAD_SECRET,
  now = new Date(),
}: {
  payload: Payload;
  token: string | undefined;
  leadId: number | string;
  secret?: string;
  now?: Date;
}): Promise<number> {
  if (!token) return 0;

  let ids: number[] | null;
  try {
    ids = verifyPhotoToken(token, { secret, now });
  } catch {
    ids = null;
  }
  if (!ids) return 0;

  const unclaimed = await payload.find({
    collection: 'lead-photos',
    where: {
      and: [{ id: { in: ids } }, { lead: { exists: false } }],
    },
    limit: COUNT_LIMITS.leadPhotos.max,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  });

  const attach = unclaimed.docs.slice(0, COUNT_LIMITS.leadPhotos.max).map((photo) => photo.id);

  if (attach.length === 0) return 0;

  await payload.update({
    collection: 'lead-photos',
    where: { id: { in: attach } },
    data: { lead: Number(leadId) },
    depth: 0,
    overrideAccess: true,
  });

  return attach.length;
}

/** Tokens are only useful for a short time; exported for the docs and tests. */
export const PHOTO_TOKEN_TTL_MS = PHOTO_LIMITS.tokenTtlMs;

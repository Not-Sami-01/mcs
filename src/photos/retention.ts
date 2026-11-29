import type { CollectionBeforeDeleteHook, Payload } from 'payload';

import { PHOTO_LIMITS } from '../cms/limits';
import { supabasePhotoStore, type PhotoStore } from './storage';

/**
 * Customer photo deletion (CP-6.3, docs/STORAGE.md §5).
 *
 * Three callers share this: the leads collection when a lead is permanently
 * deleted, the staff delete tool, and the retention job. Deleting the object
 * unpins the CID, but copies already fetched cannot be recalled — which is why
 * the bytes in the bucket are ciphertext.
 *
 * Deletes are best-effort per photo: one unreachable object must not stop the
 * rest from being removed or the database row from being cleared.
 */

export async function deletePhotoDocuments({
  payload,
  photos,
  store = supabasePhotoStore(),
}: {
  payload: Payload;
  photos: { id: number | string; storageKey: string }[];
  store?: PhotoStore | null;
}): Promise<number> {
  let deleted = 0;

  for (const photo of photos) {
    if (store) {
      await store.delete(photo.storageKey).catch((error: unknown) => {
        payload.logger.error({
          err: error,
          msg: `Encrypted photo ${photo.id} could not be removed from the bucket`,
        });
      });
    }

    try {
      await payload.delete({
        collection: 'lead-photos',
        id: photo.id,
        overrideAccess: true,
      });
      deleted += 1;
    } catch (error) {
      payload.logger.error({ err: error, msg: `Photo ${photo.id} could not be deleted` });
    }
  }

  return deleted;
}

/**
 * Removes every photo attached to one lead when the lead is permanently
 * deleted. Runs *before* the lead row goes: the database clears `lead_id` on
 * delete (`ON DELETE set null`), so afterwards the photos could no longer be
 * found.
 */
export const cascadeLeadPhotos: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const payload = req.payload;

  const photos = await payload
    .find({
      collection: 'lead-photos',
      where: { lead: { equals: id } },
      limit: 100,
      depth: 0,
      pagination: false,
      overrideAccess: true,
      req,
    })
    .catch(() => null);

  if (!photos || photos.docs.length === 0) return;

  await deletePhotoDocuments({ payload, photos: photos.docs });
};

export type PhotoCleanup = { orphans: number; expired: number; leads: number };

/**
 * Retention pass, run by the cron route (docs/OPERATIONS.md §3).
 *
 * - Uploads never claimed by a lead after an hour are removed.
 * - A lead whose `retainUntil` has passed is deleted with its photos; that
 *   date is stamped on arrival from `site-settings.retentionMonths` (Q12).
 *
 * Capped per run so a backlog cannot time out the cron request. Nothing is
 * deleted when the bucket is unreachable: without a store the ciphertext could
 * never be removed, so the rows stay and the next run retries.
 */
export async function cleanupLeadPhotos({
  payload,
  store = supabasePhotoStore(),
  now = new Date(),
  limit = 100,
}: {
  payload: Payload;
  store?: PhotoStore | null;
  now?: Date;
  limit?: number;
}): Promise<PhotoCleanup> {
  if (!store) return { orphans: 0, expired: 0, leads: 0 };

  const orphanBefore = new Date(now.getTime() - PHOTO_LIMITS.orphanAfterMs);

  const orphans = await payload.find({
    collection: 'lead-photos',
    where: {
      and: [{ lead: { exists: false } }, { createdAt: { less_than: orphanBefore.toISOString() } }],
    },
    limit,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  });

  const orphanCount = await deletePhotoDocuments({ payload, photos: orphans.docs, store });

  const expiredLeads = await payload.find({
    collection: 'leads',
    where: { retainUntil: { less_than: now.toISOString() } },
    limit,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  });

  let expired = 0;
  let leads = 0;

  for (const lead of expiredLeads.docs) {
    const photos = await payload.find({
      collection: 'lead-photos',
      where: { lead: { equals: lead.id } },
      limit: 100,
      depth: 0,
      pagination: false,
      overrideAccess: true,
    });

    expired += await deletePhotoDocuments({ payload, photos: photos.docs, store });

    try {
      // `trash` is off the table: retention means the record is gone, not binned.
      await payload.delete({ collection: 'leads', id: lead.id, overrideAccess: true });
      leads += 1;
    } catch (error) {
      payload.logger.error({ err: error, msg: `Expired lead ${lead.id} could not be deleted` });
    }
  }

  return { orphans: orphanCount, expired, leads };
}

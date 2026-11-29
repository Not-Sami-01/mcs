import { createHmac } from 'node:crypto';
import type { Payload } from 'payload';

import { hashIp } from '../audit/log';
import { COUNT_LIMITS, PHOTO_LIMITS } from '../cms/limits';
import { checkRateLimit } from '../leads/rate-limit';
import { requestIp, verifyTurnstile } from '../leads/turnstile';
import { encryptPhoto, loadEncryptionKey, type PhotoKey } from './crypto';
import { preparePhoto } from './image';
import { supabasePhotoStore, newPhotoKey, type PhotoStore } from './storage';
import { signPhotoToken } from './token';

/**
 * `POST /api/public/leads/photos` (CP-6.3, docs/API.md §5).
 *
 * Count and size are checked first because they are cheap; Turnstile and the
 * rate limit follow; only then is each file decoded, re-encoded, encrypted and
 * stored. A failure part-way through removes everything already written, so an
 * upload either produces a complete set of photos or none.
 *
 * Returns a short-lived token that the lead submission redeems. The visitor
 * never learns a storage key, an id or a decryption detail.
 */

export const PHOTO_RATE_LIMIT = { limit: 10, windowMs: 15 * 60 * 1000 } as const;

export type PhotoUploadResult =
  | { ok: true; token: string; count: number }
  | {
      ok: false;
      status: 400 | 403 | 413 | 429 | 503;
      code: 'VALIDATION' | 'SPAM' | 'RATE_LIMITED' | 'TOO_LARGE' | 'UNAVAILABLE';
      message: string;
    };

function limiterKey(headers: Headers): string {
  const hashed = hashIp(headers);
  if (hashed) return hashed;

  const ip = requestIp(headers);
  return ip ? createHmac('sha256', 'mcs-rate-limit').update(ip).digest('hex') : 'unknown';
}

export async function uploadLeadPhotos({
  payload,
  files,
  headers,
  turnstileToken,
  store,
  key,
  verify = verifyTurnstile,
  now = new Date(),
  secret,
}: {
  payload: Payload;
  files: File[];
  headers: Headers;
  turnstileToken?: string;
  /** Signing key for the upload token; defaults to `PAYLOAD_SECRET`. */
  secret?: string;
  /** Injected in tests; defaults to Supabase Storage. */
  store?: PhotoStore | null;
  key?: PhotoKey | null;
  verify?: typeof verifyTurnstile;
  now?: Date;
}): Promise<PhotoUploadResult> {
  const maximum = COUNT_LIMITS.leadPhotos.max;

  if (files.length === 0) {
    return {
      ok: false,
      status: 400,
      code: 'VALIDATION',
      message: 'Choose at least one photo.',
    };
  }

  if (files.length > maximum) {
    return {
      ok: false,
      status: 400,
      code: 'VALIDATION',
      message: `Send up to ${maximum} photos at a time.`,
    };
  }

  if (files.some((file) => file.size > PHOTO_LIMITS.maxBytes)) {
    return {
      ok: false,
      status: 413,
      code: 'TOO_LARGE',
      message: 'Each photo must be 2 MB or smaller.',
    };
  }

  const turnstile = await verify({ token: turnstileToken, remoteIp: requestIp(headers) });

  if (turnstile === 'invalid') {
    return {
      ok: false,
      status: 403,
      code: 'SPAM',
      message: 'The spam check failed. Please reload the page and try again.',
    };
  }
  if (turnstile === 'unavailable') {
    return {
      ok: false,
      status: 503,
      code: 'UNAVAILABLE',
      message: 'The spam check is not available right now. Please call us instead.',
    };
  }

  const limited = await checkRateLimit({
    payload,
    key: `photo-uploads:${limiterKey(headers)}`,
    ...PHOTO_RATE_LIMIT,
    now,
  });

  if (!limited.allowed) {
    return {
      ok: false,
      status: 429,
      code: 'RATE_LIMITED',
      message: 'Too many uploads from this connection. Please try again in a little while.',
    };
  }

  let photoKey: PhotoKey | null;
  try {
    photoKey = key === undefined ? loadEncryptionKey() : key;
  } catch (error) {
    payload.logger.error({
      err: error,
      msg: 'Customer photo encryption key is misconfigured',
    });
    photoKey = null;
  }

  const photoStore = store === undefined ? supabasePhotoStore() : store;

  if (!photoKey || !photoStore) {
    return {
      ok: false,
      status: 503,
      code: 'UNAVAILABLE',
      message: 'Photo uploads are not available right now. Please send the form without photos.',
    };
  }

  const activeStore = photoStore;
  const activeKey = photoKey;
  const created: { id: number | string; key: string }[] = [];

  async function rollBack() {
    for (const entry of created.splice(0)) {
      await activeStore.delete(entry.key).catch(() => undefined);
      await payload
        .delete({ collection: 'lead-photos', id: entry.id, overrideAccess: true })
        .catch(() => undefined);
    }
  }

  for (const file of files) {
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.length > PHOTO_LIMITS.maxBytes) {
      await rollBack();
      return {
        ok: false,
        status: 413,
        code: 'TOO_LARGE',
        message: 'Each photo must be 2 MB or smaller.',
      };
    }

    const prepared = await preparePhoto(bytes);
    if (!prepared.ok) {
      await rollBack();
      return { ok: false, status: 400, code: 'VALIDATION', message: prepared.message };
    }

    const encrypted = encryptPhoto(prepared.photo.data, activeKey);
    const storageKey = newPhotoKey();

    try {
      await activeStore.put(storageKey, encrypted.ciphertext);

      const document = await payload.create({
        collection: 'lead-photos',
        data: {
          storageKey,
          contentType: prepared.photo.contentType,
          bytes: prepared.photo.data.length,
          width: prepared.photo.width,
          height: prepared.photo.height,
          iv: encrypted.iv,
          authTag: encrypted.authTag,
          keyId: encrypted.keyId,
        },
        depth: 0,
        overrideAccess: true,
      });

      created.push({ id: document.id, key: storageKey });
    } catch (error) {
      payload.logger.error({ err: error, msg: 'Customer photo could not be stored' });
      await rollBack();
      return {
        ok: false,
        status: 503,
        code: 'UNAVAILABLE',
        message: 'Your photos could not be uploaded. Please send the form without photos.',
      };
    }
  }

  return {
    ok: true,
    token: signPhotoToken(
      created.map((entry) => Number(entry.id)),
      { now, secret },
    ),
    count: created.length,
  };
}

import { createHmac, timingSafeEqual } from 'node:crypto';

import { PHOTO_LIMITS } from '../cms/limits';

/**
 * Short-lived proof that a photo upload belongs to the visitor who made it
 * (CP-6.3, docs/API.md §5).
 *
 * `POST /api/public/leads/photos` stores encrypted photos with no lead attached
 * and answers with a token. The lead submission redeems that token, so an
 * upload cannot be attached to somebody else's enquiry by guessing ids. The
 * token is signed with the Payload secret and expires quickly.
 */

const VERSION = 'v1';
const TOKEN_PATTERN = /^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

export type PhotoTokenPayload = { ids: number[]; exp: number };

function sign(secret: string, value: string): Buffer {
  return createHmac('sha256', secret).update(value).digest();
}

function secretOf(secret: string | undefined): string {
  const value = secret?.trim();
  if (!value) throw new Error('PAYLOAD_SECRET is required to sign photo tokens.');
  return value;
}

export function signPhotoToken(
  ids: number[],
  {
    secret = process.env.PAYLOAD_SECRET,
    now = new Date(),
    ttlMs = PHOTO_LIMITS.tokenTtlMs,
  }: { secret?: string; now?: Date; ttlMs?: number } = {},
): string {
  const payload: PhotoTokenPayload = {
    ids: [...new Set(ids.filter((id) => Number.isInteger(id) && id > 0))],
    exp: Math.floor((now.getTime() + ttlMs) / 1000),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const unsigned = `${VERSION}.${encoded}`;
  const signature = sign(secretOf(secret), unsigned).toString('base64url');

  return `${unsigned}.${signature}`;
}

/** Returns the photo ids when the token is genuine and unexpired; null otherwise. */
export function verifyPhotoToken(
  token: string | undefined,
  { secret = process.env.PAYLOAD_SECRET, now = new Date() }: { secret?: string; now?: Date } = {},
): number[] | null {
  if (!token || !TOKEN_PATTERN.test(token)) return null;

  const [version, encoded, signature] = token.split('.');
  if (version !== VERSION) return null;

  const expected = sign(secretOf(secret), `${VERSION}.${encoded}`);
  const provided = Buffer.from(signature, 'base64url');
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString()) as PhotoTokenPayload;
    if (typeof payload.exp !== 'number' || payload.exp * 1000 <= now.getTime()) return null;
    if (!Array.isArray(payload.ids)) return null;

    const ids = payload.ids.filter((id) => Number.isInteger(id) && id > 0);
    return ids.length > 0 ? ids : null;
  } catch {
    return null;
  }
}

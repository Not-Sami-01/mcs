import { describe, expect, it } from 'vitest';

import { signPhotoToken, verifyPhotoToken } from './token';

const secret = 'test-photo-token-secret';
const now = new Date('2026-11-29T10:00:00Z');

describe('photo upload tokens (docs/API.md §5)', () => {
  it('round-trips the uploaded photo ids', () => {
    const token = signPhotoToken([4, 5], { secret, now });

    expect(verifyPhotoToken(token, { secret, now })).toEqual([4, 5]);
  });

  it('rejects an expired token', () => {
    const token = signPhotoToken([4], { secret, now, ttlMs: 1_000 });
    const later = new Date(now.getTime() + 1_001);

    expect(verifyPhotoToken(token, { secret, now: later })).toBeNull();
  });

  it('rejects a tampered payload', () => {
    const token = signPhotoToken([4], { secret, now });
    const [version, , signature] = token.split('.');
    const forged = Buffer.from(JSON.stringify({ ids: [99], exp: 9_999_999_999 })).toString(
      'base64url',
    );

    expect(verifyPhotoToken(`${version}.${forged}.${signature}`, { secret, now })).toBeNull();
  });

  it('rejects another secret and malformed values', () => {
    const token = signPhotoToken([4], { secret, now });

    expect(verifyPhotoToken(token, { secret: 'other', now })).toBeNull();
    expect(verifyPhotoToken('', { secret, now })).toBeNull();
    expect(verifyPhotoToken('v1.abc', { secret, now })).toBeNull();
    expect(verifyPhotoToken('nonsense', { secret, now })).toBeNull();
  });

  it('drops duplicate and invalid ids when signing', () => {
    const token = signPhotoToken([3, 3, 0, -1], { secret, now });

    expect(verifyPhotoToken(token, { secret, now })).toEqual([3]);
  });
});

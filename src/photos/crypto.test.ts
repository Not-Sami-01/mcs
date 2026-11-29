import { randomBytes } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { decryptPhoto, encryptPhoto, loadEncryptionKey } from './crypto';

const key = { id: 'test', key: randomBytes(32) };
const plaintext = Buffer.from('not really a photo, but the bytes do not matter');

describe('customer photo encryption (docs/STORAGE.md §5)', () => {
  it('round-trips the exact bytes', () => {
    const encrypted = encryptPhoto(plaintext, key);

    expect(encrypted.ciphertext.equals(plaintext)).toBe(false);
    expect(encrypted.keyId).toBe('test');
    expect(Buffer.from(encrypted.iv, 'base64')).toHaveLength(12);

    const decrypted = decryptPhoto({
      ciphertext: encrypted.ciphertext,
      iv: encrypted.iv,
      authTag: encrypted.authTag,
      key: key.key,
    });

    expect(decrypted.equals(plaintext)).toBe(true);
  });

  it('uses a fresh IV for every photo', () => {
    const first = encryptPhoto(plaintext, key);
    const second = encryptPhoto(plaintext, key);

    expect(first.iv).not.toBe(second.iv);
    expect(first.ciphertext.equals(second.ciphertext)).toBe(false);
  });

  it('refuses tampered ciphertext instead of returning garbage', () => {
    const encrypted = encryptPhoto(plaintext, key);
    encrypted.ciphertext[0] ^= 0xff;

    expect(() =>
      decryptPhoto({
        ciphertext: encrypted.ciphertext,
        iv: encrypted.iv,
        authTag: encrypted.authTag,
        key: key.key,
      }),
    ).toThrow();
  });

  it('refuses a wrong key', () => {
    const encrypted = encryptPhoto(plaintext, key);

    expect(() =>
      decryptPhoto({
        ciphertext: encrypted.ciphertext,
        iv: encrypted.iv,
        authTag: encrypted.authTag,
        key: randomBytes(32),
      }),
    ).toThrow();
  });

  it('reads a valid key and its id from the environment', () => {
    const encoded = randomBytes(32).toString('base64');

    expect(loadEncryptionKey({ UPLOAD_ENCRYPTION_KEY: encoded })).toMatchObject({ id: 'v1' });
    expect(
      loadEncryptionKey({
        UPLOAD_ENCRYPTION_KEY: encoded,
        UPLOAD_ENCRYPTION_KEY_ID: '2026-11',
      }),
    ).toMatchObject({ id: '2026-11' });
  });

  it('returns null when no key is configured and throws when it is malformed', () => {
    expect(loadEncryptionKey({})).toBeNull();
    expect(() => loadEncryptionKey({ UPLOAD_ENCRYPTION_KEY: 'too-short' })).toThrow(
      /32 random bytes/,
    );
  });
});

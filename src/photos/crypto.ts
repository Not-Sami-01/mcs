import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

/**
 * Customer photo encryption (CP-6.3, docs/STORAGE.md §5).
 *
 * A bucket is only private while every access path stays private, so a photo
 * is treated as public unless the stored bytes are useless on their own. Each
 * file is encrypted with AES-256-GCM and a fresh 12-byte IV; the bucket only
 * ever holds ciphertext. The GCM tag makes a tampered object fail to decrypt
 * instead of returning garbage.
 */

export const IV_BYTES = 12;

export type PhotoKey = { id: string; key: Buffer };

/**
 * Reads the active photo key. `null` when the environment has none (uploads
 * answer 503 while reads keep working); throws when the key is malformed so a
 * misconfigured deployment fails loudly instead of writing unreadable photos.
 */
export function loadEncryptionKey(
  env: Record<string, string | undefined> = process.env,
): PhotoKey | null {
  const encoded = env.UPLOAD_ENCRYPTION_KEY?.trim();
  if (!encoded) return null;

  const key = Buffer.from(encoded, 'base64');
  if (key.length !== 32) {
    // Never print the value (docs/SECURITY.md rule 12).
    throw new Error('UPLOAD_ENCRYPTION_KEY must be 32 random bytes, base64 encoded.');
  }

  return { id: env.UPLOAD_ENCRYPTION_KEY_ID?.trim() || 'v1', key };
}

export type EncryptedPhoto = {
  ciphertext: Buffer;
  /** Base64 of the 12-byte IV, stored in `lead-photos`. */
  iv: string;
  /** Base64 GCM authentication tag, stored in `lead-photos`. */
  authTag: string;
  keyId: string;
};

export function encryptPhoto(plaintext: Buffer, photoKey: PhotoKey): EncryptedPhoto {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv('aes-256-gcm', photoKey.key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);

  return {
    ciphertext,
    iv: iv.toString('base64'),
    authTag: cipher.getAuthTag().toString('base64'),
    keyId: photoKey.id,
  };
}

/** Decrypts one photo in memory. Throws when the bytes or tag do not match. */
export function decryptPhoto({
  ciphertext,
  iv,
  authTag,
  key,
}: {
  ciphertext: Buffer;
  iv: string;
  authTag: string;
  key: Buffer;
}): Buffer {
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64'));
  decipher.setAuthTag(Buffer.from(authTag, 'base64'));
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

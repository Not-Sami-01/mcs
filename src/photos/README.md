# photos

## Overview

Encrypted customer-photo pipeline for leads: browser pre-resize, server verification, AES-256-GCM encryption, Supabase object storage, token redemption and retention cleanup.

## Interface

- `resizePhoto` — browser canvas resize to JPEG; returns `null` outside a browser or on failure [`client-resize.ts:resizePhoto`].
- `sniffImageType`, `PreparedPhoto`, `preparePhoto` — magic-byte type check, orientation, downscale and metadata-stripping JPEG re-encode [`image.ts:preparePhoto`].
- `IV_BYTES`, `PhotoKey`, `loadEncryptionKey`, `EncryptedPhoto`, `encryptPhoto`, `decryptPhoto` — 32-byte key loading and AES-256-GCM [`crypto.ts:loadEncryptionKey`].
- `PhotoStore`, `newPhotoKey`, `supabasePhotoStore` — `leads/<uuid>.bin` ciphertext objects with no-store caching [`storage.ts:supabasePhotoStore`].
- `PHOTO_TOKEN_TTL_MS`, `signPhotoToken`, `verifyPhotoToken` — HMAC-signed, expiring, single-purpose photo token [`token.ts:signPhotoToken`].
- `uploadLeadPhotos`, `PHOTO_RATE_LIMIT` — the upload path used by `POST /api/public/leads/photos` [`upload.ts:uploadLeadPhotos`].
- `attachLeadPhotos` — redeems a token and attaches only still-unclaimed photos [`attach.ts:attachLeadPhotos`].
- `deletePhotoDocuments`, `cascadeLeadPhotos`, `cleanupLeadPhotos`, `PhotoCleanup` — deletion, lead cascade and retention job [`retention.ts:cleanupLeadPhotos`].

## Invariants

- Nothing from the browser is trusted: type comes from magic bytes, files are decoded/re-encoded, metadata (including GPS) is removed and the result is always JPEG [`image.ts:preparePhoto`].
- Each stored object is ciphertext; the database holds only IV, auth tag, key id and dimensions [`crypto.ts:encryptPhoto`].
- Uploads are all-or-nothing: any failure deletes already written objects and rows [`upload.ts:uploadLeadPhotos`].
- A token is HMAC-signed with `PAYLOAD_SECRET`, expires after 30 minutes and attaches at most three photos [`token.ts:signPhotoToken`] [`attach.ts:attachLeadPhotos`].
- Uploads require a working encryption key and store; otherwise the endpoint answers 503 rather than pretending to save [`upload.ts:uploadLeadPhotos`].
- Deletion is best-effort per photo; retention is capped per run and refuses to delete database rows when the bucket is unreachable [`retention.ts:cleanupLeadPhotos`].
- Unclaimed uploads older than one hour and leads past `retainUntil` are removed by the cron pass [`retention.ts:cleanupLeadPhotos`].

## Side Effects

- Writes and deletes S3 objects in the shared Supabase bucket under `leads/`.
- Creates/updates/deletes `lead-photos` and `leads` rows with `overrideAccess: true`.
- Uses Cloudflare Turnstile and the shared `rate-limits` table.
- Logs errors and never echoes storage keys or decryption details to visitors.

## Verification

- Run: `pnpm test`

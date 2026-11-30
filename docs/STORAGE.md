# STORAGE — Supabase Storage

> **Status:** migrated from Filebase to Supabase Storage on 2026-11-30. The `media` pipeline (CP-1.1) is unchanged in behaviour: S3 adapter → single bucket `vaultifier`, prefix `media/`, WebP/AVIF variants, required alt, size caps. **Delivery path** (CP-1.1 spike, 2026-11-19; ADR-015): Payload's media route now, direct Supabase public URLs once the bucket is public. **Customer photo pipeline (section 5) implemented (CP-6.3, 2026-11-29).** Update when buckets, env vars or the upload pipeline change.
> Connection facts were checked against Supabase's S3 documentation on 2026-11-30. Re-check the endpoint, region and keys in the Supabase dashboard when the project changes.

---

## 1. What Supabase Storage is, and the one thing to remember

Supabase Storage is an object store with an S3-compatible API. You use the normal S3 API and AWS SDK; the Supabase S3 protocol must be enabled once in Storage → S3 settings. Objects are addressed by bucket and key, and a bucket is either **private** (signed URLs or authenticated API only) or **public** (anonymous URLs work).

Consequences for this project:

- Site images, product images and safety PDFs are meant to be public. A public bucket is fine for them.
- **Customer photos are sensitive. They are encrypted by our server before upload** (section 5), so even a bucket made public by mistake reveals only ciphertext.
- **There is no object versioning.** An overwrite or delete is permanent; use a new key per upload (for example `media/<uuid>-<hash>.webp`) so caches never serve stale files.
- Replication is not a backup of mistakes. Keep an independent copy (section 8).

---

## 2. Connection details

| Item            | Value                                                                                                                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| API             | S3-compatible, AWS Signature V4 only; enable the S3 protocol in Storage → S3 settings                                                                                                            |
| Endpoint        | `https://<project-ref>.storage.supabase.co/storage/v1/s3` (direct storage host, best upload throughput). `https://<project-ref>.supabase.co/storage/v1/s3` also works. Env var, never hard-coded |
| Region          | The project's region exactly as shown in Storage → S3 settings (e.g. `ap-southeast-1`). Env var                                                                                                  |
| Addressing      | Path-style (`forcePathStyle: true`) — required by Supabase's S3 endpoint                                                                                                                         |
| Credentials     | S3 access key ID and secret from Storage → S3 Access Keys. **Not** the anon/service_role API keys. Server only; the secret is shown once                                                         |
| Rate limit      | Governed by the project plan; keep one S3 client per process                                                                                                                                     |
| Object ACLs     | Not the mechanism to use — set bucket visibility in the dashboard, not per object                                                                                                                |
| Pre-signed URLs | Supported for upload and download (default 1 hour)                                                                                                                                               |
| Versioning      | **Not supported.** Overwrites and deletes are permanent                                                                                                                                          |
| Large files     | Multipart upload is supported by the S3 endpoint. Not relevant here                                                                                                                              |

---

## 3. Buckets

**Decision (2026-11-19, human): one bucket, `vaultifier`.** It is created in the Supabase dashboard and stays **private by default**. The app serves media through Payload's media route until the bucket is deliberately made public (section 4). A separate bucket per environment (`-staging`, `-dev`) is still the right move once those environments exist; until then the key prefixes must stay disjoint.

| Prefix in `vaultifier` | Contents                                              | Access                                  | Encryption                                             |
| ---------------------- | ----------------------------------------------------- | --------------------------------------- | ------------------------------------------------------ |
| `media/...`            | Site images, product images, blog images, safety PDFs | Public once the bucket is public        | None needed                                            |
| `leads/...`            | Customer inspection photos                            | Private bucket, **but ciphertext only** | **Mandatory**, AES-256-GCM by our server before upload |

### Key naming

```
media:   media/2026/<uuid>-<contenthash>.<ext>
photos:  leads/<leadId>/<uuid>.bin          # ciphertext only
```

Never put names, phone numbers or other personal data in keys.

### Migrating existing objects

Uploads lived in the old Filebase bucket until they were copied.

**Done 2026-11-30.** The `vaultifier` bucket was created through the S3 compatibility API, then all **132 objects** (1.73 MB, all under `media/`; no `leads/` objects existed) were copied from Filebase preserving keys, `Content-Type`, `Cache-Control` and metadata. A SHA-256 comparison of every object on both sides matched 132/132 with no missing, extra or type-mismatched keys. `leads/` object count was 0 on both sides. The app then passed the media integration suite (5/5) and the `/media-test` E2E against Supabase.

Switching a new environment:

1. Create the Supabase bucket and S3 access keys; set the six `SUPABASE_STORAGE_*` variables.
2. Copy objects preserving keys (`aws s3 sync` with one profile per endpoint, `rclone` with one remote per provider, or a small `GetObject`→`PutObject` loop).
3. Compare `media/` and `leads/` counts and hashes, then restart. The database stores filenames, not URLs, so no row rewrite is needed.
4. Keep read access to the old bucket until the new copy is verified. The Filebase bucket and its keys are still in `.env.local` for that reason; delete them once the cut-over is signed off.

---

## 4. Public media pipeline (Payload `media` collection)

1. Editor uploads in the admin panel or inline media picker.
2. Server validates: allowed types (JPEG, PNG, WebP, AVIF, and PDF for safety documents), size caps (images 8 MB, PDFs 10 MB; tune), real type by content, dimensions cap.
3. sharp generates sizes and modern formats. Original metadata (EXIF) is stripped from images.
4. Files upload through the Payload S3 storage adapter configured with the Supabase endpoint and the `vaultifier` bucket (`SUPABASE_STORAGE_BUCKET`).
5. `alt` text is required. No alt, no save.

### Delivery path (decided — ADR-015)

**Chosen: Payload's media route (`/api/media/file/…`) at launch. Direct Supabase Storage (`https://<ref>.supabase.co/storage/v1/object/public/vaultifier/<key>`) once the bucket is deliberately made public. No Next image optimizer in the hot path.**

| Path                                                                                            | What it does                                                                                                                                                                                                                          | Verdict                                                                                                                            |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Supabase public URL** `https://<ref>.supabase.co/storage/v1/object/public/vaultifier/media/…` | Served by Supabase's CDN; requires the bucket to be public. No paid plan gate like Filebase's public buckets, but leaving it private is still the safer default until the switch is verified                                          | **Env-only flip** (`SUPABASE_STORAGE_PUBLIC_BASE_URL`) once verified with an anonymous `curl`                                      |
| **Payload media route** `/api/media/file/…?prefix=media`                                        | 200 + ETag + correct content-type. It does an S3 HEAD then GET per cache miss. Response carries `Cache-Control: public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800`, so repeat views and a CDN avoid the function | **Current path.** Works with the private bucket; this is what the `/media-test` page and the live site use                         |
| **Next image optimizer** `/_next/image`                                                         | 400 `"url" parameter is not allowed` for `?prefix=media`: Next 16's default `images.localPatterns` is `{pathname: '**', search: ''}` and `search` matches as an exact string (gotcha 23)                                              | **Not used.** Upload already generates thumb/card/hero variants in WebP + AVIF, and Vercel image optimization is metered (ADR-012) |
| **Cloudflare in front**                                                                         | Not testable yet — no domain exists (Q9)                                                                                                                                                                                              | **Planned later** once the domain exists; can front either path                                                                    |
| **IPFS gateway URLs**                                                                           | Removed with the Filebase migration                                                                                                                                                                                                   | **N/A**                                                                                                                            |

**The flip (one env var, no re-upload):** make the bucket public in the Supabase dashboard, verify with an anonymous `curl` of the public URL, then set `SUPABASE_STORAGE_PUBLIC_BASE_URL=https://<ref>.supabase.co/storage/v1/object/public/vaultifier`. `src/payload.config.ts` passes a per-collection `generateFileURL` to the storage plugin only when that var is set, so every `url` and size URL is rewritten to the direct form on read. Empty value = Payload route, nothing else changes. **Public does not mean safe for customer photos** — they stay encrypted before upload.

**Two traps when flipping:** (1) a bucket created through the S3 API (`CreateBucket`) or with the S3 keys is **private** — the S3 credentials in `.env.local` cannot change visibility, only the dashboard toggle or `supabase.storage.updateBucket(id, { public: true })` with the `service_role` key can, and until one of those runs the public URL returns `400 {"error":"Bucket not found"}`. (2) The value is the **public object origin** ending in `/object/public/vaultifier` — not the S3 endpoint `…/storage/v1/s3` and not the bucket without the `/object/public` segment; a wrong value rewrites every media URL and breaks all images at once.

Whatever path serves the bytes: versioned keys should carry a long `Cache-Control` at upload time, and if `next/image` is ever pointed at Payload media URLs, set `images.localPatterns` narrowly (exact pathname **and** exact `search`, gotcha 23) or `remotePatterns` for the Supabase host. The Payload route sets that header through `media.upload.modifyResponseHeaders` (CP-8.2); it does not remove the two S3 round trips on a cache miss, which is why LCP still depends on a public bucket or Cloudflare.

---

## 5. Customer photo pipeline (inspection form) — implemented CP-6.3

Goal: staff can see a customer's photo; nobody else can, even if a bucket is exposed or a URL leaks.

1. **Client:** resize to 1600 px on the longest side and compress to JPEG in a canvas (`src/photos/client-resize.ts`) before upload — small on slow 4G and under hosting body limits. The form still submits without JavaScript, just without photos.
2. **Server route** `POST /api/public/leads/photos` (`src/app/api/public/leads/photos/route.ts`, service `src/photos/upload.ts`; rate limited, Turnstile):
   - Count (max 3), size (max 2 MB each after resizing), real file type by magic bytes (JPEG, PNG, WebP only).
   - Decode and **re-encode** with sharp to a 1600 px JPEG. This drops all metadata, including GPS location, and neutralises malformed or polyglot files.
   - **Encrypt** with AES-256-GCM using a random 12-byte IV per file. Key from `UPLOAD_ENCRYPTION_KEY` (32 random bytes, base64). Store `iv`, `authTag` and `keyId` in `lead-photos` metadata, ciphertext in the bucket.
   - Upload under the `leads/` prefix with a random key (ciphertext only — this is what protects the photo even if the bucket becomes public).
   - Return a short-lived signed `photoToken` (30 minutes, `PAYLOAD_SECRET`) that `POST /api/public/leads` redeems; only unclaimed photos can be attached, at most 3.
   - A failed file rolls back the whole batch (objects and rows).
3. **Staff viewing:** `GET /api/staff/lead-photos/[id]` checks session, two-factor state and role, fetches ciphertext, decrypts in memory, streams with `Cache-Control: private, no-store` and `X-Content-Type-Options: nosniff`. The lead panel renders thumbnails through the same route. `DELETE` on the same path is Super Admin only and audited.
4. **Cleanup:** the cron pass (`cleanupLeadPhotos`, called by `/api/cron/jobs`) deletes uploads with no lead after an hour, and deletes leads past `retainUntil` together with their photos (capped per run; skipped entirely when the bucket is unreachable). Deleting a lead from the admin removes its photos first. A deleted object cannot be recovered — Supabase has no versioning — which is another reason encryption and retention failures must fail closed.
5. **Key rotation:** `lead-photos.keyId` records which key encrypted each file. The viewer refuses a photo written under a different key rather than guessing, so introduce a new key and re-encrypt by job before retiring the old one. Never log keys or plaintext.

Never: keep the original uploaded bytes, put plaintext photos anywhere in the bucket, use presigned public GET links for customer photos, or log file contents.

---

## 6. Environment variables

| Name                                 | Purpose                                                                                |
| ------------------------------------ | -------------------------------------------------------------------------------------- |
| `SUPABASE_STORAGE_ENDPOINT`          | S3-compatible endpoint (`https://<ref>.storage.supabase.co/storage/v1/s3`)             |
| `SUPABASE_STORAGE_REGION`            | Project region as shown in Storage → S3 settings                                       |
| `SUPABASE_STORAGE_ACCESS_KEY_ID`     | S3 access key ID                                                                       |
| `SUPABASE_STORAGE_SECRET_ACCESS_KEY` | S3 secret access key                                                                   |
| `SUPABASE_STORAGE_BUCKET`            | The single bucket that holds all uploads (`vaultifier`)                                |
| `SUPABASE_STORAGE_PUBLIC_BASE_URL`   | Public object origin used to build media URLs; empty = serve via Payload's media route |
| `UPLOAD_ENCRYPTION_KEY`              | Base64 32-byte key for customer photos                                                 |
| `UPLOAD_ENCRYPTION_KEY_ID`           | Identifier of the active key                                                           |

Use different keys per environment. Rotate on suspected exposure. Values never appear in the repo, logs or docs.

---

## 7. Checks and tests

- ✅ Upload, read back (byte-identical from S3), delete round trip — `src/collections/media.integration.test.ts` (5 tests; runs locally with real credentials, **skipped in CI** where env values are placeholders).
- ✅ Alt text enforced: create without alt is rejected by the `required` field.
- ✅ Size cap enforced server-side: an 11 MB valid PDF is rejected with our `larger than the 10 MB limit` error (Payload has no built-in file size limit; `Media.ts` `beforeValidate` is the enforcement).
- ✅ Customer photo (CP-6.3): the stored bytes are **not** a valid image (ciphertext) and decrypt to a JPEG with **no** EXIF/GPS — `src/photos/upload.test.ts`, `src/photos/image.test.ts`, `src/photos/crypto.test.ts`, `src/photos/photos.integration.test.ts`.
- ✅ Wrong file type, oversize, too many files and a broken image are rejected, and a bad file in a batch rolls the batch back.
- ✅ The lead's photos are attached only through the signed token, are capped at 3, and are removed with the lead or when `retainUntil` passes (`src/photos/attach.test.ts`, `src/photos/retention.test.ts`).
- Public bucket listing is not exposed; the app never lists buckets per request.
- Staff viewer: `GET /api/staff/lead-photos/[id]` returns `401`/`403` without the right session, role and second factor; only a Super Admin gets `DELETE`. It uses the same `staffAccess` guard as the staff CSV routes (`src/staff/access.ts`), and the collection's HTTP operations are closed in the access matrix.
- Media without alt text cannot be saved.
- ✅ **Direct-URL flip:** `src/cms/media-urls.ts` `publicFileUrl` + 3 unit tests; `payload.config.ts` wires `generateFileURL` only when `SUPABASE_STORAGE_PUBLIC_BASE_URL` is set (currently empty — bucket private).
- ✅ **Test page (exit criterion):** `/media-test` (`src/app/(frontend)/media-test/page.tsx`, static, `noindex`) renders real uploads with alt + 3-variant WebP srcset and a delivery-path indicator; empty-library notice when no docs. E2E `tests/e2e/media-test.spec.ts` asserts `naturalWidth > 0` — **3/3 pass** with the staging build; production smoke: page 200 and image `src` present.
- ⏳ Re-run the media integration round trip against Supabase once the bucket and S3 keys exist; the suite skips without real credentials.

---

## 8. Backups

Supabase replicates data and has no object versioning, so replication is not a backup of mistakes. Keep an independent copy of the `vaultifier` bucket (periodic sync to another provider or a local archive) and record the schedule in `docs/OPERATIONS.md`. Photos in `leads/` follow the retention policy (Q12); do not copy them to places with weaker protection, and remember they are ciphertext only.

**CP-8.4 tooling (2026-11-30):** `scripts/mirror-bucket.mjs` (`pnpm backup:bucket`) copies every object from `SUPABASE_STORAGE_BUCKET` to `SUPABASE_STORAGE_ARCHIVE_BUCKET` (default `<bucket>-archive`), preserving keys. It only reads the live bucket and never deletes from either side; existing archive objects are skipped unless `--force`. Create the archive bucket in the Supabase dashboard first, with the same visibility as the live bucket, and give it its own lifecycle/retention if needed. Run it weekly and check the exit code. The database side uses `pnpm backup:db` and `pnpm restore:check` (see `docs/OPERATIONS.md` §4). Backups live outside git and outside the app host.

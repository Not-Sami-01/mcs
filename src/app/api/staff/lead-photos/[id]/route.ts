import { hashIp, writeAuditLog } from '@/audit/log';
import { decryptPhoto, loadEncryptionKey } from '@/photos/crypto';
import { deletePhotoDocuments } from '@/photos/retention';
import { filebasePhotoStore } from '@/photos/storage';
import { jsonResponse, staffAccess } from '@/staff/access';

/**
 * `GET|DELETE /api/staff/lead-photos/[id]` (CP-6.3, docs/API.md §4).
 *
 * The only way a customer photo is ever shown: the session, role and second
 * factor are checked, the ciphertext is fetched, decrypted in memory and
 * streamed with `Cache-Control: private, no-store`. Only a Super Admin may
 * delete one; deletion removes the object first so a row is never left pointing
 * at a photo that still exists in the bucket.
 */

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const PHOTO_ROLES = ['super-admin', 'sales-support'] as const;

type Context = { params: Promise<{ id: string }> };

async function photoId(context: Context): Promise<number | null> {
  const { id } = await context.params;
  const parsed = Number(id);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function GET(request: Request, context: Context): Promise<Response> {
  const access = await staffAccess(request, PHOTO_ROLES, 'This role cannot view customer photos.');
  if (!access.ok) return jsonResponse({ ok: false, error: access.error }, access.status);

  const id = await photoId(context);
  if (!id) return jsonResponse({ ok: false, error: 'Photo not found.' }, 404);

  const photo = await access.payload
    .findByID({ collection: 'lead-photos', id, depth: 0, overrideAccess: true })
    .catch(() => null);
  if (!photo) return jsonResponse({ ok: false, error: 'Photo not found.' }, 404);

  const store = filebasePhotoStore();
  if (!store) {
    return jsonResponse({ ok: false, error: 'Photo storage is not configured.' }, 503);
  }

  let key;
  try {
    key = loadEncryptionKey();
  } catch {
    key = null;
  }
  if (!key) {
    return jsonResponse({ ok: false, error: 'Photo encryption is not configured.' }, 503);
  }
  if (photo.keyId !== key.id) {
    // Rotation: the photo was written under another key. Never guess.
    return jsonResponse({ ok: false, error: 'This photo was encrypted with another key.' }, 500);
  }

  let image: Buffer;
  try {
    const ciphertext = await store.get(photo.storageKey);
    image = decryptPhoto({
      ciphertext,
      iv: photo.iv,
      authTag: photo.authTag,
      key: key.key,
    });
  } catch (error) {
    access.payload.logger.error({ err: error, msg: `Customer photo ${id} could not be read` });
    return jsonResponse({ ok: false, error: 'The photo could not be read.' }, 500);
  }

  return new Response(new Uint8Array(image), {
    status: 200,
    headers: {
      'Cache-Control': 'private, no-store',
      'Content-Type': photo.contentType,
      'Content-Disposition': `inline; filename="photo-${photo.id}.jpg"`,
      'Content-Length': String(image.byteLength),
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function DELETE(request: Request, context: Context): Promise<Response> {
  const access = await staffAccess(
    request,
    ['super-admin'],
    'Only a Super Admin may delete a customer photo.',
  );
  if (!access.ok) return jsonResponse({ ok: false, error: access.error }, access.status);

  const id = await photoId(context);
  if (!id) return jsonResponse({ ok: false, error: 'Photo not found.' }, 404);

  const photo = await access.payload
    .findByID({ collection: 'lead-photos', id, depth: 0, overrideAccess: true })
    .catch(() => null);
  if (!photo) return jsonResponse({ ok: false, error: 'Photo not found.' }, 404);

  const deleted = await deletePhotoDocuments({
    payload: access.payload,
    photos: [{ id: photo.id, storageKey: photo.storageKey }],
  });

  if (deleted === 0) {
    return jsonResponse({ ok: false, error: 'The photo could not be deleted.' }, 503);
  }

  await writeAuditLog({
    payload: access.payload,
    action: 'delete',
    collectionSlug: 'lead-photos',
    documentId: String(photo.id),
    actorId: access.user.id,
    summary: 'Customer photo deleted',
    ipHash: hashIp(request.headers),
  });

  return jsonResponse({ ok: true });
}

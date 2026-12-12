import { headers } from 'next/headers';

import { MEDIA_LIMITS } from '@/cms/limits';
import { getEditSession } from '@/edit/session';
import type { MediaOption } from '@/app/(edit)/actions/media';

/**
 * `POST /api/edit-media` — image upload for the inline content box.
 *
 * The content box used to post to Payload's REST endpoint (`/api/media`) from
 * the browser. That endpoint is CSRF-guarded (`csrf` in `payload.config.ts`),
 * so any origin missing from the allowlist silently reaches access control as
 * anonymous and the upload fails with 403. The editor's own session is already
 * checked server-side here, and the Local API call runs with that user and
 * `overrideAccess: false`, so media write rules still apply.
 */
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const IMAGE_TYPES = MEDIA_LIMITS.mediaMimeTypes.filter((type) => type.startsWith('image/'));

function json(body: unknown, status: number): Response {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

export async function POST(request: Request): Promise<Response> {
  const session = await getEditSession(await headers());
  if (session.status === 'anonymous') return json({ ok: false, message: 'Sign in again.' }, 401);
  if (session.status === 'totp')
    return json({ ok: false, message: 'Verify two-factor again.' }, 403);
  if (session.status === 'forbidden') {
    return json({ ok: false, message: 'You cannot upload images.' }, 403);
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  const altValue = form?.get('alt');
  const alt = typeof altValue === 'string' ? altValue.trim() : '';

  if (!(file instanceof File) || file.size === 0) {
    return json({ ok: false, message: 'Choose an image to upload.' }, 400);
  }
  if (!alt) return json({ ok: false, message: 'Add alt text before uploading.' }, 400);
  if (alt.length > MEDIA_LIMITS.altMaxLength) {
    return json({ ok: false, message: 'Alt text is too long.' }, 400);
  }
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return json({ ok: false, message: 'Use a PNG, JPEG, WebP or AVIF image.' }, 415);
  }
  if (file.size > MEDIA_LIMITS.maxImageBytes) {
    return json({ ok: false, message: 'That image is larger than 8 MB.' }, 413);
  }

  const data = Buffer.from(await file.arrayBuffer());

  try {
    const doc = (await session.payload.create({
      collection: 'media',
      data: { alt },
      file: { data, mimetype: file.type, name: file.name || 'upload', size: file.size },
      overrideAccess: false,
      user: session.user,
    })) as {
      id: number | string;
      alt?: string | null;
      url?: string | null;
      sizes?: { thumb?: { url?: string | null } | null } | null;
    };

    const item: MediaOption = {
      id: doc.id,
      alt: doc.alt ?? alt,
      url: doc.url ?? null,
      thumb: doc.sizes?.thumb?.url ?? doc.url ?? null,
    };

    return json({ ok: true, item }, 201);
  } catch {
    return json({ ok: false, message: 'Upload failed. Try again.' }, 500);
  }
}

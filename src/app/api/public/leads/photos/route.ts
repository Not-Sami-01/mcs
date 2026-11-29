import { getPayload } from 'payload';

import config from '@payload-config';
import { uploadLeadPhotos } from '@/photos/upload';

/**
 * `POST /api/public/leads/photos` (CP-6.3, docs/API.md §5).
 *
 * Multipart only, at most three photos of 2 MB each. The answer is a signed,
 * short-lived `photoToken`; the lead submission sends it back so the photos
 * attach to that enquiry and nothing else. Photos are re-encoded (which strips
 * EXIF and location) and encrypted before they reach the bucket.
 *
 * Always JSON: the photo step needs JavaScript, and the form still submits
 * without it.
 */

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Three 2 MB photos plus multipart overhead. */
const MAX_BODY_BYTES = 8 * 1024 * 1024;

function json(body: unknown, status: number): Response {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

export async function POST(request: Request): Promise<Response> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('multipart/form-data')) {
    return json(
      { error: { code: 'VALIDATION', message: 'Send the photos as a form upload.' } },
      400,
    );
  }

  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return json(
      { error: { code: 'TOO_LARGE', message: 'Those photos are too large to send.' } },
      413,
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: { code: 'VALIDATION', message: 'Those photos could not be read.' } }, 400);
  }

  const files = [...form.getAll('photos'), ...form.getAll('photo')].filter(
    (entry): entry is File => entry instanceof File && entry.size > 0,
  );

  const payload = await getPayload({ config });
  const token = form.get('cf-turnstile-response');

  const result = await uploadLeadPhotos({
    payload,
    files,
    headers: request.headers,
    turnstileToken: typeof token === 'string' ? token : undefined,
  });

  if (!result.ok) {
    return json({ error: { code: result.code, message: result.message } }, result.status);
  }

  return json({ ok: true, photoToken: result.token, count: result.count }, 201);
}

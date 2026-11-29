import { getPayload } from 'payload';

import config from '@payload-config';
import { submitLead, type LeadSubmissionResult } from '@/leads/submit';

/**
 * `POST /api/public/leads` (CP-6.2, docs/API.md §3).
 *
 * Accepts JSON (the client form) and, for a browser without JavaScript, a
 * normal form-encoded POST. JSON callers get the documented `{ error }` shape;
 * a no-JS browser gets a small plain HTML page so the form still works.
 *
 * Never returns the stored lead, a stack trace or a database error.
 */

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_BODY_BYTES = 64 * 1024;

function json(body: unknown, status: number): Response {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function html(page: { title: string; content: string }, status: number): Response {
  const title = escapeHtml(page.title);
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head><body style="font-family:system-ui,sans-serif;max-width:36rem;margin:3rem auto;padding:0 1.25rem;line-height:1.6"><h1 style="font-size:1.5rem">${title}</h1>${page.content}</body></html>`,
    {
      status,
      headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/html; charset=utf-8' },
    },
  );
}

function htmlFailure(result: Extract<LeadSubmissionResult, { ok: false }>, status = result.status) {
  const fields = result.fields
    ? `<ul>${Object.entries(result.fields)
        .map(
          ([name, message]) =>
            `<li><strong>${escapeHtml(name)}</strong>: ${escapeHtml(message)}</li>`,
        )
        .join('')}</ul>`
    : '';

  return html(
    {
      title: 'Your message was not sent',
      content: `<p>${escapeHtml(result.message)}</p>${fields}<p><a href="/contact-us">Go back to the form</a></p>`,
    },
    status,
  );
}

function successPage(): Response {
  return html(
    {
      title: 'Thank you',
      content:
        '<p>Your message has reached us. We will contact you using the phone number you gave.</p><p><a href="/">Back to the website</a></p>',
    },
    200,
  );
}

function formDataToInput(form: FormData): Record<string, unknown> {
  return {
    type: form.get('type') ?? undefined,
    name: form.get('name') ?? undefined,
    phone: form.get('phone') ?? undefined,
    email: form.get('email') ?? undefined,
    city: form.get('city') ?? undefined,
    area: form.get('area') ?? undefined,
    propertyType: form.get('propertyType') ?? undefined,
    pestType: form.get('pestType') ?? undefined,
    preferredTime: form.get('preferredTime') ?? undefined,
    message: form.get('message') ?? undefined,
    photoToken: form.get('photoToken') ?? undefined,
    consent: ['true', 'on', '1'].includes(String(form.get('consent') ?? '')),
    sourcePath: form.get('sourcePath') ?? undefined,
    website: form.get('website') ?? undefined,
    turnstileToken: form.get('cf-turnstile-response') ?? undefined,
  };
}

export async function POST(request: Request): Promise<Response> {
  const contentType = request.headers.get('content-type') ?? '';
  const wantsJson =
    contentType.includes('application/json') ||
    (request.headers.get('accept') ?? '').includes('application/json');
  const contentLength = Number(request.headers.get('content-length') ?? 0);

  if (contentLength > MAX_BODY_BYTES) {
    return wantsJson
      ? json({ error: { code: 'TOO_LARGE', message: 'The message is too large to send.' } }, 413)
      : html(
          { title: 'Message too large', content: '<p>The message is too large to send.</p>' },
          413,
        );
  }

  let input: unknown;

  try {
    if (contentType.includes('application/json')) {
      input = await request.json();
    } else if (
      contentType.includes('application/x-www-form-urlencoded') ||
      contentType.includes('multipart/form-data')
    ) {
      input = formDataToInput(await request.formData());
    } else {
      throw new Error('unsupported content type');
    }
  } catch {
    return wantsJson
      ? json(
          { error: { code: 'VALIDATION', message: 'Send the form as JSON or a form post.' } },
          400,
        )
      : html({ title: 'Your message was not sent', content: '<p>Send the form again.</p>' }, 400);
  }

  const payload = await getPayload({ config });
  const result = await submitLead({ payload, input, headers: request.headers });

  if (!result.ok) {
    return wantsJson
      ? json(
          { error: { code: result.code, message: result.message, fields: result.fields } },
          result.status,
        )
      : htmlFailure(result);
  }

  if (wantsJson) return json({ ok: true }, 201);
  return successPage();
}

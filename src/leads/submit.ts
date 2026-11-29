import { createHmac } from 'node:crypto';
import type { Payload } from 'payload';

import { hashIp } from '../audit/log';
import { attachLeadPhotos } from '../photos/attach';
import { checkRateLimit, LEAD_RATE_LIMIT } from './rate-limit';
import { fieldErrors, leadInputSchema, type LeadFieldErrors } from './schema';
import { requestIp, verifyTurnstile } from './turnstile';

/**
 * The one path that turns a public submission into a lead (CP-6.2,
 * docs/API.md §3). Used by `POST /api/public/leads`; tests call it directly.
 *
 * Order: validate, drop honeypot bots silently, verify Turnstile, rate limit,
 * then write with `overrideAccess`. The visitor never sees a stack trace,
 * database error or the stored document.
 */

export type LeadSubmissionResult =
  | { ok: true }
  | {
      ok: false;
      status: 400 | 403 | 429 | 503;
      code: 'VALIDATION' | 'SPAM' | 'RATE_LIMITED' | 'UNAVAILABLE';
      message: string;
      fields?: LeadFieldErrors;
    };

/** A salted key even when `IP_HASH_SALT` is absent; never the raw address. */
function limiterKey(headers: Headers): string {
  const hashed = hashIp(headers);
  if (hashed) return hashed;

  const ip = requestIp(headers);
  return ip ? createHmac('sha256', 'mcs-rate-limit').update(ip).digest('hex') : 'unknown';
}

export async function submitLead({
  payload,
  input,
  headers,
  verify = verifyTurnstile,
}: {
  payload: Payload;
  input: unknown;
  headers: Headers;
  verify?: typeof verifyTurnstile;
}): Promise<LeadSubmissionResult> {
  const parsed = leadInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      code: 'VALIDATION',
      message: 'Check the highlighted fields and try again.',
      fields: fieldErrors(parsed.error),
    };
  }

  const lead = parsed.data;

  // Honeypot: answer exactly like a success so a bot learns nothing, and do
  // not store, mail or count the request.
  if (lead.website) return { ok: true };

  const turnstile = await verify({
    token: lead.turnstileToken,
    remoteIp: requestIp(headers),
  });

  if (turnstile === 'invalid') {
    return {
      ok: false,
      status: 403,
      code: 'SPAM',
      message: 'The spam check failed. Please reload the page and try again.',
    };
  }
  if (turnstile === 'unavailable') {
    return {
      ok: false,
      status: 503,
      code: 'UNAVAILABLE',
      message: 'The spam check is not available right now. Please call us instead.',
    };
  }

  const limited = await checkRateLimit({
    payload,
    key: `leads:${limiterKey(headers)}`,
    ...LEAD_RATE_LIMIT,
  });

  if (!limited.allowed) {
    return {
      ok: false,
      status: 429,
      code: 'RATE_LIMITED',
      message: 'Too many messages from this connection. Please try again in a little while.',
    };
  }

  const utm =
    lead.utm && Object.values(lead.utm).some(Boolean)
      ? {
          ...(lead.utm.source ? { source: lead.utm.source } : {}),
          ...(lead.utm.medium ? { medium: lead.utm.medium } : {}),
          ...(lead.utm.campaign ? { campaign: lead.utm.campaign } : {}),
        }
      : undefined;

  const data = {
    type: lead.type,
    name: lead.name,
    phone: lead.phone,
    ...(lead.email ? { email: lead.email } : {}),
    ...(lead.city ? { city: lead.city } : {}),
    ...(lead.area ? { area: lead.area } : {}),
    ...(lead.propertyType ? { propertyType: lead.propertyType } : {}),
    ...(lead.pestType ? { pestType: lead.pestType } : {}),
    ...(lead.preferredTime ? { preferredTime: lead.preferredTime } : {}),
    ...(lead.message ? { message: lead.message } : {}),
    ...(lead.items?.length
      ? { items: lead.items.map((item) => ({ ...item, packLabel: item.packLabel ?? '' })) }
      : {}),
    ...(lead.sourcePath ? { sourcePath: lead.sourcePath } : {}),
    ...(lead.referrer ? { referrer: lead.referrer } : {}),
    ...(utm ? { utm } : {}),
    consent: lead.consent,
    ipHash: hashIp(headers),
  };

  let createdId: number | string | undefined;

  try {
    const created = await payload.create({
      collection: 'leads',
      data: data as never,
      depth: 0,
      overrideAccess: true,
    });
    createdId = created.id;
  } catch (error) {
    payload.logger.error({
      err: error,
      msg: 'Public lead could not be saved',
    });
    return {
      ok: false,
      status: 503,
      code: 'UNAVAILABLE',
      message: 'Your message could not be saved. Please call us instead.',
    };
  }

  // Photos are a bonus: the lead is already saved, so a failed attach is logged
  // rather than shown to the visitor.
  if (createdId !== undefined && lead.photoToken) {
    try {
      await attachLeadPhotos({ payload, token: lead.photoToken, leadId: createdId });
    } catch (error) {
      payload.logger.error({
        err: error,
        msg: `Photos could not be attached to lead ${createdId}`,
      });
    }
  }

  return { ok: true };
}

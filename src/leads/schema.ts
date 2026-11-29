import { z } from 'zod';

import { COUNT_LIMITS, TEXT_LIMITS } from '../cms/limits';
import { LEAD_TYPES, PROPERTY_TYPES } from './options';

/**
 * Public form validation (CP-6.2, docs/API.md §3, docs/CONTENT.md §7.5).
 *
 * One schema serves the three forms; the `type` decides which fields are
 * required. Every value is trimmed, length-capped from the limits registry and
 * rejected if unknown, so a request can only write the fields a lead owns.
 */

/** Fits the lead form's message field; also used by the collection. */
const MESSAGE_MAX = TEXT_LIMITS.leadMessage;

const emptyToUndefined = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

function optionalText(max: number) {
  return z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());
}

/**
 * Normalises a Pakistani number to `+92…`. Accepts `03…`, `0092…`, `92…` or
 * an already international number with spaces, brackets or dashes. Returns
 * `null` when the digits cannot be a phone number.
 */
export function normalizePhone(value: string): string | null {
  const compact = value.replace(/[\s()\-.]/g, '');
  if (!/^\+?\d{7,15}$/.test(compact)) return null;

  if (compact.startsWith('+92')) return `+92${compact.slice(3)}`;
  if (compact.startsWith('0092')) return `+92${compact.slice(4)}`;
  if (compact.startsWith('92') && compact.length === 12) return `+${compact}`;
  // 03… mobiles are 11 digits; 042… landlines are 10.
  if (compact.startsWith('0') && (compact.length === 10 || compact.length === 11)) {
    return `+92${compact.slice(1)}`;
  }
  if (compact.startsWith('+')) return compact;

  return null;
}

const phone = z
  .string()
  .trim()
  .max(40)
  .refine((value) => normalizePhone(value) !== null, {
    message: 'Enter a phone number we can call you on.',
  })
  .transform((value) => normalizePhone(value) as string);

const optionalEmail = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .max(TEXT_LIMITS.emailAddress)
    .refine((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), {
      message: 'Enter a valid email address.',
    })
    .optional(),
);

const sourcePath = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .max(TEXT_LIMITS.url)
    .refine((value) => value.startsWith('/') && !value.startsWith('//'), {
      message: 'Enter a page path.',
    })
    .optional(),
);

const quoteItem = z
  .object({
    product: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]).transform(Number),
    packLabel: optionalText(TEXT_LIMITS.listItem),
    quantity: z.coerce.number().int().min(1).max(999).default(1),
  })
  .strict();

export const leadInputSchema = z
  .object({
    type: z.enum(LEAD_TYPES).default('contact'),
    name: z.string().trim().min(2, { message: 'Enter your full name.' }).max(TEXT_LIMITS.leadName),
    phone,
    email: optionalEmail,
    city: optionalText(TEXT_LIMITS.reviewCity),
    area: optionalText(TEXT_LIMITS.listItem),
    propertyType: z.enum(PROPERTY_TYPES).optional(),
    pestType: optionalText(TEXT_LIMITS.listItem),
    preferredTime: optionalText(TEXT_LIMITS.statLabel),
    message: optionalText(MESSAGE_MAX),
    items: z
      .array(quoteItem)
      .max(COUNT_LIMITS.leadItems.max, { message: 'Too many quote items.' })
      .optional(),
    consent: z
      .boolean()
      .refine((value) => value === true, { message: 'Please confirm we may contact you.' }),
    sourcePath,
    referrer: optionalText(TEXT_LIMITS.url),
    utm: z
      .object({
        source: optionalText(TEXT_LIMITS.listItem),
        medium: optionalText(TEXT_LIMITS.listItem),
        campaign: optionalText(TEXT_LIMITS.listItem),
      })
      .strict()
      .optional(),
    /** Redemption token for photos uploaded before the form was sent (CP-6.3). */
    photoToken: z.preprocess(emptyToUndefined, z.string().max(2048).optional()),
    /** Honeypot: a real visitor never fills this hidden field. */
    website: optionalText(TEXT_LIMITS.url),
    turnstileToken: z.preprocess(emptyToUndefined, z.string().max(2048).optional()),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.type === 'contact') {
      if (!value.message) {
        ctx.addIssue({
          code: 'custom',
          path: ['message'],
          message: 'Tell us how we can help.',
        });
      }
      return;
    }

    if (!value.city) {
      ctx.addIssue({ code: 'custom', path: ['city'], message: 'Enter the city.' });
    }

    if (value.type === 'inspection' && !value.area) {
      ctx.addIssue({ code: 'custom', path: ['area'], message: 'Enter the area or neighbourhood.' });
    }

    if (value.type === 'quote') {
      if (!value.propertyType) {
        ctx.addIssue({
          code: 'custom',
          path: ['propertyType'],
          message: 'Choose the property type.',
        });
      }
      if (!value.message) {
        ctx.addIssue({
          code: 'custom',
          path: ['message'],
          message: 'Tell us what you need quoted.',
        });
      }
    }
  });

export type LeadInput = z.infer<typeof leadInputSchema>;

export type LeadFieldErrors = Record<string, string>;

/** Flattens Zod issues into one message per field, keyed by the form field. */
export function fieldErrors(error: z.ZodError): LeadFieldErrors {
  const fields: LeadFieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && !fields[key]) fields[key] = issue.message;
  }
  return fields;
}

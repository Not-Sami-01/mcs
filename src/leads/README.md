# leads

## Overview

Public lead capture: Zod validation, spam checks, rate limiting, persistence and staff alerts for contact, quote and inspection forms.

## Interface

- `LEAD_TYPES`, `LeadType`, `PROPERTY_TYPES`, `PropertyType` — shared option values for server and form [`options.ts:LEAD_TYPES`].
- `normalizePhone`, `leadInputSchema`, `LeadInput`, `LeadFieldErrors`, `fieldErrors` — one strict schema for all three forms, with type-specific requirements [`schema.ts:leadInputSchema`].
- `LEAD_RATE_LIMIT`, `RateLimitResult`, `windowStartFor`, `checkRateLimit` — fixed-window limiter backed by `rate-limits` [`rate-limit.ts:checkRateLimit`].
- `TurnstileResult`, `verifyTurnstile`, `requestIp` — Cloudflare Turnstile verification and client address extraction [`turnstile.ts:verifyTurnstile`].
- `LeadSubmissionResult`, `submitLead` — the single write path used by the public route [`submit.ts:submitLead`].
- `stampLead`, `alertOnLeadCreate` — consent/retention stamping and best-effort staff email [`hooks.ts:stampLead`].
- `leadTypeForPath` — contact/quote/inspection selection by page path, defaulting to inspection [`form-path.ts:leadTypeForPath`].

## Invariants

- Input is strict: unknown keys are rejected, every text value is trimmed and capped from `src/cms/limits.ts`, and `consent` must be true [`schema.ts:leadInputSchema`].
- A filled honeypot returns success without storing, emailing or counting the request [`submit.ts:submitLead`].
- Order is validate → honeypot → Turnstile → rate limit → create; Turnstile fails closed in production when no secret is set [`submit.ts:submitLead`] [`turnstile.ts:verifyTurnstile`].
- The visitor never receives the stored document, a stack trace or a database error [`submit.ts:submitLead`].
- Photos are attached only after the lead exists; an attach failure is logged and the lead stays saved [`submit.ts:submitLead`].
- `retainUntil` is stamped on arrival from `site-settings.retentionMonths` (default 24 months) [`hooks.ts:stampLead`].
- Alert failures are recorded in `alertError` and never thrown [`hooks.ts:alertOnLeadCreate`].
- Limiter outages fail open so public forms keep working [`rate-limit.ts:checkRateLimit`].

## Side Effects

- Creates `leads` and updates `rate-limits` rows.
- Sends staff email through `payload.sendEmail` and updates the lead with `alertSentAt`/`alertError`.
- Reads `site-settings` for retention and recipients.
- Calls Turnstile over HTTPS with a 5-second timeout.

## Verification

- Run: `pnpm test`

# components/forms

## Overview

The public contact, quote and inspection form. One component renders all three variants and submits to the public lead route, with a no-JavaScript fallback.

## Interface

- `LeadForm({ type, pagePath })` — typed form with consent, honeypot, optional photos, Turnstile and quote basket [`LeadForm.tsx:LeadForm`].

## Invariants

- The form posts to `/api/public/leads` and stays usable without JavaScript through a normal form post [`LeadForm.tsx:LeadForm`].
- Required fields and lengths mirror the server schema; consent is required [`LeadForm.tsx:LeadForm`].
- Photos are accepted only for inspection requests, resized in the browser and uploaded before the lead; a photo failure never blocks the enquiry [`LeadForm.tsx:handleSubmit`].
- A Turnstile token is single-use: after a photo upload the form waits for a fresh token [`LeadForm.tsx:handleSubmit`].
- A successful quote submission clears the basket [`LeadForm.tsx:handleSubmit`].
- Errors are shown inline without discarding typed values, and the alert receives focus [`LeadForm.tsx:LeadForm`].
- The honeypot field is hidden from people and left off-screen [`LeadForm.tsx:LeadForm`].

## Side Effects

- Sends multipart requests to `/api/public/leads/photos` and JSON to `/api/public/leads`.
- Loads the Turnstile script and renders its widget.
- Writes/clears the quote basket in `localStorage` and emits `form_submit` / `generate_lead` events.

## Verification

- Run: `pnpm test`

# components/admin

## Overview

Payload admin customisations: branded graphics, the operations dashboard, the optional two-factor link and the decrypted lead-photo viewer.

## Interface

- `AdminIcon`, `AdminLogo` — branded nav mark and login lockup [`AdminIcon.tsx:AdminIcon`] [`AdminLogo.tsx:AdminLogo`].
- `Dashboard` — content counts, draft totals, recent edits, quick actions and the latest audit entries [`Dashboard.tsx:Dashboard`].
- `TwoFactorLink` — shows "Set up two-factor authentication" until the account enrols [`TwoFactorLink.tsx:TwoFactorLink`].
- `LeadPhotoViewer` — thumbnails that point at the authenticated decrypt route [`LeadPhotoViewer.tsx:LeadPhotoViewer`].

## Invariants

- Every dashboard query runs through the Local API with the signed-in request, so access control stays in force; panels a role cannot read are hidden [`Dashboard.tsx:Dashboard`].
- Audit entries are only queried when the user may read `audit-logs` [`Dashboard.tsx:Dashboard`].
- The photo viewer never links to storage; only `/api/staff/lead-photos/[id]` serves decrypted bytes [`LeadPhotoViewer.tsx:LeadPhotoViewer`].
- The two-factor link hides once `user.totp.enabled` is true [`TwoFactorLink.tsx:TwoFactorLink`].

## Side Effects

- The dashboard performs counts and finds across content collections and `audit-logs`.
- Photo thumbnails issue authenticated image requests.

## Verification

- Run: `pnpm test`

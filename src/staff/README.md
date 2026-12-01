# staff

## Overview

Shared guard for staff-only route handlers. It combines origin checking with the edit session (roles plus completed two-factor) so exports and the customer photo viewer enforce the same rules.

## Interface

- `StaffAccess` — success payload with `payload` and `user`, or a `{ status, error }` denial [`access.ts:StaffAccess`].
- `staffAccess(request, roles, forbiddenMessage)` — origin check, then `getRoleSession` for the allowed roles [`access.ts:staffAccess`].
- `jsonResponse(body, status = 200)` — JSON with `private, no-store` and `nosniff` headers [`access.ts:jsonResponse`].

## Invariants

- A browser request carrying an `Origin` header is refused with 403 unless it matches `NEXT_PUBLIC_SITE_URL` [`access.ts:staffAccess`].
- Anonymous is 401, missing/enrolled-but-unverified two-factor is 403, wrong role is 403 [`access.ts:staffAccess`].
- The guard never grants access; it delegates session and TOTP checks to `getRoleSession` [`access.ts:staffAccess`].

## Side Effects

- Boots the Payload instance indirectly through `getRoleSession` for each guarded request.

## Verification

- Run: `pnpm test`

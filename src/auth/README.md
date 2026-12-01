# auth

## Overview

Staff invitation email/token helpers and the Super Admin two-factor reset endpoint. Login itself is Payload's auth collection; this package supplies the side flows.

## Interface

- `INVITE_EXPIRATION_MS`, `INVITE_SUBJECT`, `buildInviteUrl`, `inviteEmailHtml` — one-time invite link construction and text [`invites.ts:buildInviteUrl`].
- `shouldSendInvite` — true only for an authenticated create that is not the admin bootstrap [`invites.ts:shouldSendInvite`].
- `getServerURL` — configured site URL without a trailing slash [`invites.ts:getServerURL`].
- `sendStaffInvite` — generates a Payload reset token, sends the email and returns the URL (or `null`) [`invites.ts:sendStaffInvite`].
- `reenrollTotpEndpoint` — `POST /totp/reenroll`, Super Admin resets another user's TOTP enrolment [`totp.ts:reenrollTotpEndpoint`].

## Invariants

- Invite tokens are single-use and expire after 24 hours; the same link backs "forgot password" [`invites.ts:INVITE_EXPIRATION_MS`].
- Invite email HTML contains no user-supplied values [`invites.ts:inviteEmailHtml`].
- The reset endpoint requires a Super Admin session and a completed second factor for enrolled accounts; it refuses self-reset and unknown emails [`totp.ts:reenrollTotpEndpoint`].
- The TOTP secret and recovery-code hashes never leave the database; only the `totp` field is cleared [`totp.ts:reenrollTotpEndpoint`].

## Side Effects

- `sendStaffInvite` calls `payload.forgotPassword`, writes a reset token to the user row, and calls `payload.sendEmail`.
- In non-production with `EMAIL_PROVIDER=console`, the invite URL is written to the logger.
- `reenrollTotpEndpoint` writes the user row and an `audit-logs` entry (`totp_reenrolled`).

## Verification

- Run: `pnpm test`

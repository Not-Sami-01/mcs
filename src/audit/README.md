# audit

## Overview

Best-effort security and activity trail. Persistence is one `audit-logs` collection; this package maps Payload hooks and TOTP plugin events onto it.

## Interface

- `AUDIT_ACTIONS`, `AuditAction`, `AuditEntry` — the closed action vocabulary and entry shape [`log.ts:AUDIT_ACTIONS`].
- `hashIp` — salted HMAC of the forwarding address; `undefined` without `IP_HASH_SALT` [`log.ts:hashIp`].
- `writeAuditLog` — writes one `audit-logs` row with `overrideAccess: true` [`log.ts:writeAuditLog`].
- `registerAuditPayload`, `mapTotpEvent`, `handleTotpAuditEvent` — the TOTP plugin adapter and instance registration [`log.ts:handleTotpAuditEvent`].
- Hook adapters: `isLoginFailure`, `auditLogin`, `auditLoginError`, `auditUserChange`, `auditUserDelete`, `auditPublishFor`, `auditPublish`, `auditDelete` [`hooks.ts:auditLogin`].

## Invariants

- Audit writes never throw: failures are logged and the triggering operation continues [`log.ts:writeAuditLog`].
- Entries carry no names, phone numbers, emails, tokens or file contents; IPs appear only as a salted hash [`log.ts:AuditEntry`].
- Publishing is logged only when `_status` actually changes, so draft saves do not flood the log [`hooks.ts:auditPublishFor`].
- `afterError` recognises `AuthenticationError` and `LockedAuth` as login failures [`hooks.ts:isLoginFailure`].

## Side Effects

- Creates rows in `audit-logs` with server access.
- Reads `x-forwarded-for` / `x-real-ip` request headers.
- `registerAuditPayload` keeps one module-level Payload instance for plugin callbacks.

## Verification

- Run: `pnpm test`

# access

## Overview

Role-based access rules shared by Payload collections, field-level rules and the first-user bootstrap guard. Roles are the single source of truth for every write permission in the CMS.

## Interface

- `USER_ROLES`, `UserRole`, `ROLE_LABELS` — the four staff roles and their labels [`roles.ts:USER_ROLES`].
- `hasRole`, `hasAnyRole`, `isRoleBearingUser` — role predicates over a Payload user [`roles.ts:hasRole`].
- Access functions: `writeMedia`, `readPublic`, `isSuperAdmin`, `writeContent`, `writeProducts`, `readPriceHistory`, `writeNavigation`, `writeSiteSettings`, `readLeads`/`createLeads`/`updateLeads`/`deleteLeads`, `writeSensitiveSiteSettings`, `writeRedirects`, `readRedirects`, `readVerifiedReviews`, `readPublished`, `readUsers` [`roles.ts:writeContent`].
- `canEditContactSettings`, `canEditNavigation`, `canEditSensitiveSiteSettings` — boolean checks used by field access [`roles.ts:canEditContactSettings`].
- `applyBootstrapRole` — assigns `super-admin` only to the first unauthenticated create [`roles.ts:applyBootstrapRole`].
- `FIRST_USER_BOOTSTRAP_CONTEXT`, `isFirstUserBootstrapAllowed`, `assertFirstUserRegistrationAllowed` — Local-API-only bootstrap flag and the `beforeChange` gate [`first-user.ts:FIRST_USER_BOOTSTRAP_CONTEXT`].

## Invariants

- A request without `req.user` is never treated as staff; `readPublic` is the only unconditional allow [`roles.ts:readPublic`].
- `readPublished` returns all documents to any signed-in user and only `_status: published` to anonymous callers [`roles.ts:readPublished`].
- Only `super-admin` may read users other than itself, manage redirects, or delete leads [`roles.ts:readUsers`] [`roles.ts:deleteLeads`] [`roles.ts:writeRedirects`].
- An unauthenticated create is rejected with `Forbidden` unless the request context carries `allowFirstUserBootstrap === true`; HTTP callers cannot set request context [`first-user.ts:assertFirstUserRegistrationAllowed`].

## Side Effects

- None: this package only computes access decisions and throws `Forbidden`.

## Verification

- Run: `pnpm test`

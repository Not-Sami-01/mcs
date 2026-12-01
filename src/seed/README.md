# seed

## Overview

Non-production seed scripts: clearly marked sample pages, the first Super Admin bootstrap and the CLI entry points used by `pnpm seed*`.

## Interface

- `seedSampleContent` — creates a sample category plus sample and starter draft pages, leaving existing content and settings untouched [`index.ts:seedSampleContent`].
- `script` — CLI wrapper that sets `process.exitCode = 1` on failure because Payload's runner swallows rejections [`index.ts:script`].
- `sampleMarker`, `sampleCategory`, `starterPages`, `samplePages` — sample content and `TODO(client)` starter drafts [`content.ts:sampleMarker`].
- `validateSeedEnvironment` — refuses production and requires `SITE_ENV` development or staging [`guard.ts:validateSeedEnvironment`].
- `resolveAdminEmail`, `seedAdmin`, `adminScript` — creates the first Super Admin without a known password and sends an invite [`admin.ts:seedAdmin`].
- `./site/index` — destructive demo-site seed ([`./site/README.md`](./site/README.md)).

## Invariants

- Seeding throws in production or without an explicit non-production `SITE_ENV` [`guard.ts:validateSeedEnvironment`].
- The sample seed never overwrites existing pages; a slug owned by non-sample content aborts the run [`index.ts:seedSampleContent`].
- Starter and sample pages are created as drafts only [`index.ts:seedSampleContent`].
- `seedAdmin` refuses when any Super Admin already exists or the email is already used, and refuses production with the console email provider [`admin.ts:seedAdmin`].
- The first admin account is created with a random unknown password and the bootstrap context flag; the invite link is the only entry [`admin.ts:seedAdmin`].
- CLI wrappers set a failing exit code because `payload run` otherwise exits 0 on rejection [`index.ts:script`].

## Side Effects

- Creates categories and pages, creates the first user, sends an invite email and logs progress.
- `seedSampleContent` opens and destroys its own Payload instance.

## Verification

- Run: `pnpm test`

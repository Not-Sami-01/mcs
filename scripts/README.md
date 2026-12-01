# scripts

## Overview

Standalone Node.js operations scripts run by a host scheduler or an operator. They are not imported by the app and must stay runnable with plain `node`.

## Interface

- `backup-db.mjs` — `pg_dump` custom-format backup, SHA-256 sidecar, retention (`--dir`, `--keep-daily`, `--keep-weekly`) [`backup-db.mjs:argValue`].
- `mirror-bucket.mjs` — copies every live Supabase Storage object to the archive bucket (`--dry-run`, `--force`) [`mirror-bucket.mjs:main`].
- `restore-check.mjs` — restores a dump into a scratch database, verifies checksum and row counts, then drops it [`restore-check.mjs:main`].

## Invariants

- `DATABASE_URL` is required; the password travels through `PGPASSWORD`, never argv, and the URL is never printed [`backup-db.mjs:argValue`].
- Backups keep recent dailies plus one per week and never delete the newest dump [`backup-db.mjs:prune`].
- The mirror never deletes from either bucket and skips existing archive objects unless `--force` [`mirror-bucket.mjs:main`].
- The restore check never writes the source database and always drops its scratch database [`restore-check.mjs:main`].
- A failed step exits non-zero so the scheduler can alert [`backup-db.mjs:spawnSync`].

## Side Effects

- Writes dump files and checksum sidecars under `backups/`.
- Copies S3 objects between buckets.
- Creates and drops a temporary Postgres database.

## Verification

- Run: `pnpm test`

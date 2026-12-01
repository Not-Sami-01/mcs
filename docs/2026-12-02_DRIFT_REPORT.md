# EGM Drift Report — 2026-12-02

Scope: all 79 generated EGM contracts (76 directories under `src/`, plus `scripts/`, `tests/` and `tests/e2e/`).

Method: each contract was checked against the current tree — every relative link resolved, every `[file:symbol]` citation resolved to an existing file containing the named symbol (586 citations, 0 unresolved), and high-risk invariants (publish gates, limits, block catalogue, migration order, cache tags, revalidate windows, redirect/TOTP proxy behaviour, theme and robots defaults) were re-read in source. Contracts were bootstrapped from this same tree, so zero structural drift is expected.

No drift was detected for any document. Two integration tests (`src/auth/totp.integration.test.ts`) exceeded Vitest's default 5 s timeout under full-suite load; both pass when re-run with a 20 s timeout, so this is test-runner timing, not a contract mismatch.

## src/README.md

No drift detected.

## src/access/README.md

No drift detected.

## src/app/README.md

No drift detected.

## src/app/api/README.md

No drift detected.

## src/app/api/cron/README.md

No drift detected.

## src/app/api/cron/jobs/README.md

No drift detected.

## src/app/api/health/README.md

No drift detected.

## src/app/api/public/README.md

No drift detected.

## src/app/api/public/leads/README.md

No drift detected.

## src/app/api/public/leads/photos/README.md

No drift detected.

## src/app/api/staff/README.md

No drift detected.

## src/app/api/staff/lead-photos/README.md

No drift detected.

## src/app/api/staff/lead-photos/[id]/README.md

No drift detected.

## src/app/api/staff/leads/README.md

No drift detected.

## src/app/api/staff/leads/export/README.md

No drift detected.

## src/app/api/staff/products/README.md

No drift detected.

## src/app/api/staff/products/export/README.md

No drift detected.

## src/app/api/staff/products/import/README.md

No drift detected.

## src/app/api/staff/redirects/README.md

No drift detected.

## src/app/api/staff/redirects/import/README.md

No drift detected.

## src/app/(edit)/README.md

No drift detected.

## src/app/(edit)/actions/README.md

No drift detected.

## src/app/(frontend)/README.md

No drift detected.

## src/app/(frontend)/[...segments]/README.md

No drift detected.

## src/app/(frontend)/edit/README.md

No drift detected.

## src/app/(frontend)/edit/[...segments]/README.md

No drift detected.

## src/app/(frontend)/locations/README.md

No drift detected.

## src/app/(frontend)/locations/[city]/README.md

No drift detected.

## src/app/(frontend)/locations/[city]/[area]/README.md

No drift detected.

## src/app/(frontend)/media-test/README.md

No drift detected.

## src/app/(frontend)/pest-library/README.md

No drift detected.

## src/app/(frontend)/pest-library/[slug]/README.md

No drift detected.

## src/app/(frontend)/preview/README.md

No drift detected.

## src/app/(frontend)/preview/[...segments]/README.md

No drift detected.

## src/app/(frontend)/products/README.md

No drift detected.

## src/app/(frontend)/products/[slug]/README.md

No drift detected.

## src/app/(frontend)/services/README.md

No drift detected.

## src/app/(frontend)/services/[slug]/README.md

No drift detected.

## src/app/(payload)/README.md

No drift detected.

## src/app/(payload)/admin/README.md

No drift detected.

## src/app/(payload)/admin/[[...segments]]/README.md

No drift detected.

## src/app/(payload)/api/README.md

No drift detected.

## src/app/(payload)/api/[...slug]/README.md

No drift detected.

## src/app/(payload)/api/graphql/README.md

No drift detected.

## src/app/(payload)/api/graphql-playground/README.md

No drift detected.

## src/audit/README.md

No drift detected.

## src/auth/README.md

No drift detected.

## src/blocks/README.md

No drift detected.

## src/cms/README.md

No drift detected.

## src/collections/README.md

No drift detected.

## src/components/README.md

No drift detected.

## src/components/admin/README.md

No drift detected.

## src/components/analytics/README.md

No drift detected.

## src/components/blocks/README.md

No drift detected.

## src/components/chat/README.md

No drift detected.

## src/components/edit/README.md

No drift detected.

## src/components/forms/README.md

No drift detected.

## src/components/layout/README.md

No drift detected.

## src/components/locations/README.md

No drift detected.

## src/components/posts/README.md

No drift detected.

## src/components/products/README.md

No drift detected.

## src/components/quote/README.md

No drift detected.

## src/components/seo/README.md

No drift detected.

## src/components/services/README.md

No drift detected.

## src/config/README.md

No drift detected.

## src/csv/README.md

No drift detected.

## src/edit/README.md

No drift detected.

## src/globals/README.md

No drift detected.

## src/leads/README.md

No drift detected.

## src/lib/README.md

No drift detected.

## src/messages/README.md

No drift detected.

## src/migrations/README.md

No drift detected.

## src/photos/README.md

No drift detected.

## src/seed/README.md

No drift detected.

## src/seed/site/README.md

No drift detected.

## src/staff/README.md

No drift detected.

## scripts/README.md

No drift detected.

## tests/README.md

No drift detected.

## tests/e2e/README.md

No drift detected.

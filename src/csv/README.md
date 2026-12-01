# csv

## Overview

Dependency-free RFC 4180 CSV reader/writer plus the staff product, lead and redirect import/export plans.

## Interface

- `CsvError`, `formulaSafe`, `serializeCsv`, `parseCsv`, `parseCsvRecords`, `CsvRecord` — parser, writer and formula-injection protection [`csv.ts:parseCsv`].
- `LEAD_CSV_COLUMNS`, `exportLeadsCsv` — one row per lead with items flattened [`leads.ts:exportLeadsCsv`].
- `PRODUCT_CSV_COLUMNS`, `CSV_MAX_BYTES`, `CSV_MAX_ROWS`, `ParsedDiscount`, `PlannedProduct`, `ImportRowResult`, `ImportPlan`, `planProductImport`, `exportProductsCsv`, `applyProductImport` — one row per pack, validated in full before any write [`products.ts:planProductImport`].
- `REDIRECT_IMPORT_MAX_ROWS`, `REDIRECT_IMPORT_MAX_BYTES`, `RedirectImportRow`, `RedirectImportPlan`, `planRedirectImport`, `applyRedirectImport` — `from,to[,type]` validation with chain/loop refusal [`redirects.ts:planRedirectImport`].
- `StaffAccess`, `jsonResponse`, `PRODUCTS_CSV_ROLES`, `LEADS_CSV_ROLES`, `staffCsvAccess`, `productsCsvAccess` — role sets and shared guard re-exports [`session.ts:productsCsvAccess`].

## Invariants

- Parsing strips a BOM, handles quoted fields/escaped quotes and CRLF, rejects duplicate headers, missing required columns and over-long rows [`csv.ts:parseCsvRecords`].
- Every exported data cell starting with `=`, `+`, `-`, `@`, tab or carriage return is prefixed with an apostrophe [`csv.ts:formulaSafe`].
- Product rows are grouped by slug; title, featured, status and discount must agree across a product's rows [`products.ts:planProductImport`].
- An import plan is all-or-nothing: `applyProductImport` throws unless `plan.valid`, and routes commit only a valid plan [`products.ts:applyProductImport`].
- Redirect imports reject duplicate `from`, self-targets, chains and loops [`redirects.ts:planRedirectImport`].
- Existing products are matched by slug; existing redirect sources are updated in place [`products.ts:applyProductImport`] [`redirects.ts:applyRedirectImport`].

## Side Effects

- Apply functions call the Payload Local API as the signed-in user (`overrideAccess: false`).
- Product writes set `context.priceHistorySource = 'csv'`, which makes the products hook record CSV price history.

## Verification

- Run: `pnpm test`

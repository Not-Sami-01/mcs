# blocks

## Overview

Payload block schema definitions and the per-collection allowlists. Field caps come from the shared CMS field/limit factories.

## Interface

- Block definitions: `hero`, `trustStrip`, `servicesGrid`, `whyChoose`, `ourDifference`, `howItWorks`, `warrantyPromise`, `whoWeServe`, `beforeAfter`, `reviews`, `certificates`, `inspectionForm`, `faq`, `cta`, `textBlocks`, `contactDetails` [`index.ts:hero`].
- `BLOCKS` — every implemented block in catalogue order, each with the shared `hidden` field [`index.ts:BLOCKS`].
- `DEFERRED_BLOCK_SLUGS` — catalogue blocks not yet implemented [`index.ts:DEFERRED_BLOCK_SLUGS`].
- `allowedBlocks`, `PAGE_BLOCKS`, `SERVICE_BLOCKS` — page gets all blocks; services exclude `hero` and `servicesGrid` [`allowed.ts:PAGE_BLOCKS`].

## Invariants

- Every text field is created through a preset factory and every list through `rows()`, so limits are never hard-coded here [`index.ts:hero`].
- `trustStrip.items[].proofNote` and `ourDifference.proofNote` are required internal-only notes and are never rendered [`index.ts:trustStrip`] [`index.ts:ourDifference`].
- `beforeAfter.pairs[].consentConfirmed` is required and unconfirmed pairs are filtered out by the renderer [`index.ts:beforeAfter`].
- `servicesGrid` manual mode requires 4–12 services; auto mode uses all published services [`index.ts:servicesGrid`].
- `reviews` references the `reviews` collection and only verified reviews render [`index.ts:reviews`].
- `hidden` is appended to every block so a section can be kept in the draft but withheld from visitors [`index.ts:BLOCKS`].

## Side Effects

- None at runtime; this package only defines schema.

## Verification

- Run: `pnpm test`

# edit

## Overview

Server-side inline editing: session and role checks, field registry derived from Payload blocks, recursive validation, draft block saves, block toolbar operations, publish/version/schedule workflows and whitelisted global regions.

## Interface

- `EditSession`, `getRoleSession`, `getEditSession` — session, role and two-factor state for editors [`session.ts:getEditSession`].
- `EditOption`, `EditScalar`, `EditGroup`, `EditArray`, `EditNode`, `toEditNodes`, `getEditableSchema`, `getInitialValues` — editable schema derived from `PAGE_BLOCKS` [`registry.ts:getEditableSchema`].
- `Validation`, `isRecord`, `validateGroup` — server-side recursive limits and unknown-field rejection [`validation.ts:validateGroup`].
- `SaveDraftInput`, `SaveDraftResult`, `saveBlockDraft` — optimistic draft save keyed by `expectedUpdatedAt` [`save-draft.ts:saveBlockDraft`].
- `BlockActionInput`, `BlockActionResult`, `applyBlockAction` — add/duplicate/remove/move/toggleHidden, draft only [`blocks.ts:applyBlockAction`].
- `SaveGlobalInput`, `SaveGlobalResult`, `saveGlobalRegion` — merge-and-write whitelisted global fields [`save-global.ts:saveGlobalRegion`].
- `GlobalRegionKey`, `GLOBAL_REGION_KEYS`, `getGlobalSchema`, `getGlobalRegion`, `getGlobalInitialValues` — `navigation`, `contact` and `theme` regions [`global-regions.ts:GLOBAL_REGION_KEYS`].
- `PublishProblem`, `PublishResult`, `collectPublishProblems`, `publishPage`, `discardPageDraft`, `ScheduleWindow`, `parseScheduleWindow`, `schedulePagePublish`, `PageVersionSummary`, `listPageVersions`, `restorePageVersion` [`publish.ts:publishPage`].

## Invariants

- Every Local API call runs as the staff user with `overrideAccess: false`; the session is checked before any write [`session.ts:getEditSession`] [`save-draft.ts:saveBlockDraft`].
- Editing is limited to `super-admin` and `editor`; an enrolled account must have completed its second factor [`session.ts:getEditSession`].
- Saves are draft-only; publishing is a separate explicit action [`save-draft.ts:saveBlockDraft`].
- A stale `expectedUpdatedAt` returns `CONFLICT` with the server values instead of overwriting [`save-draft.ts:saveBlockDraft`].
- Validation rejects unknown fields, enforces min/max rows, required values, integer ranges and select membership [`validation.ts:validateGroup`].
- Publish gates require a meta title, a meta description, no `TODO(client)` placeholders, a proof note on every trust-strip stat and on `ourDifference`; legal pages require `super-admin` [`publish.ts:collectPublishProblems`].
- SEO meta title/description must be unique among published pages before a page may publish [`publish.ts:publishPage`].
- Block counts stay within `COUNT_LIMITS.blocksPerPage`; remove refuses the minimum, add/duplicate refuse the maximum [`blocks.ts:applyBlockAction`].
- A version can be restored only after confirming it belongs to the requested page [`publish.ts:restorePageVersion`].
- The Theme region exposes only `branding.preset` and `branding.colors`; logos and favicon stay admin-only [`global-regions.ts:regionFields`].
- Schedule input must be a future date, with unpublish after publish; existing queued jobs for the page are removed first [`publish.ts:parseScheduleWindow`].

## Side Effects

- Reads and writes `pages` drafts and versions, and updates `navigation`/`site-settings` globals.
- Queues and deletes Payload `schedulePublish` jobs in `payload-jobs`.
- Publishes through the Local API, which triggers collection hooks, audits, redirects and revalidation.

## Verification

- Run: `pnpm test`

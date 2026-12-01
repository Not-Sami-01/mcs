# (edit)/actions

## Overview

`'use server'` entry points for the inline editor. Each action authenticates, parses untrusted input, then delegates to `src/edit`.

## Interface

- `publishPageAction`, `discardDraftAction`, `schedulePublishAction`, `listVersionsAction`, `restoreVersionAction`, and their result/denial types [`publish.ts:publishPageAction`].
- `SaveDraftActionInput`, `SaveDraftActionResult`, `saveDraftAction` [`save-draft.ts:saveDraftAction`].
- `BlockActionResponse`, `blockAction` [`blocks.ts:blockAction`].
- `SaveGlobalActionInput`, `SaveGlobalActionResult`, `saveGlobalAction` [`save-global.ts:saveGlobalAction`].
- `MediaOption`, `listMediaAction` [`media.ts:listMediaAction`].

## Invariants

- Every action calls `getEditSession` and returns `AUTH`, `TWO_FACTOR` or `FORBIDDEN` instead of performing the work when the session is not valid [`save-draft.ts:saveDraftAction`].
- Inputs are validated for shape and size before delegation: page ids ≤64 chars, integer block index, object values ≤100 000 serialized characters, known global region, known block op [`save-draft.ts:parseInput`] [`save-global.ts:parseInput`] [`blocks.ts:parseInput`].
- Media listing returns `[]` for any non-OK session and never includes secrets [`media.ts:listMediaAction`].
- These actions do not replace collection access control; the delegated functions run with `overrideAccess: false` as the user [`save-draft.ts:saveDraftAction`].

## Side Effects

- Writes drafts, globals, publish state and version restores through the Local API.
- Queues scheduled publish jobs.
- Reads the media collection for the picker.

## Verification

- Run: `pnpm test`

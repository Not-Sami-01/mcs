# components/edit

## Overview

Client-side inline editor UI: the draft staff bar, per-block edit drawers, field controls, block toolbar, publish controls, layout previews and the live theme panel.

## Interface

- `ContentBox` — accessible dialog that autosaves after 2 s, serialises saves, shows conflicts and supports live preview callbacks [`ContentBox.tsx:ContentBox`].
- `Editable` — outline wrapper plus edit trigger, dialog, version tracking and focus return [`Editable.tsx:Editable`].
- `StaffBar` — edit-mode bar with publish controls, global editors and "view as visitor" [`StaffBar.tsx:StaffBar`].
- `PublishControls` — publish, discard, version history/restore and schedule forms [`PublishControls.tsx:PublishControls`].
- `BlockTools`, `AddSection`, `BlockTypeOption` — move/duplicate/hide/delete/add section actions [`BlockTools.tsx:BlockTools`].
- `EditFields`, `FieldList` — recursive text, textarea, select, number, checkbox, upload, group and array controls [`EditFields.tsx:EditFields`].
- `OptionPreviews`, `previewsFor`, `LayoutPreviewCards` — visual wireframe cards for layout selects [`OptionPreviews.tsx:LayoutPreviewCards`].
- `ThemePreview` — mini-page preview and swatches for the theme region [`ThemePreview.tsx:ThemePreview`].
- `GlobalEditorButton` — opens a global region; for theme it rewrites brand CSS variables live and refreshes after save [`GlobalEditorButton.tsx:GlobalEditorButton`].
- `EditSessionGuard` — client check that drops stale edit UI after sign-out [`EditSessionGuard.tsx:EditSessionGuard`].
- `Path`, `getAtPath`, `setAtPath` — immutable dot-path access for nested values [`paths.ts:setAtPath`].

## Invariants

- Autosave never retries after an error; it waits for the next edit or an explicit Save [`ContentBox.tsx:ContentBox`].
- Saves are serialised; a request arriving mid-save is replayed with the newest values [`ContentBox.tsx:ContentBox`].
- Closing with unsaved text attempts a save and keeps the dialog open on failure [`ContentBox.tsx:ContentBox`].
- A conflict offers reload, keep-mine and a per-field diff; it never silently overwrites [`ContentBox.tsx:ContentBox`].
- The dialog traps Tab, closes on Escape, focuses the first control and returns focus to its trigger [`ContentBox.tsx:ContentBox`] [`Editable.tsx:Editable`].
- Upload requires alt text before sending the file to `/api/media` [`EditFields.tsx:ImageControl`].
- Array controls enforce min/max rows; disabled actions explain the limit [`EditFields.tsx:ArrayControl`].
- Theme preview resets to a captured baseline before applying a draft palette, then calls `router.refresh()` after a successful save [`GlobalEditorButton.tsx:GlobalEditorButton`].
- The session guard is client-side only and never grants access [`EditSessionGuard.tsx:EditSessionGuard`].

## Side Effects

- Calls the server actions for draft save, block actions, publish, globals and media upload.
- Reads `/api/users/me` on visibility change/pageshow.
- Mutates `document.body` CSS variables during theme preview and opens external links for WhatsApp.

## Verification

- Run: `pnpm test`

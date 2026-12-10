# Layout styles, style previews and the hero carousel

Status: **built and applied 2026-12-09** (local and hosted databases).

## Goal

1. Every block type gets **2–3 layout styles** instead of one, and the styles that
   suit an image carry an optional image.
2. The style picker shows a **preview with sample copy** so an editor can see the
   shape before the section is added or saved. The admin "Add Layout" drawer
   uses the same idea for block types: each card shows that block's layout with
   its sample copy instead of Payload's identical grey placeholder.
3. The hero gains a **carousel** style (auto-rotating slides, pause control,
   reduced-motion aware).

## Why it is built this way

- Styles are data (`src/blocks/styles.ts`), not bespoke components per block: one
  list drives the Payload select, the content-box cards, the add-section picker
  and the valid values the renderer accepts. A new style means one entry plus a
  renderer branch, and the tests walk the list so nothing drifts.
- The image-bearing styles share one wrapper (`StyleFrame`) so every block puts
  the image in the same place (side-by-side ≥ `md`, stacked below) and uses the
  same framing, overlay and alt handling.
- Preview cards show **sample copy**, never the saved content: the point is to
  judge the shape. Sample text lives next to the style definition so it is
  translated/edited once.
- The add-section picker adds the chosen style with the block in the same
  request (`blockAction` gains an optional `style`), so no second edit is needed.

## Styles per block

| Block           | Styles                                      | Image style                  |
| --------------- | ------------------------------------------- | ---------------------------- |
| hero            | split, centered, banner, **carousel** (new) | banner, carousel             |
| trustStrip      | bar (default), cards                        | —                            |
| servicesGrid    | cards (default), rows                       | — (cards use service images) |
| whyChoose       | cards (default), image                      | image                        |
| ourDifference   | split (default), image                      | image                        |
| howItWorks      | steps (default), image                      | image                        |
| warrantyPromise | panel (default), image                      | image                        |
| whoWeServe      | cards (default), image                      | image                        |
| beforeAfter     | pairs (default), stacked                    | pairs carry images           |
| reviews         | cards (default), quotes                     | —                            |
| certificates    | grid (default), row                         | certificates carry images    |
| inspectionForm  | panel (default), image                      | image                        |
| faq             | list (default), image                       | image                        |
| cta             | band (default), image, light                | image                        |
| textBlocks      | split (default), image, centered            | image                        |
| contactDetails  | cards (default), band                       | —                            |

## Work plan

- [x] `src/blocks/styles.ts`: style lists, sample copy, `sampleBlock()` for previews.
- [x] Schema: shared `styleField()`, optional `image` upload on image styles, hero
      `slides` array + `carousel` variant value (`src/blocks/index.ts`, limits).
- [x] Migration `20261209_160000_block_styles` (applied to the local and hosted databases): `style` column on every block table and
      version table, `image_id` where added, hero slides tables, enum value.
      Regenerate `payload-types.ts`.
- [x] Renderers: `StyleFrame` wrapper + per-block style branches (16 blocks).
- [x] Hero carousel: client component (auto-advance, dots, arrows, pause,
      `prefers-reduced-motion`), first slide server-rendered for LCP.
- [x] Previews: style cards with sample copy in the content box; add-section
      picker shows the style preview and adds the chosen style.
- [x] Add Layout drawer: `src/blocks/thumbnail.ts` draws a 600×400 SVG of each
      block's default style with its sample copy, served from
      `/api/block-thumbnail/[slug]` (static, built from the style registry) and
      wired through `admin.images.thumbnail` in `src/blocks/index.ts`.
- [x] Seed: give the demo pages a mix of styles and images.
- [x] Tests: styles/registry coverage, preview builder, carousel markup.
- [x] Docs: PROGRESS (resume + log), CONTENT §6, DATABASE (fields + migration),
      DESIGNS §3/§5, INLINE-EDITING §4/§6.
- [x] Verify: typecheck, lint, focused tests, `SITE_ENV=staging build`, Chrome at
      390/768/1440, then commit and push.

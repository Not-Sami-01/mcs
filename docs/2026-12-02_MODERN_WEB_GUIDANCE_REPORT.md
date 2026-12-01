# Modern Web Guidance audit — 2026-12-02

Audit of the `mcs-website` Next.js application with Google Chrome's
[Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance-src)
legacy scanner (`modern-web-guidance@1.0.3`, source at `e50f86a`, cloned to
`temp/modern-web-guidance-src`).

Unlike a documentation contract, this audit looks for legacy web-platform
patterns that have a modern replacement, and points at the matching guide.
No source files were modified.

## Commands run

```bash
# Application source only (docs, examples and tests skipped)
npx modern-web-guidance@latest legacy-scan . --json --max-files 5000

# Whole tree, including docs, examples and tests
npx modern-web-guidance@latest legacy-scan . --json \
  --include-docs-and-tests --max-files 5000
```

## Results

| Scan | Files scanned | Rules active | Guides active | Findings |
| :--- | ---: | ---: | ---: | ---: |
| Application source | 252 | 52 | 38 | **0** |
| Whole tree (docs/tests included) | 325 | 52 | 38 | **0** |

Both scans exited 0. No legacy patterns were reported in any file.

## Detector validation

A zero-finding scan is only meaningful if the detector works, so it was
checked against a throwaway fixture (`/tmp/mwg-fixture/Dialog.tsx`) containing
a manual backdrop-dismiss listener:

```tsx
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
```

`legacy-scan` reported one `dialog` finding at line 2 with the guidance to use
declarative `<dialog closedby="any">`, confirming the scan pipeline detects
patterns in `.tsx` files. The fixture lives outside the repository and is not
part of this project.

## Coverage and limitations

- The scanner ships 52 rules across 38 guides, roughly 20% of the guidance
  corpus; the remainder is feature guidance rather than legacy detection.
- A clean result means "no known legacy patterns from the rule set", not "the
  app already uses every modern API". Opportunities such as view transitions,
  container queries, `popover`, `field-sizing`, scroll-driven animations or
  `scheduler.yield` are adopted by choice, and the scanner does not require
  them.
- Rule-based detection is static: it reads source text and syntax and does not
  run the app or measure runtime behaviour.
- Generated files, `node_modules`, and binary assets are outside the scan.

## Recommended follow-ups

1. Query the guidance for the areas this site actually exercises before the
   next UI change, for example:
   `npx modern-web-guidance search "animate dialog modal backdrop"` or
   `npx modern-web-guidance search "form validation user-invalid"`.
2. Keep this scan in the pre-release checklist so regressions toward legacy
   patterns are caught; it is fast and requires no credentials.
3. Treat the 38 active guides as the floor, not the ceiling: retrieve a guide
   by ID (`npx modern-web-guidance retrieve <id>`) when touching forms,
   dialogs, navigation or scroll behaviour.

The per-directory contracts and drift report from the earlier EGM pass are
unchanged and remain in place; this report is additive.

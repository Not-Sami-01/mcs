# components/layout

## Overview

Site chrome: header and desktop nav, mobile disclosure menu, footer, mobile sticky action bar, floating WhatsApp button, icons, link anchor and skip link.

## Interface

- `Header` — logo, xl three-column centred nav, phone/quote/inspection actions and mobile menu [`Header.tsx:Header`].
- `MobileMenu` — native `<details>` disclosure with nested children and actions [`MobileMenu.tsx:MobileMenu`].
- `Footer` — logo/contacts, configured link columns and copyright [`Footer.tsx:Footer`].
- `MobileStickyBar` — fixed call/WhatsApp/inspection bar below `lg` [`MobileStickyBar.tsx:MobileStickyBar`].
- `WhatsAppButton` — desktop floating WhatsApp action; page-aware message on click [`WhatsAppButton.tsx:WhatsAppButton`].
- `PhoneIcon`, `WhatsAppIcon`, `MenuIcon` — lucide `Phone`, the supplied WhatsApp vector and the menu mark [`icons.tsx:WhatsAppIcon`].
- `NavAnchor` — internal `next/link`, external validated anchor [`NavAnchor.tsx:NavAnchor`].
- `SkipLink` — first focusable element targeting `#main-content` [`SkipLink.tsx:SkipLink`].

## Invariants

- Call and WhatsApp controls render only when `SiteChrome` contains saved contact values [`Header.tsx:Header`] [`MobileStickyBar.tsx:MobileStickyBar`].
- The primary nav is hidden below `xl` and centred with a grid at `xl`+; link padding tightens at `xl` so eight links fit at 1280 px [`Header.tsx:Header`].
- Action class strings carry no display utility, so `hidden` breakpoint pairs are not overridden (the mobile overflow fix) [`Header.tsx:primaryAction`].
- `MobileMenu` works without JavaScript [`MobileMenu.tsx:MobileMenu`].
- The mobile bar reserves layout space via a spacer in the root layout [`MobileStickyBar.tsx:MobileStickyBar`].
- WhatsApp clicks honour modifier keys and open in a new tab with `noopener,noreferrer`; the server-rendered href works without JavaScript [`WhatsAppButton.tsx:WhatsAppButton`].

## Side Effects

- Reads `usePathname` in client components.
- Opens WhatsApp links in a new tab; the analytics listener records `whatsapp_click`.

## Verification

- Run: `pnpm test`

'use client';

import Script from 'next/script';
import { useEffect } from 'react';

import { anchorClickEvent, trackEvent } from '@/lib/analytics';

/**
 * GA4 loader and the one delegated click listener for call and WhatsApp
 * clicks (CP-6.4, docs/SEO.md §6).
 *
 * gtag.js loads with `lazyOnload` so analytics never delays the page; with no
 * measurement ID the component renders nothing and no listener is attached.
 * Links carry `data-track-location` (and `data-track-product` on product
 * pages) and no component has to know about analytics.
 */
export function Analytics({ ga4Id }: { ga4Id: string | null }) {
  useEffect(() => {
    if (!ga4Id) return;

    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const tracked = anchorClickEvent({
        href: anchor.getAttribute('href'),
        pagePath: window.location.pathname,
        location: anchor.dataset.trackLocation,
        product: anchor.dataset.trackProduct,
      });

      if (tracked) trackEvent(tracked.event, tracked.params);
    };

    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [ga4Id]);

  if (!ga4Id) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`}
        strategy="lazyOnload"
      />
      <Script id="ga4-init" strategy="lazyOnload">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(
          ga4Id,
        )});`}
      </Script>
    </>
  );
}

/**
 * GA4 event tracking (CP-6.4, docs/SEO.md §6).
 *
 * One delegated click listener in `Analytics` covers call and WhatsApp links;
 * components and form handlers call `trackEvent` for the events that only they
 * know about (form submit, add to quote, chat open).
 *
 * Never send names, phone numbers, emails or free text here: the parameters
 * are page context only.
 */

export type AnalyticsParams = Record<string, string | number | boolean | undefined>;

type GtagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

/** Sends one event to GA4 when analytics is loaded; a no-op otherwise. */
export function trackEvent(event: string, params: AnalyticsParams = {}): void {
  if (typeof window === 'undefined') return;

  const target = window as GtagWindow;

  if (typeof target.gtag === 'function') {
    target.gtag('event', event, params);
    return;
  }

  // The dataLayer queue is read by gtag.js once it loads.
  target.dataLayer = target.dataLayer ?? [];
  target.dataLayer.push({ event, ...params });
}

export type AnchorTrackedEvent = {
  event: 'call_click' | 'whatsapp_click';
  params: AnalyticsParams;
};

/**
 * Maps a clicked link to its event. `tel:` links and WhatsApp links are the
 * two the delegated listener knows; everything else returns null.
 */
export function anchorClickEvent({
  href,
  pagePath,
  location,
  product,
}: {
  href: string | null | undefined;
  pagePath: string;
  location?: string | null;
  product?: string | null;
}): AnchorTrackedEvent | null {
  if (!href) return null;

  const target = href.trim();
  const params: AnalyticsParams = {
    page_path: pagePath,
    location: location?.trim() || 'page',
  };

  if (target.toLowerCase().startsWith('tel:')) {
    return { event: 'call_click', params };
  }

  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(target)) {
    return {
      event: 'whatsapp_click',
      params: product?.trim() ? { ...params, product: product.trim() } : params,
    };
  }

  return null;
}

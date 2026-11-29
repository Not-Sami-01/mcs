import { describe, expect, it, vi } from 'vitest';

import { anchorClickEvent, trackEvent } from './analytics';

describe('anchorClickEvent', () => {
  it('tracks a tel link with its location', () => {
    expect(
      anchorClickEvent({
        href: 'tel:+923001234567',
        pagePath: '/services/termites',
        location: 'header',
      }),
    ).toEqual({
      event: 'call_click',
      params: { page_path: '/services/termites', location: 'header' },
    });
  });

  it('tracks WhatsApp links, including the product when one is set', () => {
    expect(
      anchorClickEvent({
        href: 'https://wa.me/923001234567?text=Hello',
        pagePath: '/products/gel',
        location: 'product',
        product: 'Termite gel',
      }),
    ).toEqual({
      event: 'whatsapp_click',
      params: {
        page_path: '/products/gel',
        location: 'product',
        product: 'Termite gel',
      },
    });

    expect(
      anchorClickEvent({
        href: 'https://api.whatsapp.com/send?phone=923001234567',
        pagePath: '/',
      }),
    ).toEqual({
      event: 'whatsapp_click',
      params: { page_path: '/', location: 'page' },
    });
  });

  it('ignores every other link', () => {
    expect(anchorClickEvent({ href: '/contact-us', pagePath: '/' })).toBeNull();
    expect(anchorClickEvent({ href: 'mailto:hello@example.com', pagePath: '/' })).toBeNull();
    expect(anchorClickEvent({ href: undefined, pagePath: '/' })).toBeNull();
    expect(anchorClickEvent({ href: '', pagePath: '/' })).toBeNull();
  });
});

describe('trackEvent', () => {
  it('queues on the dataLayer when gtag has not loaded', () => {
    const push = vi.fn();
    (globalThis as unknown as { window: unknown }).window = {
      dataLayer: { push } as unknown as unknown[],
    };

    trackEvent('form_submit', { form_type: 'quote' });

    expect(push).toHaveBeenCalledWith({ event: 'form_submit', form_type: 'quote' });
    delete (globalThis as { window?: unknown }).window;
  });
});

'use client';

import { usePathname } from 'next/navigation';
import type { MouseEvent } from 'react';

import { whatsappHref } from '@/lib/links';
import { pageWhatsAppMessage } from '@/lib/page-whatsapp';
import { messages } from '@/messages';

import { WhatsAppIcon } from './icons';

/**
 * Desktop floating WhatsApp button; mobile uses the sticky bar instead.
 *
 * The server-rendered link is the generic saved greeting, so it works without
 * JavaScript. With JavaScript the click opens the same conversation prefilled
 * with the current page or product name (CP-6.4).
 */
export function WhatsAppButton({
  whatsapp,
  whatsappNumber,
  companyName,
}: {
  whatsapp: { href: string } | null;
  whatsappNumber: string | null;
  companyName: string;
}) {
  const pathname = usePathname();

  if (!whatsapp && !whatsappNumber) return null;

  function openPageChat(event: MouseEvent<HTMLAnchorElement>) {
    if (!whatsappNumber) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const href = whatsappHref(
      whatsappNumber,
      pageWhatsAppMessage({
        title: document.title,
        companyName,
        pathname,
        origin: window.location.origin,
        template: messages.whatsapp.page,
      }),
    );
    if (!href) return;

    event.preventDefault();
    // The delegated listener in Analytics records the whatsapp_click.
    window.open(href, '_blank', 'noopener,noreferrer');
  }

  return (
    <a
      href={whatsapp?.href ?? whatsappHref(whatsappNumber, messages.whatsapp.greeting) ?? '#'}
      aria-label={messages.a11y.chatOnWhatsApp}
      data-track-location="floating"
      rel="noopener noreferrer"
      onClick={openPageChat}
      className="fixed end-6 bottom-6 z-40 hidden h-12 w-12 items-center justify-center rounded-input bg-brand-deep text-brand-primary-contrast shadow-card transition-colors hover:bg-brand-primary lg:inline-flex"
    >
      <WhatsAppIcon className="h-5 w-5" />
    </a>
  );
}

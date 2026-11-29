'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { MouseEvent } from 'react';

import { whatsappHref } from '@/lib/links';
import { pageWhatsAppMessage } from '@/lib/page-whatsapp';
import { messages } from '@/messages';

import { PhoneIcon, WhatsAppIcon } from './icons';

/**
 * Mobile-only sticky action bar (docs/DESIGNS.md §3). Call and WhatsApp appear
 * only when staff saved real numbers; Free Inspection is always available.
 * A spacer in the layout keeps the footer clear of the bar.
 *
 * The WhatsApp target is prefilled with the page or product name on tap
 * (CP-6.4); the rendered link is the generic saved greeting for no-JavaScript.
 */
export function MobileStickyBar({
  phone,
  whatsapp,
  whatsappNumber,
  companyName,
}: {
  phone: { href: string } | null;
  whatsapp: { href: string } | null;
  whatsappNumber: string | null;
  companyName: string;
}) {
  const pathname = usePathname();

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
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="flex">
        {phone ? (
          <a
            href={phone.href}
            aria-label={messages.a11y.call}
            data-track-location="sticky_bar"
            className="flex min-h-14 flex-1 items-center justify-center gap-2 border-e border-line text-sm font-medium text-ink"
          >
            <PhoneIcon />
            {messages.cta.call}
          </a>
        ) : null}

        {whatsapp || whatsappNumber ? (
          <a
            href={whatsapp?.href ?? whatsappHref(whatsappNumber, messages.whatsapp.greeting) ?? '#'}
            aria-label={messages.a11y.chatOnWhatsApp}
            data-track-location="sticky_bar"
            rel="noopener noreferrer"
            onClick={openPageChat}
            className="flex min-h-14 flex-1 items-center justify-center gap-2 border-e border-line bg-whatsapp text-sm font-medium text-ink"
          >
            <WhatsAppIcon />
            {messages.cta.whatsapp}
          </a>
        ) : null}

        <Link
          href="/free-inspection"
          className="flex min-h-14 flex-1 items-center justify-center bg-brand-primary px-3 text-center text-sm font-medium text-brand-primary-contrast"
        >
          {messages.cta.freeInspection}
        </Link>
      </div>
    </div>
  );
}

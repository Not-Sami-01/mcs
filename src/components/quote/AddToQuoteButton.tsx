'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

import { trackEvent } from '@/lib/analytics';
import {
  addBasketItem,
  QUOTE_BASKET_EVENT,
  readBasket,
  writeBasket,
  type QuoteBasketItem,
} from '@/lib/quote-basket';

import { basketStorage } from './useQuoteBasket';

/**
 * Add to Quote (CP-6.4). With JavaScript the chosen product and pack go into
 * the basket before the visitor lands on `/get-a-quote`; an unmodified link
 * keeps working without it, carrying the item in the query string instead.
 */
export function AddToQuoteButton({
  item,
  href,
  className,
  children,
}: {
  item: QuoteBasketItem;
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const router = useRouter();

  return (
    <Link
      href={href}
      className={className}
      onClick={(event) => {
        // Let new-tab and modified clicks behave normally.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        const storage = basketStorage();
        writeBasket(storage, addBasketItem(readBasket(storage), item));
        window.dispatchEvent(new Event(QUOTE_BASKET_EVENT));
        trackEvent('add_to_quote', { product: item.title, pack: item.packLabel });

        event.preventDefault();
        router.push('/get-a-quote');
      }}
    >
      {children}
    </Link>
  );
}

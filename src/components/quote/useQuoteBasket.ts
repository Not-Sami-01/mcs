'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import {
  addBasketItem,
  parseAddParams,
  QUOTE_BASKET_EVENT,
  readBasket,
  removeBasketItem,
  setBasketQuantity,
  writeBasket,
  type QuoteBasketItem,
} from '@/lib/quote-basket';

/** localStorage can throw when storage is blocked (private mode, policy). */
export function basketStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function announce(): void {
  window.dispatchEvent(new Event(QUOTE_BASKET_EVENT));
}

/**
 * Reads and writes the quote basket (CP-6.4). State starts empty so server
 * and client markup match, then loads after mount. Other tabs (`storage`) and
 * other components in this tab (`mcs:quote-basket`) stay in sync.
 *
 * An Add to Quote link may carry `?product=&title=&pack=`; on the quote page
 * that item is folded in once and the query string is removed.
 */
export function useQuoteBasket() {
  const [items, setItems] = useState<QuoteBasketItem[]>([]);
  const [ready, setReady] = useState(false);
  const imported = useRef(false);

  useEffect(() => {
    const storage = basketStorage();
    let current = readBasket(storage);

    if (!imported.current && window.location.pathname.replace(/\/+$/, '') === '/get-a-quote') {
      imported.current = true;
      const item = parseAddParams(window.location.search);
      if (item) {
        current = addBasketItem(current, item);
        writeBasket(storage, current);
        window.history.replaceState(null, '', window.location.pathname);
      }
    }

    setItems(current);
    setReady(true);

    const sync = () => setItems(readBasket(storage));
    window.addEventListener(QUOTE_BASKET_EVENT, sync);
    window.addEventListener('storage', sync);

    return () => {
      window.removeEventListener(QUOTE_BASKET_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const commit = useCallback((next: QuoteBasketItem[]) => {
    writeBasket(basketStorage(), next);
    setItems(next);
    announce();
  }, []);

  const add = useCallback(
    (item: QuoteBasketItem) => {
      commit(addBasketItem(readBasket(basketStorage()), item));
    },
    [commit],
  );

  const remove = useCallback(
    (id: number, packLabel: string) => {
      commit(removeBasketItem(readBasket(basketStorage()), id, packLabel));
    },
    [commit],
  );

  const setQuantity = useCallback(
    (id: number, packLabel: string, quantity: number) => {
      commit(setBasketQuantity(readBasket(basketStorage()), id, packLabel, quantity));
    },
    [commit],
  );

  const clear = useCallback(() => commit([]), [commit]);

  return { items, ready, add, remove, setQuantity, clear };
}

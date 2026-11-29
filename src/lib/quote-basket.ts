import { COUNT_LIMITS } from '@/cms/limits';

/**
 * The quote basket (CP-6.4, docs/CONTENT.md §9).
 *
 * Add to Quote writes product and pack here; the Get a Quote form reads the
 * same list and submits it as `items`. The basket is browser-only state, so
 * these helpers take an injected storage and stay pure enough to test.
 *
 * Nothing customer-specific is stored: only a product id, its display title
 * and the chosen pack, so a basket can never leak a name or phone number.
 */

export type QuoteBasketItem = {
  /** Product row id; the leads `items` relationship stores this. */
  id: number;
  title: string;
  packLabel: string;
  quantity: number;
};

export const QUOTE_BASKET_STORAGE_KEY = 'mcs.quote-basket';
/** Same-tab change event, because `storage` only fires in other tabs. */
export const QUOTE_BASKET_EVENT = 'mcs:quote-basket';

/** Matches the lead collection's item cap (docs/CONTENT.md §5). */
export const MAX_QUOTE_BASKET_ITEMS = COUNT_LIMITS.leadItems.max;
export const MAX_QUOTE_ITEM_QUANTITY = 999;

type BasketStorage = Pick<Storage, 'getItem' | 'setItem'>;

const cleanText = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

const clampQuantity = (value: unknown): number => {
  const quantity = Math.floor(Number(value));
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(Math.max(quantity, 1), MAX_QUOTE_ITEM_QUANTITY);
};

/** Stable identity: the same product in two pack sizes are two lines. */
export function basketKey(item: Pick<QuoteBasketItem, 'id' | 'packLabel'>): string {
  return `${item.id}:${item.packLabel}`;
}

/**
 * Validates whatever was found in storage or a URL. Invalid rows are dropped,
 * duplicates merge (quantities add up) and the list is capped, so a tampered
 * value cannot produce more than the lead schema accepts.
 */
export function parseBasketItems(value: unknown): QuoteBasketItem[] {
  if (!Array.isArray(value)) return [];

  const items: QuoteBasketItem[] = [];

  for (const entry of value) {
    if (!entry || typeof entry !== 'object') continue;
    const raw = entry as Record<string, unknown>;
    const id = Math.floor(Number(raw.id));
    if (!Number.isInteger(id) || id <= 0) continue;

    const title = cleanText(raw.title, 200);
    if (!title) continue;

    const item: QuoteBasketItem = {
      id,
      title,
      packLabel: cleanText(raw.packLabel, 100),
      quantity: clampQuantity(raw.quantity),
    };

    const existing = items.find((candidate) => basketKey(candidate) === basketKey(item));
    if (existing) {
      existing.quantity = Math.min(existing.quantity + item.quantity, MAX_QUOTE_ITEM_QUANTITY);
    } else if (items.length < MAX_QUOTE_BASKET_ITEMS) {
      items.push(item);
    }
  }

  return items;
}

/** Adds one line, merging into an existing product/pack line. */
export function addBasketItem(items: QuoteBasketItem[], item: QuoteBasketItem): QuoteBasketItem[] {
  return parseBasketItems([...items, item]);
}

export function removeBasketItem(
  items: QuoteBasketItem[],
  id: number,
  packLabel: string,
): QuoteBasketItem[] {
  const key = basketKey({ id, packLabel });
  return items.filter((item) => basketKey(item) !== key);
}

export function setBasketQuantity(
  items: QuoteBasketItem[],
  id: number,
  packLabel: string,
  quantity: number,
): QuoteBasketItem[] {
  const key = basketKey({ id, packLabel });
  return items.map((item) =>
    basketKey(item) === key ? { ...item, quantity: clampQuantity(quantity) } : item,
  );
}

export function readBasket(storage: BasketStorage | null): QuoteBasketItem[] {
  if (!storage) return [];
  try {
    return parseBasketItems(JSON.parse(storage.getItem(QUOTE_BASKET_STORAGE_KEY) ?? '[]'));
  } catch {
    return [];
  }
}

export function writeBasket(storage: BasketStorage | null, items: QuoteBasketItem[]): void {
  if (!storage) return;
  try {
    storage.setItem(QUOTE_BASKET_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage can be full or blocked (private mode); the page still works.
  }
}

/**
 * Reads `?product=<id>&title=<name>&pack=<label>` from an Add to Quote link.
 * This is the no-localStorage fallback: the link itself carries the item, and
 * the quote page folds it into the basket once.
 */
export function parseAddParams(search: string | URLSearchParams): QuoteBasketItem | null {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;
  const id = Math.floor(Number(params.get('product')));
  if (!Number.isInteger(id) || id <= 0) return null;

  const title = cleanText(params.get('title'), 200);
  if (!title) return null;

  return {
    id,
    title,
    packLabel: cleanText(params.get('pack'), 100),
    quantity: 1,
  };
}

/** The shape the public lead route accepts for its `items` field. */
export function basketLeadItems(
  items: QuoteBasketItem[],
): { product: number; packLabel: string; quantity: number }[] {
  return items
    .slice(0, MAX_QUOTE_BASKET_ITEMS)
    .map((item) => ({ product: item.id, packLabel: item.packLabel, quantity: item.quantity }));
}

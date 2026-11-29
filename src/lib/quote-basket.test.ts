import { describe, expect, it } from 'vitest';

import {
  addBasketItem,
  basketKey,
  basketLeadItems,
  MAX_QUOTE_BASKET_ITEMS,
  parseAddParams,
  parseBasketItems,
  QUOTE_BASKET_STORAGE_KEY,
  readBasket,
  removeBasketItem,
  setBasketQuantity,
  writeBasket,
  type QuoteBasketItem,
} from './quote-basket';

const item = (overrides: Partial<QuoteBasketItem> = {}): QuoteBasketItem => ({
  id: 1,
  title: 'Termite gel',
  packLabel: '250 g',
  quantity: 1,
  ...overrides,
});

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
}

describe('parseBasketItems', () => {
  it('drops invalid rows and keeps the valid ones', () => {
    const parsed = parseBasketItems([
      item(),
      { id: 0, title: 'No id', quantity: 1 },
      { id: 5, title: '', quantity: 1 },
      'nonsense',
      null,
    ]);

    expect(parsed).toEqual([item()]);
  });

  it('merges duplicate product and pack lines and caps quantities', () => {
    const parsed = parseBasketItems([item({ quantity: 2 }), item({ quantity: 5000 })]);

    expect(parsed).toHaveLength(1);
    expect(parsed[0].quantity).toBe(999);
  });

  it('caps the list at the lead item limit', () => {
    const rows = Array.from({ length: MAX_QUOTE_BASKET_ITEMS + 5 }, (_, index) =>
      item({ id: index + 1, packLabel: `pack-${index}` }),
    );

    expect(parseBasketItems(rows)).toHaveLength(MAX_QUOTE_BASKET_ITEMS);
  });

  it('treats a non-array as an empty basket', () => {
    expect(parseBasketItems('nope')).toEqual([]);
    expect(parseBasketItems(null)).toEqual([]);
  });
});

describe('basket operations', () => {
  it('adds a new product/pack line and merges an existing one', () => {
    const start = [item({ quantity: 1 })];
    const merged = addBasketItem(start, item({ quantity: 2 }));

    expect(merged[0].quantity).toBe(3);

    const separate = addBasketItem(merged, item({ packLabel: '1 kg' }));
    expect(separate).toHaveLength(2);
    expect(basketKey(separate[1])).toBe('1:1 kg');
  });

  it('removes only the matching product and pack', () => {
    const items = [item(), item({ packLabel: '1 kg' }), item({ id: 2 })];

    expect(removeBasketItem(items, 1, '250 g')).toEqual([
      item({ packLabel: '1 kg' }),
      item({ id: 2 }),
    ]);
  });

  it('clamps quantity changes instead of storing nonsense', () => {
    const items = [item()];

    expect(setBasketQuantity(items, 1, '250 g', 0)[0].quantity).toBe(1);
    expect(setBasketQuantity(items, 1, '250 g', 5000)[0].quantity).toBe(999);
    expect(setBasketQuantity(items, 1, '250 g', Number.NaN)[0].quantity).toBe(1);
  });
});

describe('storage', () => {
  it('round-trips the basket', () => {
    const storage = memoryStorage();
    const items = [item({ quantity: 4 })];

    writeBasket(storage, items);

    expect(storage.getItem(QUOTE_BASKET_STORAGE_KEY)).toContain('Termite gel');
    expect(readBasket(storage)).toEqual(items);
  });

  it('returns an empty basket for corrupt or missing data', () => {
    const storage = memoryStorage();

    expect(readBasket(storage)).toEqual([]);

    storage.setItem(QUOTE_BASKET_STORAGE_KEY, '{not json');
    expect(readBasket(storage)).toEqual([]);
    expect(readBasket(null)).toEqual([]);
  });
});

describe('parseAddParams', () => {
  it('reads an Add to Quote link', () => {
    expect(parseAddParams('?product=7&title=Termite%20gel&pack=250%20g')).toEqual({
      id: 7,
      title: 'Termite gel',
      packLabel: '250 g',
      quantity: 1,
    });
  });

  it('ignores a link without a usable product or title', () => {
    expect(parseAddParams('?product=abc&title=Gel')).toBeNull();
    expect(parseAddParams('?product=7')).toBeNull();
    expect(parseAddParams('')).toBeNull();
  });
});

describe('basketLeadItems', () => {
  it('maps basket lines to the lead schema shape', () => {
    expect(basketLeadItems([item({ id: 3, quantity: 2 })])).toEqual([
      { product: 3, packLabel: '250 g', quantity: 2 },
    ]);
  });
});

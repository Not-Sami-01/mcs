'use client';

import { messages } from '@/messages';
import type { QuoteBasketItem } from '@/lib/quote-basket';

const copy = messages.quoteBasket;

/**
 * The quote basket shown above the Get a Quote form (CP-6.4). Quantities can
 * be changed and lines removed here; the form submits the same list as the
 * lead's `items`.
 */
export function QuoteBasketPanel({
  items,
  onQuantity,
  onRemove,
  onClear,
}: {
  items: QuoteBasketItem[];
  onQuantity: (id: number, packLabel: string, quantity: number) => void;
  onRemove: (id: number, packLabel: string) => void;
  onClear: () => void;
}) {
  return (
    <fieldset className="mb-6 rounded-input border border-line bg-surface-alt/60 p-4">
      <legend className="px-1 text-sm font-medium text-ink">{copy.title}</legend>

      {items.length === 0 ? (
        <p className="mt-1 text-sm text-ink-muted">{copy.empty}</p>
      ) : (
        <>
          <ul className="mt-1 divide-y divide-line">
            {items.map((item) => (
              <li
                key={`${item.id}-${item.packLabel}`}
                className="flex flex-wrap items-center gap-3 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{item.title}</p>
                  {item.packLabel ? (
                    <p className="text-xs text-ink-muted">{item.packLabel}</p>
                  ) : null}
                </div>

                <label className="flex items-center gap-2 text-xs text-ink-muted">
                  {copy.quantity}
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={item.quantity}
                    onChange={(event) =>
                      onQuantity(item.id, item.packLabel, Number(event.currentTarget.value))
                    }
                    aria-label={`${copy.quantityFor} ${item.title}`}
                    className="h-9 w-16 rounded-input border border-line bg-surface px-2 text-sm text-ink"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => onRemove(item.id, item.packLabel)}
                  className="text-xs font-medium text-ink-muted underline underline-offset-2 hover:text-danger"
                >
                  {copy.remove}
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={onClear}
              className="text-xs font-medium text-ink-muted underline underline-offset-2 hover:text-ink"
            >
              {copy.clear}
            </button>
          </div>
        </>
      )}
    </fieldset>
  );
}

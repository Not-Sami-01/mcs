import { messages } from '@/messages';

import { resolveStyle } from '@/blocks/styles';

import type { BlockOf } from './types';

/**
 * `proofNote` is internal and deliberately never rendered. Two styles: one
 * quiet bar of figures, or a row of separate cards (docs/BLOCK-STYLES.md).
 */
export function TrustStrip({ block }: { block: BlockOf<'trustStrip'> }) {
  const items = block.items ?? [];
  if (items.length === 0) return null;

  const style = resolveStyle('trustStrip', block.style);
  const cards = style?.value === 'cards';

  return (
    <section
      aria-label={messages.blocks.trustStripLabel}
      className={cards ? 'bg-surface' : 'bg-surface-alt'}
    >
      <div className="mx-auto w-full max-w-6xl px-5 py-8 md:px-8">
        <dl
          className={
            cards
              ? 'grid gap-4 sm:grid-cols-3'
              : 'grid gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-3'
          }
        >
          {items.map((item, index) => (
            <div
              key={item.id ?? `stat-${index}`}
              className={
                cards
                  ? 'rounded-card border border-line bg-surface px-6 py-7'
                  : 'bg-surface px-6 py-7'
              }
            >
              <dt className="text-4xl font-medium text-brand-primary">
                <span className="content-text">{item.statValue}</span>
              </dt>
              <dd className="content-text mt-2 text-sm font-medium text-ink-muted">
                {item.statLabel}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

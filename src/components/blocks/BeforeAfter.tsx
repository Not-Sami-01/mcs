import { resolveStyle } from '@/blocks/styles';
import { messages } from '@/messages';

import { Section, SectionHeading } from './Section';
import { SiteImage } from './SiteImage';
import type { BlockOf } from './types';

/** Pairs without recorded photo consent are never published (Q15). */
export function BeforeAfter({ block }: { block: BlockOf<'beforeAfter'> }) {
  const pairs = (block.pairs ?? []).filter((pair) => pair.consentConfirmed === true);
  if (pairs.length === 0) return null;

  const style = resolveStyle('beforeAfter', block.style);
  const stacked = style?.value === 'stacked';

  return (
    <Section tone={stacked ? 'alt' : 'surface'}>
      <SectionHeading>{block.headline}</SectionHeading>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {pairs.map((pair, index) => (
          <figure key={pair.id ?? `pair-${index}`}>
            <div className={stacked ? 'grid gap-2' : 'grid grid-cols-2 gap-2'}>
              {(
                [
                  { label: messages.blocks.before, image: pair.before },
                  { label: messages.blocks.after, image: pair.after },
                ] as const
              ).map((side) => (
                <div key={side.label}>
                  <div
                    className={`overflow-hidden rounded-card bg-surface ${
                      stacked ? 'aspect-[16/10]' : 'aspect-square'
                    }`}
                  >
                    <SiteImage
                      image={side.image}
                      sizes={
                        stacked
                          ? '(max-width: 767px) 100vw, 560px'
                          : '(max-width: 767px) 50vw, 300px'
                      }
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="mt-2 text-xs font-medium text-ink-muted">{side.label}</p>
                </div>
              ))}
            </div>
            {pair.caption || pair.area ? (
              <figcaption className="content-text mt-3 text-sm text-ink-muted">
                {pair.caption}
                {pair.caption && pair.area ? ' — ' : null}
                {pair.area}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    </Section>
  );
}

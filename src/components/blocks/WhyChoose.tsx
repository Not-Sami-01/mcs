import { resolveStyle } from '@/blocks/styles';

import { Section, SectionHeading } from './Section';
import { SiteImage } from './SiteImage';
import type { BlockOf } from './types';

/**
 * Two styles: cards in a grid, or a compact list of rows with the body copy
 * beneath the title (docs/BLOCK-STYLES.md).
 */
export function WhyChoose({ block }: { block: BlockOf<'whyChoose'> }) {
  const style = resolveStyle('whyChoose', block.style);
  const withImage = style?.image === 'side' && Boolean(block.image);
  const items = block.items ?? [];

  const heading = (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <SectionHeading>{block.headline}</SectionHeading>
      <p className="max-w-xs text-sm text-ink-muted md:pb-2">
        No theatre. Just the steps that make a treatment work.
      </p>
    </div>
  );

  if (!withImage) {
    return (
      <Section tone="alt">
        {heading}
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {items.map((item, index) => (
            <li
              key={item.id ?? `why-${index}`}
              className="h-full rounded-card border border-line bg-surface p-6"
            >
              <span aria-hidden="true" className="block h-2 w-2 bg-brand-accent" />
              <h3 className="content-text mt-4 text-lg text-ink">{item.cardTitle}</h3>
              <p className="content-text mt-2 text-sm leading-relaxed text-ink-muted">
                {item.cardBody}
              </p>
            </li>
          ))}
        </ul>
      </Section>
    );
  }

  return (
    <Section>
      {heading}
      <div className="mt-10 grid gap-10 md:grid-cols-[1.05fr_0.95fr] md:items-center">
        <ul className="space-y-4">
          {items.map((item, index) => (
            <li
              key={item.id ?? `why-${index}`}
              className="flex gap-4 rounded-card border border-line bg-surface p-5"
            >
              <span aria-hidden="true" className="mt-2 block h-2 w-2 shrink-0 bg-brand-accent" />
              <div>
                <h3 className="content-text text-lg text-ink">{item.cardTitle}</h3>
                <p className="content-text mt-1 text-sm leading-relaxed text-ink-muted">
                  {item.cardBody}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <SiteImage
          image={block.image}
          sizes="(max-width: 767px) 100vw, 45vw"
          className="aspect-[4/3] w-full rounded-panel border border-line object-cover"
        />
      </div>
    </Section>
  );
}

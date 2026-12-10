import { resolveStyle } from '@/blocks/styles';
import type { SiteChrome } from '@/cms/site-chrome';

import { BlockAction, resolveAction } from './BlockAction';
import { Section, SectionHeading } from './Section';
import { SiteImage } from './SiteImage';
import type { BlockOf } from './types';

/** A grid of audience cards, or those cards beside a framed image. */
export function WhoWeServe({
  block,
  chrome,
}: {
  block: BlockOf<'whoWeServe'>;
  chrome: SiteChrome;
}) {
  const style = resolveStyle('whoWeServe', block.style);
  const withImage = style?.image === 'side' && Boolean(block.image);

  const cards = (
    <ul
      className={
        withImage
          ? 'grid gap-4 sm:grid-cols-2'
          : 'mt-10 grid gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-2 lg:grid-cols-3'
      }
    >
      {(block.items ?? []).map((item, index) => (
        <li
          key={item.id ?? `audience-${index}`}
          className={`group flex h-full flex-col p-6 ${
            withImage
              ? 'rounded-card border border-line bg-surface'
              : 'bg-surface transition hover:bg-surface-alt'
          }`}
        >
          <span className="text-xs font-medium text-ink-muted">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className="content-text mt-3 line-clamp-2 text-lg font-medium text-ink">
            {item.title}
          </h3>
          <p className="content-text mt-2 line-clamp-4 text-sm leading-relaxed text-ink-muted">
            {item.cardBody}
          </p>
          <div className="mt-auto pt-5">
            <BlockAction action={resolveAction(item.link, chrome)} variant="outline" />
          </div>
        </li>
      ))}
    </ul>
  );

  if (!withImage) {
    return (
      <Section>
        <SectionHeading>{block.headline}</SectionHeading>
        {cards}
      </Section>
    );
  }

  return (
    <Section tone="alt">
      <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <SectionHeading>{block.headline}</SectionHeading>
          <SiteImage
            image={block.image}
            sizes="(max-width: 1023px) 100vw, 35vw"
            className="mt-8 aspect-[4/3] w-full rounded-panel border border-line object-cover"
          />
        </div>
        {cards}
      </div>
    </Section>
  );
}

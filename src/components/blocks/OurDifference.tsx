import { resolveStyle } from '@/blocks/styles';

import { Section, SectionHeading } from './Section';
import { SiteImage } from './SiteImage';
import type { BlockOf } from './types';

/** Split copy, or the same copy beside a framed image (docs/BLOCK-STYLES.md). */
export function OurDifference({ block }: { block: BlockOf<'ourDifference'> }) {
  const style = resolveStyle('ourDifference', block.style);
  const withImage = style?.image === 'side' && Boolean(block.image);

  const copy = (
    <>
      <SectionHeading>{block.headline}</SectionHeading>
      <p className="content-text mt-4 text-ink-muted">{block.shortParagraph}</p>

      {(block.points ?? []).length > 0 ? (
        <ul className="mt-6 space-y-3">
          {(block.points ?? []).map((item, index) => (
            <li key={item.id ?? `point-${index}`} className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-2 h-2 w-2 shrink-0 rounded-sm bg-brand-primary"
              />
              <span className="content-text">{item.point}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );

  if (!withImage) {
    return (
      <Section tone="alt">
        <div className="max-w-3xl">{copy}</div>
      </Section>
    );
  }

  return (
    <Section>
      <div className="grid items-center gap-10 md:grid-cols-[1.05fr_0.95fr]">
        <div>{copy}</div>
        <SiteImage
          image={block.image}
          sizes="(max-width: 767px) 100vw, 45vw"
          className="aspect-[4/3] w-full rounded-panel border border-line object-cover"
        />
      </div>
    </Section>
  );
}

import { resolveStyle } from '@/blocks/styles';

import { Section, SectionHeading } from './Section';
import { SiteImage } from './SiteImage';
import type { BlockOf } from './types';

/** Split, centred, or copy beside a framed image (docs/BLOCK-STYLES.md). */
export function TextBlocks({ block }: { block: BlockOf<'textBlocks'> }) {
  const paragraphs = block.paragraphs ?? [];
  const style = resolveStyle('textBlocks', block.style);
  const withImage = style?.image === 'side' && Boolean(block.image);
  const centered = style?.value === 'centered';

  const body = (
    <div className="space-y-4">
      {paragraphs.map((item, index) => (
        <p
          key={item.id ?? `paragraph-${index}`}
          className={`content-text leading-relaxed ${
            centered
              ? 'text-ink-muted'
              : index === 0
                ? 'text-lg text-ink'
                : 'text-base text-ink-muted'
          }`}
        >
          {item.paragraph}
        </p>
      ))}
    </div>
  );

  if (withImage) {
    return (
      <Section tone="alt">
        <div className="grid items-start gap-10 md:grid-cols-[0.9fr_1.1fr]">
          <SectionHeading>{block.headline}</SectionHeading>
          <div>
            {body}
            <SiteImage
              image={block.image}
              sizes="(max-width: 767px) 100vw, 55vw"
              className="mt-8 aspect-[16/10] w-full rounded-panel border border-line object-cover"
            />
          </div>
        </div>
      </Section>
    );
  }

  if (centered) {
    return (
      <Section>
        <div className="mx-auto max-w-2xl text-center">
          <SectionHeading className="justify-center">{block.headline}</SectionHeading>
          <div className="mt-4">{body}</div>
        </div>
      </Section>
    );
  }

  const split = paragraphs.length > 0 && paragraphs.length <= 3;

  return (
    <Section>
      <div className={split ? 'grid gap-6 md:grid-cols-[0.85fr_1.15fr] md:gap-12' : 'max-w-3xl'}>
        <SectionHeading>{block.headline}</SectionHeading>
        {body}
      </div>
    </Section>
  );
}

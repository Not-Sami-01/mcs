import { resolveStyle } from '@/blocks/styles';

import { Section, SectionHeading } from './Section';
import { SiteImage } from './SiteImage';
import type { BlockOf } from './types';

/** Numbered steps across the page, or steps beside a framed image. */
export function HowItWorks({ block }: { block: BlockOf<'howItWorks'> }) {
  const steps = block.steps ?? [];
  const style = resolveStyle('howItWorks', block.style);
  const withImage = style?.image === 'side' && Boolean(block.image);

  const list = (
    <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
      {steps.map((step, index) => (
        <li key={step.id ?? `step-${index}`} className="border-t border-line pt-4">
          <span className="tabular text-sm text-brand-primary">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className="content-text mt-3 text-base text-ink">{step.cardTitle}</h3>
          <p className="content-text mt-2 text-sm leading-relaxed text-ink-muted">
            {step.cardBody}
          </p>
        </li>
      ))}
    </ol>
  );

  if (!withImage) {
    return (
      <Section tone="alt">
        <SectionHeading>{block.headline}</SectionHeading>
        {list}
      </Section>
    );
  }

  return (
    <Section>
      <SectionHeading>{block.headline}</SectionHeading>
      <div className="mt-10 grid gap-10 md:grid-cols-[1.05fr_0.95fr] md:items-start">
        <ol className="space-y-5">
          {steps.map((step, index) => (
            <li key={step.id ?? `step-${index}`} className="flex gap-4">
              <span className="tabular mt-0.5 text-sm text-brand-primary">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="content-text text-base text-ink">{step.cardTitle}</h3>
                <p className="content-text mt-1 text-sm leading-relaxed text-ink-muted">
                  {step.cardBody}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <SiteImage
          image={block.image}
          sizes="(max-width: 767px) 100vw, 45vw"
          className="aspect-[4/3] w-full rounded-panel border border-line object-cover"
        />
      </div>
    </Section>
  );
}

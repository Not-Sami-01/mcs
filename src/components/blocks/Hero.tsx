import { Check } from 'lucide-react';

import type { SiteChrome } from '@/cms/site-chrome';

import { BlockAction, resolveAction } from './BlockAction';
import { HeroCarousel, type CarouselSlide } from './HeroCarousel';
import { SiteImage } from './SiteImage';
import type { BlockOf } from './types';

/** The facts every visit starts with; the same three on every hero. */
const VISIT_ITEMS = [
  'Inspection before treatment',
  'Written quote before work starts',
  'Follow-up included',
];

export type HeroVariant = 'split' | 'centered' | 'banner' | 'carousel';

export function Hero({
  block,
  chrome,
  variant,
}: {
  block: BlockOf<'hero'>;
  chrome: SiteChrome;
  /** Draft preview override; published pages use the saved variant. */
  variant?: HeroVariant;
}) {
  const requested: HeroVariant = variant ?? (block.variant as HeroVariant | null) ?? 'split';
  const image = block.image && typeof block.image === 'object' ? block.image : null;

  // Slides without a saved photo would render an empty carousel; fall back to
  // the banner, which uses the hero's own image.
  const slides: CarouselSlide[] = (block.slides ?? []).flatMap((slide, index) =>
    slide.image && typeof slide.image === 'object' && slide.image.url
      ? [
          {
            id: slide.id ?? `slide-${index}`,
            image: slide.image,
            eyebrow: slide.eyebrow,
            headline: slide.headline,
            subheadline: slide.subheadline,
          },
        ]
      : [],
  );
  const layout: HeroVariant = requested === 'carousel' && slides.length < 2 ? 'banner' : requested;

  const actions = (
    <div className={`mt-8 flex flex-wrap gap-3 ${layout === 'centered' ? 'justify-center' : ''}`}>
      <BlockAction action={resolveAction(block.primaryAction, chrome)} variant="primary" />
      {(block.secondaryActions ?? []).slice(0, 1).map((action, index) => (
        <BlockAction
          key={action.id ?? `secondary-${index}`}
          action={resolveAction(action, chrome)}
          variant="outline"
        />
      ))}
    </div>
  );

  const copy = (
    <>
      {block.eyebrow ? (
        <p
          className={`flex items-center gap-2 text-sm font-medium ${
            layout === 'banner' ? 'text-brand-accent' : 'text-ink-muted'
          } ${layout === 'centered' ? 'justify-center' : ''}`}
        >
          <span aria-hidden="true" className="h-2 w-2 bg-brand-accent" />
          {block.eyebrow}
        </p>
      ) : null}

      <h1
        className={`content-text mt-6 text-[2.4rem] leading-[1.05] sm:text-5xl lg:text-[3.5rem] ${
          layout === 'banner' ? 'text-brand-primary-contrast' : 'text-ink'
        }`}
      >
        {block.headline}
      </h1>

      {block.subheadline ? (
        <p
          className={`content-text mt-5 max-w-xl text-base leading-relaxed md:text-lg ${
            layout === 'banner' ? 'text-brand-primary-contrast/85' : 'text-ink-muted'
          } ${layout === 'centered' ? 'mx-auto' : ''}`}
        >
          {block.subheadline}
        </p>
      ) : null}
    </>
  );

  if (layout === 'carousel') {
    return (
      <HeroCarousel
        slides={slides}
        actions={
          <div className="flex flex-wrap gap-3">
            <BlockAction action={resolveAction(block.primaryAction, chrome)} variant="on-brand" />
            {(block.secondaryActions ?? []).slice(0, 1).map((action, index) => (
              <BlockAction
                key={action.id ?? `secondary-${index}`}
                action={resolveAction(action, chrome)}
                variant="on-brand-outline"
              />
            ))}
          </div>
        }
      />
    );
  }

  if (layout === 'banner') {
    return (
      <section className="relative isolate overflow-hidden border-b border-line bg-brand-deep">
        {image ? (
          <SiteImage
            image={image}
            priority
            sizes="100vw"
            className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60"
          />
        ) : null}
        <div className="absolute inset-0 -z-10 bg-brand-deep/70" aria-hidden="true" />
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-20 md:px-8 md:py-28">
          <div className="max-w-3xl">{copy}</div>
          <div className="flex flex-wrap items-center gap-3">
            <BlockAction action={resolveAction(block.primaryAction, chrome)} variant="on-brand" />
            {(block.secondaryActions ?? []).slice(0, 1).map((action, index) => (
              <BlockAction
                key={action.id ?? `secondary-${index}`}
                action={resolveAction(action, chrome)}
                variant="on-brand-outline"
              />
            ))}
          </div>
          <ul
            role="list"
            className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-brand-primary-contrast/80"
          >
            {VISIT_ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check aria-hidden="true" className="h-4 w-4 text-brand-accent" strokeWidth={1.5} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  if (layout === 'centered') {
    return (
      <section className="overflow-hidden border-b border-line bg-surface">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 text-center md:px-8 md:py-20">
          <div className="mx-auto max-w-3xl">{copy}</div>
          <div className="mx-auto max-w-3xl">{actions}</div>
          <ul
            role="list"
            className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-ink-muted"
          >
            {VISIT_ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check
                  aria-hidden="true"
                  className="h-4 w-4 text-brand-primary"
                  strokeWidth={1.5}
                />
                {item}
              </li>
            ))}
          </ul>

          {image ? (
            <SiteImage
              image={image}
              priority
              sizes="(max-width: 767px) 100vw, 1152px"
              className="mt-12 aspect-[21/9] w-full rounded-panel border border-line object-cover"
            />
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden border-b border-line bg-surface">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-16 md:px-8 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div>
          {copy}
          {actions}

          <ul role="list" className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
            {VISIT_ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check
                  aria-hidden="true"
                  className="h-4 w-4 text-brand-primary"
                  strokeWidth={1.5}
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {image ? (
          <SiteImage
            image={image}
            priority
            sizes="(max-width: 1023px) 100vw, 50vw"
            className="aspect-[4/3] w-full rounded-panel border border-line object-cover"
          />
        ) : (
          <div className="rounded-panel border border-line bg-surface p-6 md:p-8">
            <p className="text-sm font-medium text-ink">What an inspection covers</p>
            <ul role="list" className="mt-5 space-y-3">
              {VISIT_ITEMS.map((item, index) => (
                <li key={item} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="tabular mt-0.5 grid h-5 w-5 shrink-0 place-items-center bg-surface-alt text-[11px] text-ink-muted"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm leading-relaxed text-ink">{item}</span>
                </li>
              ))}
            </ul>
            {chrome.hours ? (
              <p className="mt-6 border-t border-line pt-4 text-sm text-ink-muted">
                {chrome.hours}
              </p>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}

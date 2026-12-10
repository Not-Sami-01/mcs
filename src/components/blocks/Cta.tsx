import { resolveStyle } from '@/blocks/styles';
import type { SiteChrome } from '@/cms/site-chrome';

import { BlockAction, resolveAction } from './BlockAction';
import { Section } from './Section';
import { SiteImage } from './SiteImage';
import type { BlockOf } from './types';

/**
 * Three styles (docs/BLOCK-STYLES.md): the deep brand band, the band beside a
 * framed image, or a quiet bordered panel on the page background.
 */
export function Cta({ block, chrome }: { block: BlockOf<'cta'>; chrome: SiteChrome }) {
  const style = resolveStyle('cta', block.style);
  const withImage = style?.image === 'side' && Boolean(block.image);
  const light = style?.value === 'light';

  const buttons = (
    <div className="mt-8 flex flex-wrap gap-3">
      {(block.buttons ?? []).map((action, index) => (
        <BlockAction
          key={action.id ?? `cta-${index}`}
          action={resolveAction(action, chrome)}
          variant={
            light
              ? index === 0
                ? 'primary'
                : 'outline'
              : index === 0
                ? 'on-brand'
                : 'on-brand-outline'
          }
        />
      ))}
    </div>
  );

  const panel = light ? (
    <div className="rounded-panel border border-line bg-surface px-6 py-12 md:px-12 md:py-16">
      <div className="max-w-2xl">
        <span aria-hidden="true" className="mb-5 block h-2 w-2 bg-brand-accent" />
        <h2 className="content-text text-3xl leading-[1.15] text-ink md:text-4xl">
          {block.headline}
        </h2>
        <p className="content-text mt-4 text-base leading-relaxed text-ink-muted">
          {block.cardBody}
        </p>
        {buttons}
      </div>
    </div>
  ) : (
    <div className="rounded-panel bg-brand-deep px-6 py-12 text-brand-primary-contrast md:px-12 md:py-16">
      <div className="max-w-2xl">
        <span aria-hidden="true" className="mb-5 block h-2 w-2 bg-brand-accent" />
        <h2 className="content-text text-3xl leading-[1.15] md:text-4xl">{block.headline}</h2>
        <p className="content-text mt-4 text-base leading-relaxed text-brand-primary-contrast/80">
          {block.cardBody}
        </p>
        {buttons}
      </div>
    </div>
  );

  if (!withImage) {
    return <Section tone={light ? 'alt' : 'surface'}>{panel}</Section>;
  }

  return (
    <Section>
      <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        {panel}
        <SiteImage
          image={block.image}
          sizes="(max-width: 1023px) 100vw, 35vw"
          className="aspect-[4/3] w-full rounded-panel border border-line object-cover"
        />
      </div>
    </Section>
  );
}

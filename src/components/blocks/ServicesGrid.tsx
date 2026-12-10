import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

import { resolveStyle } from '@/blocks/styles';
import { messages } from '@/messages';
import type { Service } from '@/payload-types';

import { ServiceCard } from '../services/ServiceCard';
import { Section, SectionHeading } from './Section';
import { SiteImage } from './SiteImage';
import type { BlockOf } from './types';

function selectedId(entry: NonNullable<BlockOf<'servicesGrid'>['services']>[number]): string {
  return String(typeof entry === 'object' && entry !== null ? entry.id : entry);
}

/**
 * Published services as cards (docs/CONTENT.md §6). `auto` shows every
 * published service in the collection's order; `manual` keeps the editor's
 * selection order and drops ids that are no longer published. No cards means
 * no section, so an empty services collection never ships an empty heading.
 */
export function ServicesGrid({
  block,
  services,
}: {
  block: BlockOf<'servicesGrid'>;
  services: Service[];
}) {
  const cards =
    block.mode === 'manual'
      ? (block.services ?? []).flatMap((entry) => {
          const id = selectedId(entry);
          const service = services.find((candidate) => String(candidate.id) === id);
          return service ? [service] : [];
        })
      : services;

  if (cards.length === 0) return null;

  const style = resolveStyle('servicesGrid', block.style);
  const rows = style?.value === 'rows';

  if (rows) {
    return (
      <Section tone="alt">
        <SectionHeading>{block.headline}</SectionHeading>
        <ul
          role="list"
          aria-label={messages.blocks.servicesGridLabel}
          className="mt-8 divide-y divide-line border-y border-line"
        >
          {cards.map((service) => {
            const image =
              typeof service.heroImage === 'object' && service.heroImage ? service.heroImage : null;
            return (
              <li key={service.id}>
                <Link
                  href={`/services/${service.slug}`}
                  className="group flex items-center gap-5 py-5 text-ink"
                >
                  <span className="hidden h-20 w-28 shrink-0 overflow-hidden rounded-card border border-line bg-surface sm:block">
                    {image ? (
                      <SiteImage
                        image={image}
                        sizes="112px"
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </span>
                  <span className="flex-1">
                    <span className="content-text block text-lg leading-snug">{service.title}</span>
                    <span className="content-text mt-1 block text-sm leading-relaxed text-ink-muted">
                      {service.shortDescription}
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-brand-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.5}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>
    );
  }

  return (
    <Section>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <SectionHeading className="md:max-w-md">{block.headline}</SectionHeading>
        <div className="max-w-md md:pb-1">
          {block.intro ? (
            <p className="content-text text-sm leading-relaxed text-ink-muted md:text-base">
              {block.intro}
            </p>
          ) : null}
          <Link
            href="/services"
            className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-brand-primary hover:underline"
          >
            {messages.footer.allServices}
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
      <ul
        role="list"
        aria-label={messages.blocks.servicesGridLabel}
        className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {cards.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </ul>
    </Section>
  );
}

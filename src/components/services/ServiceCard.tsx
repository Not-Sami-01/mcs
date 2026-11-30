import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

import { messages } from '@/messages';
import type { Service } from '@/payload-types';

import { PlaceholderImage } from '../blocks/PlaceholderImage';
import { SiteImage } from '../blocks/SiteImage';

/**
 * One service card, shared by the services grid block and the `/services`
 * index. Text is plain CMS text (never rich HTML) and the whole card is one
 * link target with a visible label. A hero image, when staff saved one, leads
 * the card; without it the card stays text-only rather than showing a gap.
 */
export function ServiceCard({ service }: { service: Service }) {
  const image =
    typeof service.heroImage === 'object' && service.heroImage ? service.heroImage : null;

  return (
    <li className="h-full">
      <Link
        href={`/services/${service.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface text-ink transition-colors hover:border-brand-primary"
      >
        <div className="aspect-[16/10] overflow-hidden border-b border-line bg-surface-alt">
          {image ? (
            <SiteImage
              image={image}
              sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 300px"
              className="h-full w-full object-cover"
            />
          ) : (
            <PlaceholderImage
              label={service.title}
              width={640}
              height={400}
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <div className="flex flex-1 flex-col p-6">
          <h3 className="content-text text-xl leading-snug text-ink">{service.title}</h3>
          <p className="content-text mt-3 text-sm leading-relaxed text-ink-muted">
            {service.shortDescription}
          </p>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-brand-primary">
            {messages.blocks.learnMore}
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={1.5}
            />
          </span>
        </div>
      </Link>
    </li>
  );
}

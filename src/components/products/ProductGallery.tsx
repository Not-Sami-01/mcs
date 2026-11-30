'use client';

import { useState } from 'react';

import { messages } from '@/messages';
import type { Media } from '@/payload-types';

import { SiteImage } from '../blocks/SiteImage';

/**
 * Product image carousel: one large frame and a thumbnail rail. Plain buttons
 * keep it keyboard operable and screen-reader friendly (each thumbnail states
 * its position), and no JavaScript runs until the page hydrates this island.
 */
export function ProductGallery({ images }: { images: Media[] }) {
  const [active, setActive] = useState(0);
  const current = images[Math.min(active, images.length - 1)];

  if (!current) return null;

  return (
    <div>
      <div className="overflow-hidden rounded-panel border border-line bg-surface-alt">
        <SiteImage
          image={current}
          priority
          sizes="(max-width: 767px) 100vw, 50vw"
          className="aspect-square w-full object-cover"
        />
      </div>

      {images.length > 1 ? (
        <ul
          role="list"
          aria-label={messages.productsPage.photos}
          className="mt-3 flex gap-2 overflow-x-auto pb-1"
        >
          {images.map((image, index) => (
            <li key={image.id ?? index} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-pressed={index === active}
                aria-label={messages.productsPage.showPhoto
                  .replace('{current}', String(index + 1))
                  .replace('{total}', String(images.length))}
                className={`block overflow-hidden rounded-input border-2 transition-colors ${
                  index === active ? 'border-brand-primary' : 'border-line hover:border-ink-muted'
                }`}
              >
                <SiteImage image={image} sizes="80px" className="h-16 w-16 object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

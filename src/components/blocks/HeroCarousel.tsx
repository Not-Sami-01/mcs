'use client';

import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';

import type { Media } from '@/payload-types';

import { SiteImage } from './SiteImage';

export type CarouselSlide = {
  id?: string | null;
  image: Media;
  eyebrow?: string | null;
  headline: string;
  subheadline?: string | null;
};

const INTERVAL_MS = 7000;

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void): () => void {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function reducedMotionSnapshot(): boolean {
  return window.matchMedia(REDUCED_MOTION).matches;
}

/**
 * Hero carousel (docs/BLOCK-STYLES.md). Auto-advances every seven seconds,
 * stops for good once a visitor presses pause, never auto-advances when the
 * visitor prefers reduced motion, and can be driven with the arrow keys. Only
 * the first slide loads eagerly so the LCP image is not delayed by the rest.
 */
export function HeroCarousel({ slides, actions }: { slides: CarouselSlide[]; actions: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  // Server renders the moving carousel; the browser corrects it before paint.
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    reducedMotionSnapshot,
    () => false,
  );

  useEffect(() => {
    if (!playing || reducedMotion || slides.length < 2) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % slides.length),
      INTERVAL_MS,
    );
    return () => window.clearInterval(timer);
  }, [playing, reducedMotion, slides.length]);

  function go(delta: number) {
    setIndex((current) => (current + delta + slides.length) % slides.length);
  }

  return (
    <section
      aria-label="Featured"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          go(-1);
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          go(1);
        }
      }}
      className="relative isolate overflow-hidden border-b border-line bg-brand-deep text-brand-primary-contrast focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <div className="grid min-h-[32rem] md:min-h-[36rem]">
        {slides.map((slide, slideIndex) => {
          const active = slideIndex === index;
          return (
            <div
              key={slide.id ?? `slide-${slideIndex}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slideIndex + 1} of ${slides.length}`}
              aria-hidden={!active}
              className={`col-start-1 row-start-1 transition-opacity duration-700 ${
                active ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            >
              <SiteImage
                image={slide.image}
                priority={slideIndex === 0}
                sizes="100vw"
                className="absolute inset-0 -z-10 h-full w-full object-cover opacity-55"
              />
              <div className="absolute inset-0 -z-10 bg-brand-deep/70" aria-hidden="true" />

              <div className="mx-auto flex w-full max-w-6xl flex-col justify-end px-5 pt-24 pb-28 md:px-8 md:pt-32 md:pb-36">
                <div className="max-w-3xl">
                  {slide.eyebrow ? (
                    <p className="flex items-center gap-2 text-sm font-medium text-brand-accent">
                      <span aria-hidden="true" className="h-2 w-2 bg-brand-accent" />
                      {slide.eyebrow}
                    </p>
                  ) : null}
                  <h1 className="content-text mt-6 text-[2.4rem] leading-[1.05] text-brand-primary-contrast sm:text-5xl lg:text-[3.5rem]">
                    {slide.headline}
                  </h1>
                  {slide.subheadline ? (
                    <p className="content-text mt-5 max-w-xl text-base leading-relaxed text-brand-primary-contrast/85 md:text-lg">
                      {slide.subheadline}
                    </p>
                  ) : null}
                  {slideIndex === 0 ? <div className="mt-8">{actions}</div> : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 px-5 pb-6 md:px-8">
          <div className="flex items-center gap-1.5">
            {slides.map((slide, slideIndex) => (
              <button
                key={slide.id ?? `dot-${slideIndex}`}
                type="button"
                onClick={() => setIndex(slideIndex)}
                aria-label={`Show slide ${slideIndex + 1}`}
                aria-current={slideIndex === index ? 'true' : undefined}
                className={`h-2.5 w-2.5 rounded-full border border-brand-primary-contrast/70 transition-colors ${
                  slideIndex === index
                    ? 'bg-brand-accent'
                    : 'bg-transparent hover:bg-brand-primary-contrast/40'
                }`}
              />
            ))}
          </div>

          <div className="ms-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous slide"
              className="grid h-10 w-10 place-items-center rounded-input border border-brand-primary-contrast/30 text-brand-primary-contrast hover:border-brand-accent"
            >
              <ChevronLeft aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((current) => !current)}
              aria-label={playing && !reducedMotion ? 'Pause slides' : 'Play slides'}
              aria-pressed={playing && !reducedMotion}
              className="grid h-10 w-10 place-items-center rounded-input border border-brand-primary-contrast/30 text-brand-primary-contrast hover:border-brand-accent"
            >
              {playing && !reducedMotion ? (
                <Pause aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
              ) : (
                <Play aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
              )}
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next slide"
              className="grid h-10 w-10 place-items-center rounded-input border border-brand-primary-contrast/30 text-brand-primary-contrast hover:border-brand-accent"
            >
              <ChevronRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

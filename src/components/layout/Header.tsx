import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

import type { NavLink } from '@/cms/site-chrome';
import { messages } from '@/messages';
import type { Media } from '@/payload-types';

import { SiteImage } from '../blocks/SiteImage';

import { PhoneIcon } from './icons';
import { MobileMenu } from './MobileMenu';
import { NavAnchor } from './NavAnchor';

// These strings deliberately carry no `display` utility: the links below combine
// them with `hidden md:inline-flex`-style pairs, and a second base display class
// would beat `hidden` and show desktop-only actions on a phone.
const primaryAction =
  'min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-input bg-brand-primary px-4 text-sm font-medium text-brand-primary-contrast transition-colors hover:bg-brand-deep sm:px-5';

const outlineAction =
  'min-h-11 items-center justify-center whitespace-nowrap rounded-input px-3 text-sm font-medium text-ink transition-colors hover:bg-surface-alt';

/**
 * Site header. Mobile and tablet use a flex row (logo, one Call action, Menu);
 * from `xl` the row becomes a three-column grid so the primary nav is centred
 * in the header regardless of how wide the logo or the action buttons are.
 * Link padding tightens at `xl` so eight links still fit at 1280 px.
 */
export function Header({
  items,
  phone,
  logo,
  companyName,
}: {
  items: NavLink[];
  phone: { href: string; display: string } | null;
  logo: Media | null;
  companyName: string;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[96rem] items-center gap-3 px-4 py-3 sm:px-5 md:px-8 xl:grid xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:gap-4">
        <Link href="/" className="flex min-w-0 shrink items-center gap-3">
          {logo ? (
            <SiteImage
              image={logo}
              sizes="(max-width: 639px) 120px, 180px"
              priority
              className="h-10 w-auto max-w-[9rem] object-contain"
            />
          ) : (
            <>
              <span
                aria-hidden="true"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-input bg-brand-deep text-brand-accent"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor">
                  <path
                    d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1v-8.5Z"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block text-base font-medium text-ink">MCS</span>
                <span className="hidden max-w-[11rem] truncate text-xs text-ink-muted sm:block">
                  {companyName}
                </span>
              </span>
            </>
          )}
          <span className="sr-only"> — {companyName} home</span>
        </Link>

        <nav
          aria-label={messages.a11y.primaryNav}
          className="hidden min-w-0 justify-center xl:flex xl:justify-self-center"
        >
          <ul className="flex items-center justify-center gap-0.5">
            {items.map((item) => (
              <li key={`${item.href}-${item.label}`}>
                <NavAnchor
                  href={item.href}
                  className="inline-flex min-h-9 items-center rounded-input px-2.5 text-[0.8125rem] font-medium whitespace-nowrap text-ink-muted transition-colors hover:bg-surface-alt hover:text-ink"
                >
                  {item.label}
                </NavAnchor>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ms-auto flex shrink-0 items-center gap-2 xl:ms-0 xl:justify-end xl:justify-self-end">
          {phone ? (
            <a
              href={phone.href}
              data-track-location="header"
              className="hidden min-h-11 items-center gap-2 rounded-full px-2 text-sm font-medium whitespace-nowrap text-ink transition hover:bg-surface-alt 2xl:inline-flex"
            >
              <PhoneIcon />
              {phone.display}
            </a>
          ) : null}
          <Link href="/get-a-quote" className={`hidden 2xl:inline-flex ${outlineAction}`}>
            {messages.cta.getQuote}
          </Link>
          <Link href="/free-inspection" className={`hidden md:inline-flex ${primaryAction}`}>
            {messages.cta.freeInspection}
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
          </Link>

          {phone ? (
            <a
              href={phone.href}
              aria-label={messages.a11y.call}
              data-track-location="header"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-input border border-line text-ink 2xl:hidden"
            >
              <PhoneIcon />
            </a>
          ) : null}

          <MobileMenu items={items} phone={phone} />
        </div>
      </div>
    </header>
  );
}

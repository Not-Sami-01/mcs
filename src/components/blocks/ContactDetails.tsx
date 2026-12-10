import type { ReactNode } from 'react';

import { resolveStyle } from '@/blocks/styles';
import type { SiteChrome } from '@/cms/site-chrome';
import { messages } from '@/messages';

import { Section, SectionHeading } from './Section';
import type { BlockOf } from './types';

/** Every value comes from `site-settings`; nothing is hard-coded or invented. */
export function ContactDetails({
  block,
  chrome,
}: {
  block: BlockOf<'contactDetails'>;
  chrome: SiteChrome;
}) {
  const hasFacts = Boolean(chrome.phone || chrome.email || chrome.address || chrome.hours);

  const rows = [
    chrome.phone && {
      label: messages.blocks.contactPhone,
      value: (
        <a
          href={chrome.phone.href}
          data-track-location="contact_block"
          className="text-brand-primary hover:underline"
        >
          {chrome.phone.display}
        </a>
      ),
    },
    chrome.email && {
      label: messages.blocks.contactEmail,
      value: (
        <a href={chrome.email.href} className="break-all text-brand-primary hover:underline">
          {chrome.email.display}
        </a>
      ),
    },
    chrome.address && { label: messages.blocks.contactAddress, value: chrome.address },
    chrome.hours && { label: messages.blocks.contactHours, value: chrome.hours },
  ].filter(Boolean) as { label: string; value: ReactNode }[];

  const style = resolveStyle('contactDetails', block.style);
  const band = style?.tone === 'brand';

  return (
    <Section tone={band ? 'brand' : 'alt'}>
      <div className="grid gap-8 md:grid-cols-[0.7fr_1.3fr]">
        <SectionHeading tone={band ? 'on-brand' : 'default'}>{block.headline}</SectionHeading>

        {hasFacts ? (
          <dl className="grid gap-4 sm:grid-cols-2">
            {rows.map((row) => (
              <div
                key={row.label}
                className={`rounded-card border p-5 ${
                  band
                    ? 'border-brand-primary-contrast/20 bg-brand-primary-contrast/5'
                    : 'border-line bg-surface'
                }`}
              >
                <dt
                  className={`text-[11px] font-medium ${
                    band ? 'text-brand-primary-contrast/70' : 'text-ink-muted'
                  }`}
                >
                  {row.label}
                </dt>
                <dd
                  className={`content-text mt-2 text-sm font-medium ${
                    band
                      ? 'text-brand-primary-contrast [&_a]:text-brand-primary-contrast [&_a]:underline'
                      : 'text-ink'
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className={`text-sm ${band ? 'text-brand-primary-contrast/80' : 'text-ink-muted'}`}>
            {messages.blocks.contactEmpty}
          </p>
        )}
      </div>
    </Section>
  );
}

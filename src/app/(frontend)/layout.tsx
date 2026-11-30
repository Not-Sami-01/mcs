import type { Metadata } from 'next';

import { Analytics } from '@/components/analytics/Analytics';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { MobileStickyBar } from '@/components/layout/MobileStickyBar';
import { SkipLink } from '@/components/layout/SkipLink';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { getRobotsDirectives, getSiteVerification } from '@/config/site-env';
import { getCachedSiteChrome } from '@/cms/cache';
import { organizationJsonLd } from '@/cms/seo';
import { JsonLd } from '@/components/seo/JsonLd';

import './globals.css';

/** Site-wide metadata defaults; every public route supplies its own canonical and Open Graph tags. */
export async function generateMetadata(): Promise<Metadata> {
  const chrome = await getCachedSiteChrome();
  const verification = getSiteVerification();

  return {
    metadataBase: new URL(chrome.siteUrl),
    title: {
      default: chrome.companyName,
      template: `%s`,
    },
    applicationName: chrome.companyName,
    description: 'Pest control services in Lahore, Pakistan.',
    robots: getRobotsDirectives(),
    ...(chrome.faviconUrl ? { icons: { icon: chrome.faviconUrl, apple: chrome.faviconUrl } } : {}),
    ...(verification ? { verification } : {}),
    openGraph: {
      type: 'website',
      siteName: chrome.companyName,
      locale: 'en_PK',
      url: chrome.siteUrl,
    },
    twitter: { card: 'summary' },
  };
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const chrome = await getCachedSiteChrome();

  return (
    <html lang="en" dir="ltr">
      <body
        className="bg-surface font-sans text-ink antialiased"
        style={chrome.theme as React.CSSProperties}
      >
        <JsonLd data={organizationJsonLd(chrome)} />
        <SkipLink />
        <Header
          items={chrome.navItems}
          phone={chrome.phone}
          logo={chrome.logo}
          companyName={chrome.companyName}
        />

        <main id="main-content" tabIndex={-1}>
          {children}
        </main>

        <Footer chrome={chrome} />

        {/* Keeps the last footer links clear of the fixed mobile bar. */}
        <div aria-hidden="true" className="h-16 lg:hidden" />

        <MobileStickyBar
          phone={chrome.phone}
          whatsapp={chrome.whatsapp}
          whatsappNumber={chrome.whatsappNumber}
          companyName={chrome.companyName}
        />
        <WhatsAppButton
          whatsapp={chrome.whatsapp}
          whatsappNumber={chrome.whatsappNumber}
          companyName={chrome.companyName}
        />
        <ChatWidget
          whatsappHref={chrome.whatsapp?.href ?? null}
          chatHours={chrome.chatHours}
          timezone={chrome.timezone}
        />
        <Analytics ga4Id={process.env.NEXT_PUBLIC_GA4_ID?.trim() || null} />
      </body>
    </html>
  );
}

import { withPayload } from '@payloadcms/next/withPayload';

/** @type {import('next').NextConfig} */
const isProduction = process.env.SITE_ENV === 'production';

// Full CSP (CP-8.3). Report-Only until violations are collected on a real
// origin: enforcement cannot be tested here for Turnstile, GA4, Sentry or the
// chat widget because those keys are empty locally. 'unsafe-inline' is required
// for script and style until a nonce is threaded through the App Router.
const cspDirectives = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.googletagmanager.com https://embed.tawk.to https://client.crisp.chat",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co https://www.google-analytics.com https://www.googletagmanager.com https://placehold.co",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co https://www.google-analytics.com https://*.sentry.io https://challenges.cloudflare.com https://*.tawk.to wss://*.tawk.to https://client.crisp.chat wss://client.crisp.chat",
  'frame-src https://challenges.cloudflare.com https://*.tawk.to https://client.crisp.chat https://www.youtube-nocookie.com https://player.vimeo.com',
  ...(isProduction ? ['upgrade-insecure-requests'] : []),
].join('; ');

const nextConfig = {
  async headers() {
    const securityHeaders = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=()',
      },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Content-Security-Policy-Report-Only', value: cspDirectives },
      ...(!isProduction ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : []),
      ...(isProduction ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }] : []),
    ];

    return [
      { source: '/:path*', headers: securityHeaders },
      {
        // The admin panel is never indexed, in any environment.
        source: '/admin/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        // Layout previews show unpublished drafts: never cached or indexed.
        source: '/preview/:path*',
        headers: [
          { key: 'Cache-Control', value: 'private, no-store' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        // Edit mode is a private draft preview: never cached, never indexed.
        source: '/edit/:path*',
        headers: [
          { key: 'Cache-Control', value: 'private, no-store' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
};

export default withPayload(nextConfig);

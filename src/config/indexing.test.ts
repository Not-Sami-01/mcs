import { afterEach, describe, expect, it, vi } from 'vitest';

import { getRobotsDirectives, getRobotsFile } from './site-env';

type Config = {
  headers: () => Promise<{ source: string; headers: { key: string; value: string }[] }[]>;
};

async function configHeaders(environment: string) {
  vi.resetModules();
  vi.stubEnv('SITE_ENV', environment);
  const config = (await import('../../next.config.mjs')).default as Config;
  return config.headers();
}

function robotsHeader(
  rules: { source: string; headers: { key: string; value: string }[] }[],
  source = '/:path*',
) {
  return rules
    .find((rule) => rule.source === source)
    ?.headers.find((header) => header.key.toLowerCase() === 'x-robots-tag')?.value;
}

describe('indexing gate (docs/SEO.md §2)', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('staging is noindex in metadata, robots.txt and the response header', async () => {
    const rules = await configHeaders('staging');

    expect(getRobotsDirectives('staging')).toEqual({ index: false, follow: false });
    expect(getRobotsFile('staging').rules).toEqual({ userAgent: '*', disallow: '/' });
    expect(robotsHeader(rules)).toBe('noindex, nofollow');
  });

  it('production is crawlable and advertises the sitemap', async () => {
    const rules = await configHeaders('production');

    expect(getRobotsDirectives('production')).toEqual({ index: true, follow: true });
    expect(getRobotsFile('production').rules).toEqual({
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api', '/edit'],
    });
    expect(getRobotsFile('production').sitemap).toContain('/sitemap.xml');
    expect(robotsHeader(rules)).toBeUndefined();
  });

  it('keeps the admin and edit preview noindex in every environment', async () => {
    for (const environment of ['staging', 'production']) {
      const rules = await configHeaders(environment);
      expect(robotsHeader(rules, '/admin/:path*')).toBe('noindex, nofollow');
      expect(robotsHeader(rules, '/edit/:path*')).toBe('noindex, nofollow');
    }
  });
});

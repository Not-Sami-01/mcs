import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  getRobotsDirectives,
  getRobotsFile,
  getSiteEnvironment,
  getSiteVerification,
} from './site-env';

describe('site environment indexing gate', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('defaults to development when SITE_ENV is missing or invalid', () => {
    vi.stubEnv('SITE_ENV', '');
    expect(getSiteEnvironment()).toBe('development');
    expect(getRobotsDirectives()).toEqual({ index: false, follow: false });

    expect(getSiteEnvironment('unexpected')).toBe('development');
  });

  it('blocks indexing and crawling outside production', () => {
    expect(getRobotsDirectives('staging')).toEqual({ index: false, follow: false });
    expect(getRobotsFile('development').rules).toEqual({
      userAgent: '*',
      disallow: '/',
    });
  });

  it('allows indexing only in production and keeps private routes out of robots', () => {
    expect(getRobotsDirectives('production')).toEqual({ index: true, follow: true });
    expect(getRobotsFile('production').rules).toEqual({
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api', '/edit'],
    });
  });

  it('advertises the sitemap only in production', () => {
    expect(getRobotsFile('production', 'https://mcs.test/').sitemap).toBe(
      'https://mcs.test/sitemap.xml',
    );
    expect(getRobotsFile('staging', 'https://mcs.test').sitemap).toBeUndefined();
  });

  it('emits the Search Console verification tag only when a token is set', () => {
    expect(getSiteVerification('abc123')).toEqual({ google: 'abc123' });
    expect(getSiteVerification('  abc123  ')).toEqual({ google: 'abc123' });
    expect(getSiteVerification('')).toBeUndefined();
    expect(getSiteVerification(undefined)).toBeUndefined();
  });
});

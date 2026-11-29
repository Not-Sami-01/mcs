import { describe, expect, it } from 'vitest';

import {
  followsChainOrLoop,
  normalizeRedirectPath,
  normalizeRedirectTarget,
  resolveRedirect,
} from './redirects';

describe('normalizeRedirectPath', () => {
  it('keeps the root and strips a trailing slash', () => {
    expect(normalizeRedirectPath('/')).toBe('/');
    expect(normalizeRedirectPath('/old-page/')).toBe('/old-page');
    expect(normalizeRedirectPath('old-page')).toBeNull();
    expect(normalizeRedirectPath('/old?x=1')).toBeNull();
    expect(normalizeRedirectPath('/old#top')).toBeNull();
  });
});

describe('normalizeRedirectTarget', () => {
  it('accepts site paths and absolute URLs', () => {
    expect(normalizeRedirectTarget('/services/termite/')).toBe('/services/termite');
    expect(normalizeRedirectTarget('https://example.com/page')).toBe('https://example.com/page');
    expect(normalizeRedirectTarget('javascript:alert(1)')).toBeNull();
  });
});

describe('resolveRedirect', () => {
  const entries = [
    { from: '/old-page/', to: '/services', type: 301 as const },
    { from: '/temporary', to: 'https://example.com', type: 302 as const },
  ];

  it('matches after normalising the request path', () => {
    expect(resolveRedirect(entries, '/old-page')).toEqual({
      from: '/old-page',
      to: '/services',
      type: 301,
    });
  });

  it('keeps a 302 target and an absolute destination', () => {
    expect(resolveRedirect(entries, '/temporary')?.type).toBe(302);
    expect(resolveRedirect(entries, '/temporary')?.to).toBe('https://example.com');
  });

  it('returns null for a missing or self redirect', () => {
    expect(resolveRedirect(entries, '/nothing')).toBeNull();
    expect(resolveRedirect([{ from: '/a', to: '/a', type: 301 }], '/a')).toBeNull();
  });
});

describe('followsChainOrLoop', () => {
  it('detects a direct loop', () => {
    expect(followsChainOrLoop({ from: '/a', to: '/b', others: new Map([['/b', '/a']]) })).toBe(
      'loop',
    );
  });

  it('detects a chain to another redirect', () => {
    expect(followsChainOrLoop({ from: '/a', to: '/b', others: new Map([['/b', '/c']]) })).toBe(
      'chain',
    );
  });

  it('allows a direct destination', () => {
    expect(followsChainOrLoop({ from: '/a', to: '/b', others: new Map() })).toBeNull();
  });
});

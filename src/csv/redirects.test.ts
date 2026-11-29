import { describe, expect, it } from 'vitest';

import { planRedirectImport } from './redirects';

describe('planRedirectImport', () => {
  it('validates rows and marks creates and updates', () => {
    const plan = planRedirectImport(
      [
        'from,to,type',
        '/old-termite,/services/termite,301',
        '/old-quote,/get-a-quote,302',
        '/old-blog,https://example.com/blog,301',
      ].join('\n'),
      [{ from: '/old-quote', to: '/contact-us', type: 301 }],
    );

    expect(plan.valid).toBe(true);
    expect(plan.totalRows).toBe(3);
    expect(plan.creates).toBe(2);
    expect(plan.updates).toBe(1);
    expect(plan.rows[1]).toMatchObject({
      from: '/old-quote',
      to: '/get-a-quote',
      type: 302,
      action: 'update',
    });
  });

  it('rejects a row that is not a site path', () => {
    const plan = planRedirectImport('from,to\nold-page,/services', []);

    expect(plan.valid).toBe(false);
    expect(plan.rows[0].errors[0]).toContain('must be a site path');
  });

  it('rejects a chain instead of allowing two hops', () => {
    const plan = planRedirectImport(['from,to', '/a,/b', '/b,/c'].join('\n'), []);

    expect(plan.valid).toBe(false);
    expect(plan.rows[0].errors.join(' ')).toContain('redirected again');
    expect(plan.rows[1].errors).toEqual([]);
  });

  it('rejects a loop and a duplicate source', () => {
    const plan = planRedirectImport(['from,to', '/a,/b', '/b,/a', '/a,/c'].join('\n'), []);

    expect(plan.valid).toBe(false);
    expect(plan.rows[0].errors.join(' ')).toContain('loops back');
    expect(plan.rows[2].errors.join(' ')).toContain('more than once');
  });

  it('rejects an invalid type', () => {
    expect(planRedirectImport('from,to,type\n/a,/b,307', []).valid).toBe(false);
  });
});

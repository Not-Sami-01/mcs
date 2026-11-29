import AxeBuilder from '@axe-core/playwright';
import { expect, test, type APIRequestContext } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

function violations(results: {
  violations: Array<{ id: string; nodes: Array<{ target: unknown[] }> }>;
}) {
  return results.violations.map((violation) => ({
    id: violation.id,
    nodes: violation.nodes.map((node) => node.target),
  }));
}

for (const viewport of [
  { name: 'mobile 360 px', width: 360, height: 800 },
  { name: 'desktop 1280 px', width: 1280, height: 800 },
]) {
  test(`public layout passes axe at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/');

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(violations(results)).toEqual([]);
  });
}

/**
 * One published example of each template, resolved from the sitemap so the
 * suite follows real content instead of hard-coded slugs. CI's database is
 * empty, so detail and CMS-page entries are skipped there; the index routes,
 * home and 404 are always checked.
 */
async function templatePaths(request: APIRequestContext) {
  const response = await request.get('/sitemap.xml');
  const xml = await response.text();
  const published = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => {
      try {
        return new URL(match[1]).pathname.replace(/\/$/, '') || '/';
      } catch {
        return null;
      }
    })
    .filter((path): path is string => Boolean(path));

  const pick = (prefix: string) => published.find((path) => path.startsWith(prefix));
  const area = published.find((path) => /^\/locations\/[^/]+\/[^/]+$/.test(path));

  const paths = new Set<string>([
    '/',
    '/services',
    '/products',
    '/locations',
    '/pest-library',
    '/this-page-does-not-exist',
  ]);

  for (const path of [
    pick('/services/'),
    pick('/products/'),
    pick('/locations/'),
    area,
    pick('/pest-library/'),
    pick('/contact-us'),
    pick('/get-a-quote'),
    pick('/free-inspection'),
    pick('/about-us'),
    pick('/warranty'),
    pick('/privacy-policy'),
    pick('/terms-and-conditions'),
  ]) {
    if (path) paths.add(path);
  }

  return [...paths];
}

for (const viewport of [
  { name: 'mobile 360 px', width: 360, height: 800 },
  { name: 'desktop 1280 px', width: 1280, height: 800 },
]) {
  test(`every published template passes axe at ${viewport.name}`, async ({ page, request }) => {
    // One test sweeps every template, so it needs longer than the default.
    test.setTimeout(180_000);
    await page.setViewportSize({ width: viewport.width, height: viewport.height });

    for (const path of await templatePaths(request)) {
      const response = await page.goto(path);
      expect(response?.status(), `${path} should render`).toBeLessThan(500);

      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(violations(results), `${path} has accessibility violations`).toEqual([]);
    }
  });
}

test('the skip link is first and becomes visible on focus', async ({ page }) => {
  await page.goto('/');

  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();
});

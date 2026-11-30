import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import type { Payload } from 'payload';

import { FIRST_USER_BOOTSTRAP_CONTEXT } from '../../src/access/first-user';

/**
 * CP-8.1: the public template sweep covers the site, but the admin panel and
 * the inline edit bar are separate surfaces. This signs in as a real Super
 * Admin, checks the dashboard, then opens a published page in edit mode and
 * checks the content box (the theme and staff bar are ours, not stock Payload).
 */

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

function violations(results: {
  violations: Array<{ id: string; impact?: string | null; nodes: Array<{ target: unknown[] }> }>;
}) {
  return results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    nodes: violation.nodes.map((node) => node.target),
  }));
}

const stamp = Date.now();
const email = `cp81-axe-${stamp}@example.com`;
const password = `cp81-axe-${stamp}-password`;
const pageSlug = `cp81-axe-${stamp}`;

let payload: Payload;
let pageId: number | string;
let userId: number | string;

async function login(page: Page) {
  await page.goto('/admin/login');
  await page.fill('#field-email', email);
  await page.fill('#field-password', password);
  await page.click('button[type="submit"]');
  await page.waitForURL(
    (url) => url.pathname.startsWith('/admin') && !url.pathname.includes('login'),
  );
}

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  // CI has no .env or .env.local (both are gitignored); env comes from the
  // workflow. Loading is best-effort so the spec also runs locally.
  try {
    process.loadEnvFile('.env');
  } catch {}
  try {
    process.loadEnvFile('.env.local');
  } catch {}

  const { getPayload } = await import('payload');
  const { default: config } = await import('../../src/payload.config');
  payload = await getPayload({ config });

  const user = await payload.create({
    collection: 'users',
    data: { email, password, roles: ['super-admin'] },
    overrideAccess: true,
    context: { [FIRST_USER_BOOTSTRAP_CONTEXT]: true },
  });
  userId = user.id;

  const page = await payload.create({
    collection: 'pages',
    data: {
      title: `CP-8.1 axe ${stamp}`,
      slug: pageSlug,
      template: 'standard',
      _status: 'published',
      seo: {
        metaTitle: `CP-8.1 axe ${stamp}`,
        metaDescription: 'Accessibility fixture for the edit route.',
      },
      layout: [
        {
          blockType: 'textBlocks',
          headline: 'Edit route axe headline',
          paragraphs: [{ paragraph: 'Edit route axe body.' }],
        },
      ],
    },
    overrideAccess: true,
  });
  pageId = page.id;
});

test.afterAll(async () => {
  if (!payload) return;
  await payload.delete({ collection: 'pages', id: pageId, overrideAccess: true }).catch(() => {});
  await payload.delete({ collection: 'users', id: userId, overrideAccess: true }).catch(() => {});
  await payload.destroy();
});

test('admin login, dashboard and inline edit route pass axe', async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.goto('/admin/login');
  await expect(page.locator('#field-email')).toBeVisible();
  const loginResults = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(violations(loginResults), 'admin login has accessibility violations').toEqual([]);

  await login(page);
  await page.goto('/admin');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const adminResults = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(violations(adminResults), 'admin dashboard has accessibility violations').toEqual([]);

  await page.goto(`/${pageSlug}`);
  await expect(page.getByText('Editing', { exact: true })).toBeVisible();
  const pageResults = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(violations(pageResults), 'edit-route page has accessibility violations').toEqual([]);

  await page.getByRole('button', { name: 'Edit Text Blocks' }).click();
  const box = page.getByRole('dialog');
  await box.waitFor();
  const boxResults = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(violations(boxResults), 'content box has accessibility violations').toEqual([]);
});

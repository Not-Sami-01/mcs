import { mkdir, writeFile } from 'node:fs/promises';
import { getPayload } from 'payload';
import { Client } from 'pg';

import config from '../../payload.config';
import { validateSeedEnvironment } from '../guard';
import { navigation, siteSettings } from './chrome';
import { homeTop } from './home-a';
import { homeBottom } from './home-b';
import { locations } from './locations';
import { moreLocations } from './locations-2';
import { pageGroupA } from './pages-a';
import { pageGroupB } from './pages-b';
import { postsA } from './posts-a';
import { postsB } from './posts-b';
import { products } from './products';
import { services } from './services';
import { moreServices } from './services-2';

/**
 * Seed a complete, browsable demo site (`content-plan.md`).
 *
 * Destructive by design: content tables and the two globals are reset, then
 * rebuilt. Users and audit logs are never touched. Refuses production.
 */

const CONTENT_TABLES = [
  'pages',
  '_pages_v',
  'services',
  '_services_v',
  'locations',
  '_locations_v',
  'products',
  '_products_v',
  'posts',
  '_posts_v',
  'categories',
  'media',
  'price_history',
  'site_settings',
  'navigation',
].join(', ');

/** A Local-API identity so publish gates run as a Super Admin. Not a real user. */
const seedUser = { id: 1, email: 'seed@mcs.local', roles: ['super-admin'] };

type Created = Record<string, number | string>;

type MediaInput = { name: string; alt: string; width?: number; height?: number };

/**
 * Placeholder images come from placehold.co (content-plan.md): one download per
 * size, labelled with its own dimensions so it is obvious in the editor that the
 * picture is a stand-in.
 */
const PLACEHOLD_URL = 'https://placehold.co';

const photoCache = new Map<string, Promise<Buffer>>();

function placeholderPhoto(width: number, height: number): Promise<Buffer> {
  const key = `${width}x${height}`;
  const cached = photoCache.get(key);
  if (cached) return cached;

  const pending = (async () => {
    const url = `${PLACEHOLD_URL}/${key}.jpeg?text=${key}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`placehold.co returned ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    await mkdir('temp', { recursive: true });
    await writeFile(`temp/placehold-${key}.jpg`, buffer);
    return buffer;
  })();

  photoCache.set(key, pending);
  return pending;
}

async function uploadPlaceholder(
  payload: Awaited<ReturnType<typeof getPayload>>,
  input: MediaInput,
): Promise<number | undefined> {
  try {
    const buffer = await placeholderPhoto(input.width ?? 800, input.height ?? 600);

    const media = await payload.create({
      collection: 'media',
      data: { alt: input.alt },
      file: {
        data: buffer,
        mimetype: 'image/jpeg',
        name: input.name,
        size: buffer.length,
      },
      user: seedUser,
      overrideAccess: true,
      disableTransaction: true,
    });

    console.info(`  media ${input.name}`);
    return media.id as number;
  } catch (error) {
    console.warn(
      `  media skipped (${input.name}): ${error instanceof Error ? error.message : 'unknown error'}`,
    );
    return undefined;
  }
}

export async function seedSite(): Promise<void> {
  validateSeedEnvironment();
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL is required.');

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    await client.query(`TRUNCATE TABLE ${CONTENT_TABLES} RESTART IDENTITY CASCADE`);
    console.info('Content tables reset (users and audit logs untouched).');
  } finally {
    await client.end();
  }

  const payload = await getPayload({ config });

  const asUser = { user: seedUser, overrideAccess: true } as const;
  // Seeding has no request transaction. Without this, a best-effort audit or
  // price-history insert can abort the shared transaction and roll back the
  // document that triggered it.
  const writeOpts = { ...asUser, disableTransaction: true } as const;

  try {
    await payload.updateGlobal({ slug: 'site-settings', data: siteSettings, ...asUser });
    await payload.updateGlobal({ slug: 'navigation', data: navigation as never, ...asUser });
    console.info('Globals updated.');

    const heroImage = await uploadPlaceholder(payload, {
      name: 'home-hero.jpg',
      alt: 'Placeholder photo for the MCS pest control hero image',
      width: 1600,
      height: 900,
    });
    const aboutImage = await uploadPlaceholder(payload, {
      name: 'about-mcs.jpg',
      alt: 'Placeholder photo for the MCS team photograph',
      width: 1600,
      height: 900,
    });
    const slideImage = await uploadPlaceholder(payload, {
      name: 'home-slide.jpg',
      alt: 'Placeholder photo for the third hero carousel slide',
      width: 1600,
      height: 900,
    });

    const productIds: Created = {};
    for (const product of products) {
      const image = await uploadPlaceholder(payload, {
        name: `product-${product.slug}.jpg`,
        alt: `Placeholder photo for ${product.title}`,
      });

      const doc = await payload.create({
        collection: 'products',
        data: {
          ...product,
          images: image ? [{ image }] : [],
          _status: 'published',
        } as never,
        ...writeOpts,
      });
      productIds[product.slug] = doc.id;
    }
    console.info(`Products: ${products.length}`);

    const serviceIds: Created = {};
    for (const service of [...services, ...moreServices]) {
      const hero = await uploadPlaceholder(payload, {
        name: `service-${service.slug}.jpg`,
        alt: `Placeholder photo for the ${service.title} service`,
      });

      const doc = await payload.create({
        collection: 'services',
        data: { ...service, ...(hero ? { heroImage: hero } : {}), _status: 'published' } as never,
        ...writeOpts,
      });
      serviceIds[service.slug] = doc.id;
    }
    console.info(`Services: ${services.length + moreServices.length}`);

    const locationIds: Created = {};
    const allLocations = [...locations, ...moreLocations];
    const cityId = (() => {
      const city = allLocations.find((entry) => entry.type === 'city');
      return city?.slug;
    })();

    for (const location of allLocations) {
      const parentSlug = location.type === 'area' ? cityId : undefined;
      const doc = await payload.create({
        collection: 'locations',
        data: {
          ...location,
          parent: parentSlug ? locationIds[parentSlug] : undefined,
          servicesAvailable: Object.values(serviceIds),
          _status: 'published',
        } as never,
        ...writeOpts,
      });
      locationIds[location.slug] = doc.id;
    }
    console.info(`Locations: ${allLocations.length}`);

    const allAreaIds = Object.values(locationIds);
    for (const service of [...services, ...moreServices]) {
      await payload.update({
        collection: 'services',
        id: serviceIds[service.slug],
        data: { areasServed: allAreaIds } as never,
        ...writeOpts,
      });
    }

    const pages = [
      {
        title: 'Home',
        slug: 'home',
        template: 'standard' as const,
        seo: {
          metaTitle: 'Pest Control in Lahore',
          metaDescription:
            'Professional pest control in Lahore for homes and businesses. Explore treatments, book a free inspection and get a clear quote.',
        },
        layout: [
          {
            ...homeTop[0],
            image: heroImage,
            // The demo shows the carousel; the other pages keep the split hero.
            variant: 'carousel',
            slides: [heroImage, aboutImage, slideImage].flatMap((image, index) =>
              image
                ? [
                    {
                      image,
                      eyebrow: ['Inspection first', 'Written quotes', 'Follow-up included'][index],
                      headline: [
                        'Pest control in Lahore, done carefully',
                        'One visit, one clear plan',
                        'We come back if they do',
                      ][index],
                      subheadline:
                        'Slide preview for the demo site. Replace the copy and photos in the editor.',
                    },
                  ]
                : [],
            ),
          },
          ...homeTop
            .slice(1)
            .map((block) =>
              block.blockType === 'textBlocks'
                ? { ...block, style: 'image', image: aboutImage }
                : block,
            ),
          ...homeBottom.map((block) => {
            if (block.blockType === 'cta') return { ...block, style: 'image', image: heroImage };
            if (block.blockType === 'faq') return { ...block, style: 'image', image: aboutImage };
            return block;
          }),
        ],
      },
      ...pageGroupA.map((page) => ({
        ...page,
        layout: page.layout.map((block) =>
          block.blockType === 'hero' && page.slug === 'about-us' && aboutImage
            ? { ...block, image: aboutImage }
            : block,
        ),
      })),
      ...pageGroupB,
    ];

    for (const page of pages) {
      await payload.create({
        collection: 'pages',
        data: { ...page, _status: 'published', publishedAt: new Date().toISOString() } as never,
        ...writeOpts,
      });
    }
    console.info(`Pages: ${pages.length}`);

    const allPosts = [...postsA, ...postsB];
    for (const post of allPosts) {
      const cover = await uploadPlaceholder(payload, {
        name: `guide-${post.slug}.jpg`,
        alt: `Placeholder photo for the article ${post.title}`,
      });

      await payload.create({
        collection: 'posts',
        data: {
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          body: post.body,
          publishedAt: post.publishedAt,
          seo: post.seo,
          coverImage: cover,
          relatedServices: [serviceIds[post.serviceSlug]].filter(Boolean),
          relatedLocations: [locationIds[post.locationSlug]].filter(Boolean),
          _status: 'published',
        } as never,
        ...writeOpts,
      });
    }
    console.info(`Pest Library articles: ${allPosts.length}`);
    console.info('Demo site seed complete.');
  } finally {
    await payload.destroy();
  }
}

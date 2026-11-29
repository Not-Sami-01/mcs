import { serializeJsonLd, type JsonLdValue } from '@/cms/seo';

/**
 * Structured data script for one page. CMS text is JSON-encoded and `<` is
 * escaped, so a value can never close the script element (docs/SEO.md §3).
 */
export function JsonLd({ data }: { data: JsonLdValue | JsonLdValue[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}

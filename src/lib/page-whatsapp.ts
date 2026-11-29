/**
 * Page-aware WhatsApp message (CP-6.4, docs/CONTENT.md §9).
 *
 * The message names the page or product the visitor is looking at. Metadata
 * titles end with `| Company`, so that suffix is removed before the title is
 * used; a missing title falls back to the page path.
 */
export function pageLabel(title: string, companyName: string, fallback: string): string {
  const suffix = ` | ${companyName}`;
  const trimmed = (title ?? '').trim();
  const withoutSuffix = trimmed.endsWith(suffix) ? trimmed.slice(0, -suffix.length) : trimmed;
  // A title that is only the separator and the brand still has no page name.
  const stripped = withoutSuffix.replace(/^\s*\|+\s*/, '').trim();

  return stripped || fallback.trim() || companyName;
}

export function pageWhatsAppMessage({
  title,
  companyName,
  pathname,
  origin,
  template,
}: {
  title: string;
  companyName: string;
  pathname: string;
  origin: string;
  template: string;
}): string {
  const label = pageLabel(title, companyName, pathname);
  return template.replace('{item}', label).replace('{url}', `${origin}${pathname}`);
}

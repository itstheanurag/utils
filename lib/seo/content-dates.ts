/**
 * Content review dates used by metadata and sitemaps.
 *
 * These are intentionally explicit instead of `new Date()`: a sitemap that
 * reports every URL as modified on every build teaches crawlers to ignore
 * `lastModified`. Bump the relevant date when the content actually changes.
 */
export const SITE_REVIEWED = "2026-11-12";
export const PAGES_REVIEWED = "2026-11-12";
export const CATEGORIES_REVIEWED = "2026-11-12";
export const TOOLS_REVIEWED = "2026-11-12";
export const SEO_PAGES_REVIEWED = "2026-11-12";

export function reviewedDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

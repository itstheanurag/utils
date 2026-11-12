import type { AlternativePage, BestPage, FormatComparison } from "./types";
import { toolBySlug } from "../registry";
import { alternativePages } from "./alternatives";
import { bestPages } from "./best";
import { competitorBySlug } from "./competitors";
import { formatComparisons } from "./comparisons";

export * from "./types";
export {
  competitors,
  competitorBySlug,
  requireCompetitor,
} from "./competitors";
export { formatComparisons } from "./comparisons";
export { alternativePages } from "./alternatives";
export { bestPages } from "./best";

export const comparisonBySlug = new Map(
  formatComparisons.map((page) => [page.slug, page]),
);

export const alternativeBySlug = new Map(
  alternativePages.map((page) => [page.slug, page]),
);

export const bestBySlug = new Map(bestPages.map((page) => [page.slug, page]));

export function hasAltPage(slug: string): boolean {
  return alternativeBySlug.has(slug);
}

export function hasBestPage(slug: string): boolean {
  return bestBySlug.has(slug);
}

export function hasComparison(slug: string): boolean {
  return comparisonBySlug.has(slug);
}

export const SEO_PAGE_COUNT =
  formatComparisons.length + alternativePages.length + bestPages.length;

/** Format comparisons that use a given tool. */
export function comparisonsForTool(toolSlug: string): FormatComparison[] {
  return formatComparisons.filter((page) => page.toolSlugs.includes(toolSlug));
}

/** Alternatives pages where a given tool is one of the recommended options. */
export function alternativesForTool(toolSlug: string): AlternativePage[] {
  return alternativePages.filter((page) =>
    page.alternatives.some((entry) => entry.href === `/tools/${toolSlug}`),
  );
}

/** Related comparisons that exist, so links never point at a missing page. */
export function relatedComparisonPages(
  page: FormatComparison,
): FormatComparison[] {
  return page.related
    .map((slug) => comparisonBySlug.get(slug))
    .filter((entry): entry is FormatComparison => Boolean(entry));
}

/** Related alternatives that exist. */
export function relatedAlternativePages(
  page: AlternativePage,
): AlternativePage[] {
  return page.related
    .map((slug) => alternativeBySlug.get(slug))
    .filter((entry): entry is AlternativePage => Boolean(entry));
}

/** The primary category for a roundup, derived from its top pick. */
export function bestCategorySlug(page: BestPage): string {
  const href = page.items[0]?.href ?? "";
  if (href.startsWith("/category/")) return href.split("/")[2] ?? "utility";
  if (href.startsWith("/tools/")) {
    return toolBySlug.get(href.split("/")[2] ?? "")?.category ?? "utility";
  }
  return "utility";
}

/** All guide pages that are relevant to a category shelf. */
export function guidesForCategory(categorySlug: string) {
  return {
    comparisons: formatComparisons.filter(
      (page) =>
        (toolBySlug.get(page.toolSlugs[0] ?? "")?.category ?? "") ===
        categorySlug,
    ),
    alternatives: alternativePages.filter((page) =>
      page.competitor.categorySlugs.includes(categorySlug),
    ),
    best: bestPages.filter((page) => bestCategorySlug(page) === categorySlug),
  };
}

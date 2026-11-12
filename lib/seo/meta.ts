import type { AlternativePage, BestPage, FormatComparison } from "./types";

export function firstSentence(value: string) {
  return value.match(/^.*?[.!?](\s|$)/)?.[0]?.trim() ?? value;
}

export function clampMeta(value: string, max = 158) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export function comparisonMetaDescription(page: FormatComparison) {
  return clampMeta(
    `${firstSentence(page.verdict)} Compare the differences and convert in your browser.`,
  );
}

export function alternativeMetaDescription(page: AlternativePage) {
  return clampMeta(
    `${page.alternatives.length} free alternatives to ${page.competitor.name}, compared on price, privacy and batch support.`,
  );
}

export function bestMetaDescription(page: BestPage) {
  return clampMeta(
    `${page.items.length} tools compared with a published scoring method and honest trade-offs.`,
  );
}

/**
 * Duplicate tool slugs.
 *
 * The registry exposes some tools twice under different categories (for
 * example `json-formatter` in JSON and `json-formatter-dev` in Coding). Both
 * URLs share the same operation, so they compete for the same query.
 *
 * Every duplicate is excluded from the catalogue, so it is only counted once.
 * Its old URL redirects to the primary tool (see next.config.ts), which keeps
 * bookmarks working without exposing a second copy of the page.
 */
export const duplicateToolCanonicals: Record<string, string> = {
  "text-to-pdf-doc": "text-to-pdf",
  "text-summarizer-writing": "text-summarizer",
  "text-splitter-tool": "split-text",
  "json-formatter-dev": "json-formatter",
  "json-minifier-dev": "json-minifier",
  "json-validator-dev": "json-validator",
  "json-to-ts": "json-to-typescript",
  "css-minifier-dev": "css-minifier",
  "html-minifier-dev": "html-minifier",
  "sql-formatter-web": "sql-formatter",
  "url-encoder-dev": "url-encoder",
  "url-decoder-dev": "url-decoder",
  "json-to-yaml": "json-to-yaml-converter",
  "html-beautifier-web": "html-beautifier",
  "json-to-csv-data": "json-to-csv",
  "css-filter-generator-web": "css-filter-generator",
  "basic-calculator-math": "basic-calculator",
  "scientific-calculator-math": "scientific-calculator",
  "percentage-calculator-math": "percentage-calculator",
  "fraction-calculator-math": "fraction-calculator",
  "prime-factorization-math": "prime-factorization",
  "slope-calculator-math": "slope-calculator",
  "distance-calculator-math": "distance-calculator",
  "midpoint-calculator-math": "midpoint-calculator",
  "probability-calculator-math": "probability-calculator",
  "permutation-combination-math": "permutation-combination",
  "pomodoro-timer-utility": "pomodoro-timer",
  "stopwatch-utility": "stopwatch",
  "countdown-timer-utility": "countdown-timer",
  "world-clock-utility": "world-clock",
  "qr-generator-utility": "qr-code-generator",
};

export function canonicalToolSlug(slug: string): string {
  return duplicateToolCanonicals[slug] ?? slug;
}

export function isDuplicateToolSlug(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(duplicateToolCanonicals, slug);
}

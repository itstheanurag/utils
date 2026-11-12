import { categories, toolBySlug } from "../lib/registry";
import { duplicateToolCanonicals } from "../lib/seo/seo-canonical";
import {
  MIN_ALTERNATIVES,
  MIN_BEST_ITEMS,
  alternativePages,
  bestPages,
  competitors,
  formatComparisons,
} from "../lib/seo/seo-pages";

type Issue = string;

const issues: Issue[] = [];
const warnings: Issue[] = [];

function check(condition: boolean, message: string) {
  if (!condition) issues.push(message);
}

function isDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

function nonEmpty(value: string | undefined) {
  return Boolean(value && value.trim().length > 0);
}

function assertToolExists(slug: string, where: string) {
  check(toolBySlug.has(slug), `${where} references missing tool "${slug}"`);
}

// Canonical map must point at real, non-duplicate tools.
for (const [duplicate, canonical] of Object.entries(duplicateToolCanonicals)) {
  check(
    toolBySlug.has(duplicate),
    `canonical map: missing duplicate tool "${duplicate}"`,
  );
  check(
    toolBySlug.has(canonical),
    `canonical map: missing canonical tool "${canonical}"`,
  );
  check(
    duplicate !== canonical,
    `canonical map: "${duplicate}" points at itself`,
  );
  check(
    !(canonical in duplicateToolCanonicals),
    `canonical map: "${canonical}" is also a duplicate; chains are not allowed`,
  );
}

const families = [
  ["compare", formatComparisons.map((page) => page.slug)],
  ["alternatives", alternativePages.map((page) => page.slug)],
  ["best", bestPages.map((page) => page.slug)],
] as const;

const seen = new Set<string>();
for (const [family, slugs] of families) {
  for (const slug of slugs) {
    check(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug),
      `${family}: invalid slug "${slug}"`,
    );
    check(
      !seen.has(slug),
      `${family}: duplicate slug "${slug}" across families`,
    );
    seen.add(slug);
  }
}

// Format comparisons.
for (const page of formatComparisons) {
  const where = `compare/${page.slug}`;
  check(page.slug.includes("-vs-"), `${where}: slug should follow "a-vs-b"`);
  check(nonEmpty(page.verdict), `${where}: missing verdict`);
  check(nonEmpty(page.intro), `${where}: missing intro`);
  check(isDate(page.reviewed), `${where}: invalid reviewed date`);
  check(page.rows.length >= 6, `${where}: needs at least 6 comparison rows`);
  check(
    page.chooseA.length >= 2,
    `${where}: needs at least 2 "choose A" reasons`,
  );
  check(
    page.chooseB.length >= 2,
    `${where}: needs at least 2 "choose B" reasons`,
  );
  check(
    page.technical.length >= 2,
    `${where}: needs at least 2 technical sections`,
  );
  check(page.gotchas.length >= 2, `${where}: needs at least 2 gotchas`);
  check(page.steps.length >= 2, `${where}: needs at least 2 conversion steps`);
  check(page.faqs.length >= 3, `${where}: needs at least 3 FAQs`);
  check(page.toolSlugs.length >= 1, `${where}: needs at least 1 tool`);
  for (const slug of page.toolSlugs) assertToolExists(slug, where);
  for (const related of page.related) {
    check(
      formatComparisons.some((other) => other.slug === related),
      `${where}: related comparison "${related}" does not exist`,
    );
  }
}

// Alternatives.
for (const page of alternativePages) {
  const where = `alternatives/${page.slug}`;
  check(
    competitors.some((competitor) => competitor.slug === page.slug),
    `${where}: no matching competitor record`,
  );
  check(nonEmpty(page.intro), `${where}: missing intro`);
  check(isDate(page.reviewed), `${where}: invalid reviewed date`);
  check(
    page.alternatives.length >= MIN_ALTERNATIVES,
    `${where}: needs at least ${MIN_ALTERNATIVES} alternatives`,
  );
  check(page.quickPicks.length >= 1, `${where}: missing quick picks`);
  check(page.matrix.length >= 4, `${where}: needs at least 4 matrix features`);
  for (const row of page.matrix) {
    check(
      row.values.length === page.alternatives.length,
      `${where}: matrix row "${row.feature}" has ${row.values.length} values for ${page.alternatives.length} alternatives`,
    );
  }
  check(nonEmpty(page.evaluation), `${where}: missing evaluation notes`);
  check(nonEmpty(page.bottomLine), `${where}: missing bottom line`);
  check(page.faqs.length >= 4, `${where}: needs at least 4 FAQs`);
  check(
    page.alternatives.some((entry) => entry.ours),
    `${where}: must disclose our own tool`,
  );
}

// Competitor records.
const today = Date.now();
for (const competitor of competitors) {
  const where = `competitor/${competitor.slug}`;
  check(nonEmpty(competitor.name), `${where}: missing name`);
  check(nonEmpty(competitor.url), `${where}: missing url`);
  check(isDate(competitor.lastVerified), `${where}: invalid lastVerified`);
  const ageDays =
    (today - Date.parse(`${competitor.lastVerified}T00:00:00.000Z`)) /
    86_400_000;
  check(ageDays <= 365, `${where}: lastVerified is older than 12 months`);
  check(competitor.sources.length >= 1, `${where}: needs at least 1 source`);
  for (const source of competitor.sources) {
    check(nonEmpty(source.url), `${where}: source without url`);
  }
  const knownCategories = new Set(categories.map((category) => category.slug));
  for (const slug of competitor.categorySlugs) {
    check(
      knownCategories.has(slug),
      `${where}: unknown category "${slug}"`,
    );
  }
}

// Best roundups.
for (const page of bestPages) {
  const where = `best/${page.slug}`;
  check(nonEmpty(page.title), `${where}: missing title`);
  check(nonEmpty(page.intro), `${where}: missing intro`);
  check(isDate(page.reviewed), `${where}: invalid reviewed date`);
  check(page.rubric.length >= 3, `${where}: needs at least 3 rubric criteria`);
  check(
    page.items.length >= MIN_BEST_ITEMS,
    `${where}: needs at least ${MIN_BEST_ITEMS} items`,
  );
  check(nonEmpty(page.tested), `${where}: missing testing notes`);
  check(nonEmpty(page.bottomLine), `${where}: missing bottom line`);
  check(page.faqs.length >= 3, `${where}: needs at least 3 FAQs`);
}

if (
  alternativePages.length === 0 ||
  bestPages.length === 0 ||
  formatComparisons.length === 0
) {
  warnings.push(
    "Some families are empty. That is expected in Phase 0; pages are only published when complete.",
  );
}

for (const warning of warnings) console.warn(`warn  ${warning}`);

if (issues.length > 0) {
  for (const issue of issues) console.error(`error ${issue}`);
  console.error(`\n${issues.length} issue(s) found.`);
  process.exitCode = 1;
} else {
  console.log("SEO page data is valid.");
  console.log(
    `  competitors: ${competitors.length}, comparisons: ${formatComparisons.length}, alternatives: ${alternativePages.length}, roundups: ${bestPages.length}`,
  );
}

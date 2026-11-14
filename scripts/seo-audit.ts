import { mkdirSync, writeFileSync } from "node:fs";
import { categories, toolBySlug, tools } from "../lib/registry";
import { duplicateToolCanonicals } from "../lib/seo/seo-canonical";
import {
  alternativePages,
  bestPages,
  competitors,
  formatComparisons,
} from "../lib/seo/seo-pages";
import {
  alternativeMetaDescription,
  bestMetaDescription,
  comparisonMetaDescription,
} from "../lib/seo/meta";

type Severity = "error" | "warn";
type Finding = { severity: Severity; message: string };
type Family = "compare" | "alternatives" | "best";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";
const TODAY = new Date("2026-11-12T00:00:00.000Z");
const findings: Finding[] = [];

function error(message: string) {
  findings.push({ severity: "error", message });
}
function warn(message: string) {
  findings.push({ severity: "warn", message });
}
function words(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}
function daysBetween(a: Date, b: Date) {
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}
function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}
function iso(date: Date) {
  return date.toISOString().slice(0, 10);
}
function firstSentence(value: string) {
  return value.match(/^.*?[.!?](\s|$)/)?.[0]?.trim() ?? value;
}
function checkInternalHref(href: string, where: string) {
  if (href.startsWith("http")) return;
  if (href.startsWith("/tools/")) {
    const slug = href.split("/")[2] ?? "";
    if (!toolBySlug.has(slug)) error(`${where}: missing tool ${href}`);
    return;
  }
  if (href.startsWith("/category/")) {
    const slug = href.split("/")[2] ?? "";
    if (!categories.some((category) => category.slug === slug)) {
      error(`${where}: missing category ${href}`);
    }
    return;
  }
  error(`${where}: unexpected internal href ${href}`);
}

// Registry integrity.
const canonicalTools = new Set(
  tools
    .filter((tool) => !(tool.slug in duplicateToolCanonicals))
    .map((tool) => tool.slug),
);
for (const [duplicate, canonical] of Object.entries(duplicateToolCanonicals)) {
  if (!toolBySlug.has(duplicate)) error(`canonical map: missing ${duplicate}`);
  if (!canonicalTools.has(canonical)) {
    error(`canonical map: ${canonical} is missing or also a duplicate`);
  }
}
if (tools.length !== 608) warn(`tool count is ${tools.length}, expected 608`);
if (categories.length !== 30)
  warn(`category count is ${categories.length}, expected 30`);

// Page-level checks.
const seenTitles = new Map<string, string>();
function checkTitle(title: string, where: string) {
  if (seenTitles.has(title)) {
    error(
      `duplicate title: "${title}" in ${where} and ${seenTitles.get(title)}`,
    );
  } else {
    seenTitles.set(title, where);
  }
  if (title.length > 65) warn(`${where}: title is ${title.length} chars`);
  if (title.length < 20) warn(`${where}: title is only ${title.length} chars`);
}
function checkDescription(description: string, where: string) {
  if (description.length > 200) {
    warn(`${where}: description is ${description.length} chars`);
  }
  if (description.length < 60) {
    warn(`${where}: description is only ${description.length} chars`);
  }
}

for (const page of formatComparisons) {
  const where = `compare/${page.slug}`;
  checkTitle(`${page.a.name} vs ${page.b.name}: which should you use?`, where);
  checkDescription(comparisonMetaDescription(page), where);
  if (page.toolSlugs.length === 0) error(`${where}: no tools linked`);
  for (const slug of page.toolSlugs) {
    if (!toolBySlug.has(slug)) error(`${where}: missing tool "${slug}"`);
  }
  for (const related of page.related) {
    if (!formatComparisons.some((other) => other.slug === related)) {
      error(`${where}: related comparison "${related}" does not exist`);
    }
  }
  if (page.related.length === 0) warn(`${where}: no related comparisons`);
  const body = [
    page.verdict,
    page.intro,
    ...page.technical.map((section) => section.body),
    ...page.faqs.map((faq) => faq.answer),
  ].join(" ");
  // Core prose only; the rendered template adds tables, cards and labels.
  if (words(body) < 350) warn(`${where}: thin content (${words(body)} words)`);
}

for (const page of alternativePages) {
  const where = `alternatives/${page.slug}`;
  checkTitle(`Free alternatives to ${page.competitor.name}`, where);
  checkDescription(alternativeMetaDescription(page), where);
  if (page.alternatives.length < 5) error(`${where}: fewer than 5 options`);
  for (const [index, row] of page.matrix.entries()) {
    if (row.values.length !== page.alternatives.length) {
      error(
        `${where}: matrix row ${index} has ${row.values.length} values for ${page.alternatives.length} options`,
      );
    }
  }
  for (const entry of page.alternatives) {
    checkInternalHref(entry.href, where);
    if (!entry.ours && !entry.href.startsWith("http")) {
      warn(`${where}: non-ours option "${entry.name}" is not external`);
    }
  }
  for (const related of page.related) {
    if (!alternativePages.some((other) => other.slug === related)) {
      error(`${where}: related alternative "${related}" does not exist`);
    }
  }
  if (page.related.length === 0) warn(`${where}: no related alternatives`);
  const body = [
    page.intro,
    page.evaluation,
    page.bottomLine,
    ...page.alternatives.flatMap((entry) => [
      entry.bestFor,
      ...entry.pros,
      ...entry.cons,
    ]),
    ...page.faqs.map((faq) => faq.answer),
  ].join(" ");
  if (words(body) < 450) warn(`${where}: thin content (${words(body)} words)`);
}

for (const page of bestPages) {
  const where = `best/${page.slug}`;
  checkTitle(page.title, where);
  checkDescription(bestMetaDescription(page), where);
  if (page.items.length < 6) error(`${where}: fewer than 6 items`);
  for (const item of page.items) {
    checkInternalHref(item.href, where);
  }
  for (const related of page.related) {
    if (!bestPages.some((other) => other.slug === related)) {
      error(`${where}: related roundup "${related}" does not exist`);
    }
  }
  if (page.related.length === 0) warn(`${where}: no related roundups`);
  const body = [
    page.intro,
    page.tested,
    page.bottomLine,
    ...page.items.flatMap((item) => [
      item.bestFor,
      ...item.pros,
      ...item.cons,
      item.verdict,
    ]),
    ...page.faqs.map((faq) => faq.answer),
  ].join(" ");
  if (words(body) < 550) warn(`${where}: thin content (${words(body)} words)`);
}

for (const competitor of competitors) {
  const where = `competitor/${competitor.slug}`;
  if (competitor.sources.length === 0) error(`${where}: no sources`);
  const age = daysBetween(
    new Date(`${competitor.lastVerified}T00:00:00.000Z`),
    TODAY,
  );
  if (age > 180) warn(`${where}: last verified ${age} days ago`);
  for (const category of competitor.categorySlugs) {
    if (!categories.some((entry) => entry.slug === category)) {
      error(`${where}: unknown category "${category}"`);
    }
  }
}

const familyCounts = {
  compare: formatComparisons.length,
  alternatives: alternativePages.length,
  best: bestPages.length,
};

// Refresh queue.
const refreshRows: Array<{
  family: Family;
  title: string;
  url: string;
  reviewed: string;
  next: string;
  status: string;
}> = [];
function refreshEntry(
  family: Family,
  title: string,
  slug: string,
  reviewed: string,
  intervalDays: number,
) {
  const reviewedDate = new Date(`${reviewed}T00:00:00.000Z`);
  const next = addDays(reviewedDate, intervalDays);
  refreshRows.push({
    family,
    title,
    url: `${BASE}/${family === "compare" ? "compare" : family}/${slug}`,
    reviewed,
    next: iso(next),
    status: next <= TODAY ? "Due" : "Scheduled",
  });
}
for (const page of formatComparisons) {
  refreshEntry(
    "compare",
    `${page.a.name} vs ${page.b.name}`,
    page.slug,
    page.reviewed,
    365,
  );
}
for (const page of alternativePages) {
  refreshEntry(
    "alternatives",
    `Alternatives to ${page.competitor.name}`,
    page.slug,
    page.reviewed,
    90,
  );
}
for (const page of bestPages) {
  refreshEntry("best", page.title, page.slug, page.reviewed, 90);
}

const errors = findings.filter((finding) => finding.severity === "error");
const warnings = findings.filter((finding) => finding.severity === "warn");

const summary = `# SEO audit

Generated ${TODAY.toISOString().slice(0, 10)}.

## Coverage

| Family | Pages | Sitemap |
| --- | ---: | --- |
| Comparisons | ${familyCounts.compare} | ${BASE}/compare/sitemap.xml |
| Alternatives | ${familyCounts.alternatives} | ${BASE}/alternatives/sitemap.xml |
| Roundups | ${familyCounts.best} | ${BASE}/best/sitemap.xml |
| **Total** | **${familyCounts.compare + familyCounts.alternatives + familyCounts.best}** | ${BASE}/sitemap.xml |

- Tools: ${tools.length}
- Categories: ${categories.length}
- Competitors: ${competitors.length}
- Canonical duplicate mappings: ${Object.keys(duplicateToolCanonicals).length}
- Errors: ${errors.length}
- Warnings: ${warnings.length}

## Errors

${errors.length ? errors.map((finding) => `- ${finding.message}`).join("\n") : "None."}

## Warnings

${warnings.length ? warnings.map((finding) => `- ${finding.message}`).join("\n") : "None."}

## Manual checks

These require Search Console, Bing Webmaster Tools or a deployed environment:

- Submit the sitemap index and each family sitemap.
- Review indexed vs submitted counts by family.
- Review impressions, clicks and average position after 60–90 days.
- Rewrite titles/metas for pages with impressions but low CTR.
- Merge or prune pages with zero impressions and no internal links.
- Check Core Web Vitals for the three page families.
- Re-verify competitor pricing and free-tier limits quarterly.
`;

mkdirSync("docs", { recursive: true });
writeFileSync("docs/seo-audit.md", summary);

const refresh = `# SEO refresh queue

Generated ${TODAY.toISOString().slice(0, 10)}. Comparisons are reviewed annually; alternatives and roundups quarterly.

## Pages

| Status | Family | Page | Reviewed | Next review |
| --- | --- | --- | --- | --- |
${refreshRows
  .sort((a, b) => a.next.localeCompare(b.next))
  .map(
    (row) =>
      `| ${row.status} | ${row.family} | [${row.title}](${row.url}) | ${row.reviewed} | ${row.next} |`,
  )
  .join("\n")}

## Competitors

Re-verify pricing and free-tier limits before updating the matching alternatives page.

| Competitor | Last verified | Next check |
| --- | --- | --- |
${competitors
  .map((competitor) => {
    const next = addDays(
      new Date(`${competitor.lastVerified}T00:00:00.000Z`),
      90,
    );
    return `| [${competitor.name}](${competitor.url}) | ${competitor.lastVerified} | ${iso(next)} |`;
  })
  .join("\n")}

## Process

1. Open the source links on the competitor record.
2. Re-check pricing, free-tier limits, account requirements and processing model.
3. Update the alternatives page and bump \`lastVerified\` / \`reviewed\`.
4. Run \`bun run seo:check\` and \`bun run seo:audit\`.
5. Commit the data and report changes together.
`;
writeFileSync("docs/seo-refresh-queue.md", refresh);

console.log(summary.split("## Manual checks")[0].trim());
console.log("\nWrote docs/seo-audit.md and docs/seo-refresh-queue.md");
if (errors.length > 0) process.exitCode = 1;

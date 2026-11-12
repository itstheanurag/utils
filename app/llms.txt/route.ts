import {
  CATEGORY_COUNT,
  TOOL_COUNT,
  categories,
  featuredTools,
  toolsInCategory,
} from "@/lib/registry";
import {
  alternativePages,
  bestPages,
  formatComparisons,
} from "@/lib/seo/seo-pages";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const dynamic = "force-static";

export function GET() {
  const categoryLines = categories
    .map(
      (category) =>
        `- [${category.name}](${BASE}/category/${category.slug}): ${category.tagline}. ${toolsInCategory(category.slug).length} tools.`,
    )
    .join("\n");

  const popularLines = featuredTools
    .slice(0, 16)
    .map(
      (tool) =>
        `- [${tool.name}](${BASE}/tools/${tool.slug}): ${tool.description}`,
    )
    .join("\n");

  const guideLines = [
    ...formatComparisons.map(
      (page) =>
        `- [${page.a.name} vs ${page.b.name}](${BASE}/compare/${page.slug}): ${page.verdict}`,
    ),
    ...alternativePages.map(
      (page) =>
        `- [Free alternatives to ${page.competitor.name}](${BASE}/alternatives/${page.slug}): ${page.intro}`,
    ),
    ...bestPages.map(
      (page) =>
        `- [${page.title}](${BASE}/best/${page.slug}): ${page.intro}`,
    ),
  ].join("\n");

  const guidesSection =
    guideLines.length > 0
      ? `## Guides

Format comparisons, alternatives and tested roundups:

${guideLines}

- Hubs: ${BASE}/compare, ${BASE}/alternatives, ${BASE}/best`
      : "";

  const body = `# utils.sbs

> utils.sbs is a free catalogue of ${TOOL_COUNT} browser-based utilities across ${CATEGORY_COUNT} categories, alongside a growing set of studios and players that are still in progress. Tools run locally when the browser platform allows it, require no account, and do not ask users to install software.

## What this site is

utils.sbs is a collection of small, focused tools for common file, text, data, media and calculation jobs, plus richer studios for image, video, audio, PDF and screenshot work. The studios and players are actively being built. Each tool has its own page with a description, how it works, inputs, and a browser workspace.

- Pricing: free, no paid tiers
- Accounts: none required
- Uploads: files are processed in the browser whenever the platform API allows it
- Platforms: modern desktop and mobile browsers
- Main entry point: ${BASE}

## Categories

${categoryLines}

## Popular tools

${popularLines}

${guidesSection}

## Individual tool pages

Every tool has a page at ${BASE}/tools/{slug}. Each page includes:

- What the tool does
- How it works in the browser
- Inputs and options
- How calculations or processing are performed
- FAQ content
- A working browser workspace

## All tools

See ${BASE}/tools for the complete index of every tool, grouped by category.

## Methodology

How the tools are built, how calculations work, privacy and limitations: ${BASE}/methodology

## FAQ

Common questions about pricing, accounts, privacy, file limits and browser support: ${BASE}/faq

## Contact

Bugs, feature requests and anything else: ${BASE}/contact or support@utils.sbs

## Optional

- Sitemap: ${BASE}/sitemap.xml
- Full catalogue for agents: ${BASE}/llms-full.txt
- Privacy: ${BASE}/privacy
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

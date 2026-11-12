import {
  TOOL_COUNT,
  CATEGORY_COUNT,
  categories,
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
  const shelves = categories
    .map((category) => {
      const tools = toolsInCategory(category.slug)
        .map(
          (tool) =>
            `### ${tool.name}\n\n${tool.description}\n\nURL: ${BASE}/tools/${tool.slug}\n\nKeywords: ${tool.keywords.join(", ")}`,
        )
        .join("\n\n");

      return `## ${category.name}\n\n${category.description}\n\nShelf: ${BASE}/category/${category.slug}\n\n${tools}`;
    })
    .join("\n\n---\n\n");

  const guides = [
    ...formatComparisons.map(
      (page) =>
        `### ${page.a.name} vs ${page.b.name}\n\n${page.verdict}\n\nURL: ${BASE}/compare/${page.slug}`,
    ),
    ...alternativePages.map(
      (page) =>
        `### Free alternatives to ${page.competitor.name}\n\n${page.intro}\n\nURL: ${BASE}/alternatives/${page.slug}`,
    ),
    ...bestPages.map(
      (page) =>
        `### ${page.title}\n\n${page.intro}\n\nURL: ${BASE}/best/${page.slug}`,
    ),
  ].join("\n\n");

  const guidesSection =
    guides.length > 0
      ? `## Guides\n\nFormat comparisons, alternatives and tested roundups.\n\n${guides}`
      : "";

  const body = `# utils.sbs — full catalogue

> ${TOOL_COUNT} free browser-based tools across ${CATEGORY_COUNT} categories. No account, no install, and local processing wherever the browser supports it.

This file is the complete, plain-text catalogue for AI assistants and agents. Each tool has a dedicated page with a working workspace, an explanation of how it works, inputs, calculation details where relevant, and FAQs.

${shelves}

${guidesSection}

## Site information

- Home: ${BASE}
- All tools: ${BASE}/tools
- Methodology: ${BASE}/methodology
- FAQ: ${BASE}/faq
- Contact: ${BASE}/contact (support@utils.sbs)
- Privacy: ${BASE}/privacy
- Sitemap: ${BASE}/sitemap.xml
- Short overview: ${BASE}/llms.txt
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

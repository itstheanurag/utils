import {
  TOOL_COUNT,
  CATEGORY_COUNT,
  categories,
  toolsInCategory,
} from "@/lib/registry";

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

  const body = `# utils.sbs — full catalogue

> ${TOOL_COUNT} free browser-based tools across ${CATEGORY_COUNT} categories. No account, no install, and local processing wherever the browser supports it.

This file is the complete, plain-text catalogue for AI assistants and agents. Each tool has a dedicated page with a working workspace, an explanation of how it works, inputs, calculation details where relevant, and FAQs.

${shelves}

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

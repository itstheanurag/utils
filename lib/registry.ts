import type { Extras, Row, Tool, ToolCategory, ToolUI } from "./registry/types";
import { categories } from "./registry/categories";
import { rows } from "./registry/rows";
import { canonicalToolSlug, isDuplicateToolSlug } from "./seo/seo-canonical";

export type { Extras, Row, Tool, ToolCategory, ToolUI };
export { categories };

// Flatten and validate while keeping categories ordered.
const seen = new Set<string>();
const allTools: Tool[] = categories.flatMap((category) =>
  (rows[category.slug] ?? []).map(
    ([slug, name, description, ui, op, extras]) => {
      if (seen.has(slug)) throw new Error(`Duplicate tool slug: ${slug}`);
      seen.add(slug);
      const keywords = Array.from(
        new Set(
          [
            ...category.name.toLowerCase().split(/\s+/),
            ...name
              .toLowerCase()
              .replace(/[^a-z0-9\s-]/g, " ")
              .split(/\s+/),
            ...op.split("-"),
            ...(extras?.keywords ?? []),
          ].filter(Boolean),
        ),
      );
      return {
        slug,
        name,
        description,
        category: category.slug,
        ui,
        op,
        accept: extras?.accept,
        multiple: extras?.multiple,
        badge: extras?.badge,
        keywords,
      };
    },
  ),
);

/**
 * Duplicate tools live on in the canonical map so old URLs can redirect, but
 * they are not part of the catalogue: every tool is counted exactly once.
 */
export const tools: Tool[] = allTools.filter(
  (tool) => !isDuplicateToolSlug(tool.slug),
);

// A catalogue entry is only ever counted once: sharing a name across
// categories is a duplicate, even under a different slug.
const toolNames = new Set<string>();
for (const tool of tools) {
  const name = tool.name.trim().toLowerCase();
  if (toolNames.has(name)) throw new Error(`Duplicate tool name: ${tool.name}`);
  toolNames.add(name);
}

export const categoryBySlug = new Map(
  categories.map((category) => [category.slug, category]),
);
export const toolBySlug = new Map(tools.map((tool) => [tool.slug, tool]));

export function toolsInCategory(slug: string): Tool[] {
  return tools.filter((tool) => tool.category === slug);
}

export function relatedTools(tool: Tool, limit = 6): Tool[] {
  const same = toolsInCategory(tool.category).filter(
    (item) => item.slug !== tool.slug,
  );
  const others = tools.filter(
    (item) => item.category !== tool.category && item.badge === "popular",
  );
  return [...same, ...others].slice(0, limit);
}

export const featuredTools = tools.filter((tool) => tool.badge === "popular");
export const TOOL_COUNT = tools.length;
export const CATEGORY_COUNT = categories.length;

export function searchTools(query: string, limit = 60): Tool[] {
  const q = query.trim().toLowerCase();
  if (!q) return tools.slice(0, limit);
  const words = q.split(/\s+/);
  return tools
    .map((tool) => {
      const haystack =
        `${tool.name} ${tool.description} ${tool.keywords.join(" ")} ${tool.category}`.toLowerCase();
      const name = tool.name.toLowerCase();
      let score = 0;
      if (name === q) score += 100;
      if (name.startsWith(q)) score += 50;
      if (name.includes(q)) score += 25;
      for (const word of words) if (haystack.includes(word)) score += 5;
      if (haystack.includes(q)) score += 10;
      return { tool, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .filter(
      (item, index, arr) =>
        arr.findIndex(
          (other) =>
            canonicalToolSlug(other.tool.slug) ===
            canonicalToolSlug(item.tool.slug),
        ) === index,
    )
    .slice(0, limit)
    .map((item) => item.tool);
}

import { comparisonBySlug, formatComparisons } from "@/lib/seo/seo-pages";
import { toolBySlug } from "@/lib/registry";
import { categoryTheme } from "@/lib/site/category-theme";
import { createSocialImage, ogContentType, ogSize } from "@/lib/og";

export const alt = "utils.sbs format comparison";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";
export const dynamic = "force-static";

export function generateStaticParams() {
  return formatComparisons.map((page) => ({ slug: page.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = comparisonBySlug.get(slug);

  if (!page) {
    return createSocialImage({
      eyebrow: "utils.sbs",
      title: "Compare file formats",
      description:
        "Plain-English format comparisons with a local tool for each job.",
      accent: "#d8f36b",
      meta: "utils.sbs",
    });
  }

  const categorySlug =
    toolBySlug.get(page.toolSlugs[0] ?? "")?.category ?? "image";
  const theme = categoryTheme(categorySlug);

  return createSocialImage({
    eyebrow: "Format comparison",
    title: `${page.a.name} vs ${page.b.name}`,
    description: page.verdict,
    accent: theme.tile,
    meta: "utils.sbs · compare",
    activeCategory: categorySlug,
  });
}

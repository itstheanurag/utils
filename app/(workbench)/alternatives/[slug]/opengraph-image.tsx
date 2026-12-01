import { alternativeBySlug, alternativePages } from "@/lib/seo/seo-pages";
import { categoryTheme } from "@/lib/site/category-theme";
import { createSocialImage, ogContentType, ogSize } from "@/lib/og";

export const alt = "utils.sbs alternatives";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";
export const dynamic = "force-static";

export function generateStaticParams() {
  return alternativePages.map((page) => ({ slug: page.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = alternativeBySlug.get(slug);

  if (!page) {
    return createSocialImage({
      eyebrow: "utils.sbs",
      title: "Free alternatives",
      description:
        "Honest alternatives to popular tools, with free-tier limits and privacy notes.",
      accent: "#d8f36b",
      meta: "utils.sbs",
    });
  }

  const categorySlug = page.competitor.categorySlugs[0] ?? "utility";
  const theme = categoryTheme(categorySlug);

  return createSocialImage({
    eyebrow: "Alternatives",
    title: `Free alternatives to ${page.competitor.name}`,
    description: page.intro,
    accent: theme.tile,
    meta: `${page.alternatives.length} options compared · utils.sbs`,
    activeCategory: categorySlug,
  });
}

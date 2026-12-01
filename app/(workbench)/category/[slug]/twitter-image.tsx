import { categories, categoryBySlug, toolsInCategory } from "@/lib/registry";
import { createSocialImage, ogContentType, ogSize } from "@/lib/og";

export const alt = "utils.sbs category";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";
export const dynamic = "force-static";

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = categoryBySlug.get(slug);

  if (!category) {
    return createSocialImage({
      eyebrow: "utils.sbs",
      title: "Tools for the small jobs in between.",
      description: "Free browser-based tools with no uploads and no accounts.",
      accent: "#d8f36b",
      meta: "utils.sbs",
    });
  }

  const count = toolsInCategory(slug).length;

  return createSocialImage({
    eyebrow: `${category.name} shelf`,
    title: `${category.name} tools`,
    description: `${category.tagline}. ${count} free browser-based tools that run locally in your browser.`,
    accent: category.accent,
    meta: `${count} tools · utils.sbs`,
    activeCategory: slug,
  });
}

import { categoryBySlug, toolsInCategory } from "@/lib/registry";
import { createSocialImage, ogContentType, ogSize } from "@/lib/og";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [...categoryBySlug.keys()].map((slug) => ({ slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const category = categoryBySlug.get(slug);

  if (!category) {
    return new Response("Category not found", { status: 404 });
  }

  const count = toolsInCategory(slug).length;

  const image = await createSocialImage({
    eyebrow: `${category.name} shelf`,
    title: `${category.name} tools`,
    description: `${category.tagline}. ${count} free browser-based tools that run locally in your browser.`,
    accent: category.accent,
    meta: `${count} tools · utils.sbs`,
    activeCategory: slug,
  });

  return new Response(image.body, {
    headers: {
      "Content-Type": ogContentType,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "Content-Disposition": `inline; filename="${slug}-${ogSize.width}x${ogSize.height}.png"`,
    },
  });
}

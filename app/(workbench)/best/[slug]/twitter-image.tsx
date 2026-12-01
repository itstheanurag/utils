import { bestBySlug, bestPages } from "@/lib/seo/seo-pages";
import { createSocialImage, ogContentType, ogSize } from "@/lib/og";

export const alt = "utils.sbs best tools";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";
export const dynamic = "force-static";

export function generateStaticParams() {
  return bestPages.map((page) => ({ slug: page.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = bestBySlug.get(slug);

  if (!page) {
    return createSocialImage({
      eyebrow: "utils.sbs",
      title: "Best free tools, tested",
      description:
        "Roundups with a published scoring method and honest trade-offs.",
      accent: "#d8f36b",
      meta: "utils.sbs",
    });
  }

  return createSocialImage({
    eyebrow: "Best tools",
    title: page.title,
    description: page.intro,
    accent: "#d8f36b",
    meta: `${page.items.length} tools compared · utils.sbs`,
  });
}

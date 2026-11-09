import { categoryBySlug } from "@/lib/registry";
import { categoryTheme } from "@/lib/category-theme";
import { createSocialImage, ogContentType, ogSize } from "@/lib/og";
import type { StudioKind } from "@/lib/studio-router";

export const alt = "utils.sbs studio";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";

const STUDIOS: Record<
  StudioKind,
  { title: string; description: string; category: string }
> = {
  images: {
    title: "Image Studio",
    description:
      "Crop, resize, retouch, convert and export images in one local browser workspace.",
    category: "image",
  },
  video: {
    title: "Video Studio",
    description:
      "Trim, compress, convert and capture video in one local browser workspace.",
    category: "video",
  },
  pdf: {
    title: "PDF Studio",
    description:
      "Organize, annotate, sign and convert PDF pages in one local browser workspace.",
    category: "pdf",
  },
};

export default async function Image({
  params,
}: {
  params: Promise<{ kind: string }>;
}) {
  const { kind } = await params;
  const studio = STUDIOS[kind as StudioKind];

  if (!studio) {
    return createSocialImage({
      eyebrow: "utils.sbs",
      title: "Studios for bigger jobs.",
      description:
        "Full-page browser workspaces for images, video and PDFs. No uploads, no accounts.",
      accent: "#d8f36b",
      meta: "utils.sbs studios",
    });
  }

  const category = categoryBySlug.get(studio.category);
  const theme = categoryTheme(studio.category);

  return createSocialImage({
    eyebrow: "Studio",
    title: studio.title,
    description: studio.description,
    accent: category?.accent ?? theme.tile,
    meta: "Full-page editor · utils.sbs",
    activeCategory: studio.category,
  });
}

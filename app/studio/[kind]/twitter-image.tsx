import { categoryBySlug } from "@/lib/registry";
import { categoryTheme } from "@/lib/site/category-theme";
import { createSocialImage, ogContentType, ogSize } from "@/lib/og";
import { STUDIO_KINDS, type StudioKind } from "@/lib/site/studio-router";

export const alt = "utils.sbs studio";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";
export const dynamic = "force-static";

export function generateStaticParams() {
  return STUDIO_KINDS.map((kind) => ({ kind }));
}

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
  screenshots: {
    title: "Screenshot Studio",
    description:
      "Capture, annotate, frame and export screenshots in one local browser workspace.",
    category: "photo",
  },
  audio: {
    title: "Audio Studio",
    description:
      "Trim, clean, process and export audio in one local browser workspace.",
    category: "audio",
  },
  presentations: {
    title: "Presentation Studio",
    description:
      "Build, edit and present slide decks in one local browser workspace.",
    category: "docs",
  },
  social: {
    title: "Social Studio",
    description:
      "Create social posts, carousels, thumbnails and captions in one local browser workspace.",
    category: "social",
  },
  data: {
    title: "Data Studio",
    description:
      "Import, clean, generate, chart and export tabular data in one local browser workspace.",
    category: "data",
  },
  code: {
    title: "Code Studio",
    description:
      "Write code and export polished, syntax-highlighted images in one local browser workspace.",
    category: "json",
  },
  subtitles: {
    title: "Subtitle Studio",
    description:
      "Edit SRT and VTT captions against your media in one local browser workspace.",
    category: "subtitle",
  },
  mockups: {
    title: "Mockup Studio",
    description:
      "Frame screenshots and artwork in device, browser and print scenes in one local browser workspace.",
    category: "mockup",
  },
  batch: {
    title: "Batch Studio",
    description:
      "Convert, compress and resize many images in one local browser workspace.",
    category: "image",
  },
  design: {
    title: "Design Studio",
    description:
      "Build palettes, gradients, typography and design tokens in one local browser workspace.",
    category: "color",
  },
  api: {
    title: "API Studio",
    description:
      "Build HTTP requests and inspect responses in one local browser workspace.",
    category: "developer",
  },
  seo: {
    title: "SEO Studio",
    description:
      "Draft metadata, schema and content briefs in one local browser workspace.",
    category: "seo",
  },
  documents: {
    title: "Document Studio",
    description:
      "Write Markdown documents and export PDF or HTML in one local browser workspace.",
    category: "docs",
  },
  print: {
    title: "Print Studio",
    description:
      "Design posters, cards and labels with print-ready exports in one local browser workspace.",
    category: "image",
  },
  ebooks: {
    title: "Ebook Studio",
    description:
      "Write chapters and export EPUB, PDF or HTML in one local browser workspace.",
    category: "docs",
  },
  whiteboard: {
    title: "Whiteboard Studio",
    description:
      "Sketch notes, flows and diagrams on a local canvas in one browser workspace.",
    category: "docs",
  },
  capture: {
    title: "Capture Studio",
    description:
      "Record a screen, camera or microphone in one local browser workspace.",
    category: "video",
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

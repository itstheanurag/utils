import type { Tool } from "@/lib/registry";

export type StudioKind = "images" | "video" | "pdf";

export const STUDIO_KINDS: StudioKind[] = ["images", "video", "pdf"];

export const DEFAULT_STUDIO_ACTION: Record<StudioKind, string> = {
  images: "crop",
  video: "trim",
  pdf: "reorder",
};

// Tools that do not start from an existing single asset keep their dedicated UI.
const IMAGE_LEGACY_OPS = new Set(["color-picker", "from-base64", "collage"]);
const VIDEO_LEGACY_OPS = new Set(["record", "screen-record", "slideshow"]);
const PDF_LEGACY_OPS = new Set(["images-to-pdf", "text-to-pdf", "from-base64"]);

export function studioKindForCategory(slug: string): StudioKind | null {
  if (slug === "image" || slug === "photo") return "images";
  if (slug === "video") return "video";
  if (slug === "pdf") return "pdf";
  return null;
}

export function studioKindForTool(tool: Tool): StudioKind | null {
  return studioKindForCategory(tool.category);
}

export function usesStudio(tool: Tool): boolean {
  const kind = studioKindForTool(tool);
  if (!kind) return false;
  if (kind === "images") return !IMAGE_LEGACY_OPS.has(tool.op);
  if (kind === "video") return !VIDEO_LEGACY_OPS.has(tool.op);
  return !PDF_LEGACY_OPS.has(tool.op);
}

export function studioToolFor(kind: StudioKind, action?: string): Tool {
  const op = action || DEFAULT_STUDIO_ACTION[kind];
  if (kind === "images") {
    return {
      slug: "studio-images",
      name: "Image Studio",
      description:
        "Crop, resize, retouch, convert and export images in one browser editor.",
      category: "image",
      ui: "image",
      op,
      keywords: ["image editor", "crop", "resize", "filter"],
    };
  }
  if (kind === "video") {
    return {
      slug: "studio-video",
      name: "Video Studio",
      description:
        "Trim, compress, convert and capture video in one browser editor.",
      category: "video",
      ui: "video",
      op,
      keywords: ["video editor", "trim", "compress", "gif"],
    };
  }
  return {
    slug: "studio-pdf",
    name: "PDF Studio",
    description:
      "Organize, annotate, sign and convert PDF pages in one browser editor.",
    category: "pdf",
    ui: "pdf",
    op,
    keywords: ["pdf editor", "reorder", "rotate", "merge"],
  };
}

export function studioPathForTool(tool: Tool): string | null {
  const kind = studioKindForTool(tool);
  if (!kind) return null;
  return `/studio/${kind}?action=${encodeURIComponent(tool.op)}`;
}

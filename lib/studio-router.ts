import type { Tool } from "@/lib/registry";

export type StudioKind = "images" | "screenshots" | "audio" | "video" | "pdf" | "presentations" | "social" | "data" | "code" | "subtitles" | "mockups" | "batch" | "design" | "api" | "seo" | "documents" | "print" | "ebooks" | "whiteboard" | "capture";

export const STUDIO_KINDS: StudioKind[] = [
  "images",
  "screenshots",
  "audio",
  "video",
  "pdf",
  "presentations",
  "social",
  "data",
  "code",
  "subtitles",
  "mockups",
  "batch",
  "design",
  "api",
  "seo",
  "documents",
  "print",
  "ebooks",
  "whiteboard",
  "capture",
];

export const DEFAULT_STUDIO_ACTION: Record<StudioKind, string> = {
  images: "crop",
  screenshots: "annotate",
  audio: "trim",
  video: "trim",
  pdf: "reorder",
  presentations: "edit",
  social: "edit",
  data: "edit",
  code: "edit",
  subtitles: "edit",
  mockups: "render",
  batch: "compress",
  design: "tokens",
  api: "request",
  seo: "brief",
  documents: "write",
  print: "poster",
  ebooks: "write",
  whiteboard: "draw",
  capture: "record",
};

// Tools that do not start from an existing single asset keep their dedicated UI.
const IMAGE_LEGACY_OPS = new Set(["color-picker", "from-base64", "collage"]);
const VIDEO_LEGACY_OPS = new Set(["record", "screen-record", "slideshow"]);
const PDF_LEGACY_OPS = new Set(["images-to-pdf", "text-to-pdf", "from-base64"]);

export function studioKindForCategory(slug: string): StudioKind | null {
  if (slug === "image" || slug === "photo") return "images";
  if (slug === "audio") return "audio";
  if (slug === "video") return "video";
  if (slug === "pdf") return "pdf";
  if (slug === "data") return "data";
  if (slug === "subtitle") return "subtitles";
  if (slug === "mockup") return "mockups";
  if (slug === "seo") return "seo";
  if (slug === "docs") return "documents";
  if (slug === "color") return "design";
  return null;
}

export function studioKindForTool(tool: Tool): StudioKind | null {
  return studioKindForCategory(tool.category);
}

export function usesStudio(tool: Tool): boolean {
  const kind = studioKindForTool(tool);
  if (!kind) return false;
  if (kind === "images") return !IMAGE_LEGACY_OPS.has(tool.op);
  if (kind === "audio") return true;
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
  if (kind === "screenshots") {
    return {
      slug: "studio-screenshots",
      name: "Screenshot Studio",
      description:
        "Capture, annotate, frame and export screenshots in one browser editor.",
      category: "photo",
      ui: "image",
      op,
      keywords: ["screenshot editor", "annotate", "mockup", "capture"],
    };
  }
  if (kind === "audio") {
    return {
      slug: "studio-audio",
      name: "Audio Studio",
      description:
        "Trim, clean, process and export audio in one browser editor.",
      category: "audio",
      ui: "audio",
      op,
      keywords: ["audio editor", "noise reduction", "trim", "normalize"],
    };
  }
  if (kind === "presentations") {
    return {
      slug: "studio-presentations",
      name: "Presentation Studio",
      description:
        "Build, edit and present slide decks in the browser.",
      category: "docs",
      ui: "text",
      op,
      keywords: ["presentation editor", "slides", "deck", "export"],
    };
  }
  if (kind === "social") {
    return {
      slug: "studio-social",
      name: "Social Studio",
      description:
        "Create social posts, carousels, thumbnails and captions.",
      category: "social",
      ui: "image",
      op,
      keywords: ["social posts", "carousel", "thumbnail", "caption"],
    };
  }
  if (kind === "data") {
    return {
      slug: "studio-data",
      name: "Data Studio",
      description:
        "Import, clean, generate, chart and export tabular data.",
      category: "data",
      ui: "text",
      op,
      keywords: ["data editor", "csv", "chart", "generator"],
    };
  }
  if (kind === "code") {
    return {
      slug: "studio-code",
      name: "Code Studio",
      description:
        "Write code and export polished, syntax-highlighted images.",
      category: "json",
      ui: "text",
      op,
      keywords: ["code to image", "syntax highlighting", "snippet", "png"],
    };
  }
  if (kind === "subtitles") {
    return {
      slug: "studio-subtitles",
      name: "Subtitle Studio",
      description:
        "Edit SRT and VTT captions against your media in the browser.",
      category: "subtitle",
      ui: "text",
      op,
      keywords: ["subtitle editor", "srt", "vtt", "captions"],
    };
  }
  if (kind === "mockups") {
    return {
      slug: "studio-mockups",
      name: "Mockup Studio",
      description:
        "Frame screenshots and artwork in device, browser and print scenes.",
      category: "mockup",
      ui: "image",
      op,
      keywords: ["mockup generator", "device frame", "screenshot", "poster"],
    };
  }
  if (kind === "batch") {
    return {
      slug: "studio-batch",
      name: "Batch Studio",
      description:
        "Convert, compress and resize many images in one local pass.",
      category: "image",
      ui: "image",
      op,
      keywords: ["batch image", "bulk convert", "resize", "zip"],
    };
  }
  if (kind === "design") {
    return {
      slug: "studio-design",
      name: "Design Studio",
      description:
        "Build palettes, gradients, typography and design tokens.",
      category: "color",
      ui: "text",
      op,
      keywords: ["design tokens", "palette", "contrast", "tailwind"],
    };
  }
  if (kind === "api") {
    return {
      slug: "studio-api",
      name: "API Studio",
      description:
        "Build HTTP requests and inspect responses from the browser.",
      category: "developer",
      ui: "text",
      op,
      keywords: ["api client", "http", "rest", "curl"],
    };
  }
  if (kind === "seo") {
    return {
      slug: "studio-seo",
      name: "SEO Studio",
      description:
        "Draft metadata, schema and content briefs.",
      category: "seo",
      ui: "text",
      op,
      keywords: ["seo", "metadata", "schema", "content brief"],
    };
  }
  if (kind === "documents") {
    return {
      slug: "studio-documents",
      name: "Document Studio",
      description:
        "Write Markdown documents and export PDF or HTML.",
      category: "docs",
      ui: "text",
      op,
      keywords: ["document editor", "markdown", "resume", "invoice"],
    };
  }
  if (kind === "print") {
    return {
      slug: "studio-print",
      name: "Print Studio",
      description:
        "Design posters, cards and labels with print-ready exports.",
      category: "image",
      ui: "image",
      op,
      keywords: ["print", "poster", "flyer", "bleed"],
    };
  }
  if (kind === "ebooks") {
    return {
      slug: "studio-ebooks",
      name: "Ebook Studio",
      description:
        "Write chapters and export EPUB, PDF or HTML.",
      category: "docs",
      ui: "text",
      op,
      keywords: ["ebook", "epub", "chapters", "author"],
    };
  }
  if (kind === "whiteboard") {
    return {
      slug: "studio-whiteboard",
      name: "Whiteboard Studio",
      description:
        "Sketch notes, flows and diagrams on a local canvas.",
      category: "docs",
      ui: "text",
      op,
      keywords: ["whiteboard", "diagram", "flowchart", "sticky notes"],
    };
  }
  if (kind === "capture") {
    return {
      slug: "studio-capture",
      name: "Capture Studio",
      description:
        "Record a screen, camera or microphone in the browser.",
      category: "video",
      ui: "video",
      op,
      keywords: ["screen recorder", "camera", "microphone", "capture"],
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

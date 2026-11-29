export type StudioCatalogEntry = {
  name: string;
  description: string;
  icon: string;
  category: string;
  href: string;
  tagline: string;
  status?: "ready" | "building";
};

export const ALL_STUDIOS: StudioCatalogEntry[] = [
  {
    name: "Image Studio",
    description:
      "Crop, resize, retouch, convert and export images in one focused workspace.",
    icon: "Image",
    category: "image",
    href: "/studio/images",
    tagline: "Crop, resize, retouch, convert",
  },
  {
    name: "Screenshot Studio",
    description:
      "Capture, annotate, frame and export screenshots without leaving the browser.",
    icon: "Camera",
    category: "photo",
    href: "/studio/screenshots",
    tagline: "Capture, annotate, frame",
  },
  {
    name: "Video Studio",
    description:
      "Trim, crop, frame, speed, watermark and export video without leaving the browser.",
    icon: "Video",
    category: "video",
    href: "/studio/video",
    tagline: "Trim, frame, watermark, export",
  },
  {
    name: "Audio Studio",
    description:
      "Trim, clean, process and export audio in one focused workspace.",
    icon: "AudioLines",
    category: "audio",
    href: "/studio/audio",
    tagline: "Trim, clean, process, export",
  },
  {
    name: "PDF Studio",
    description:
      "Organize, annotate, sign and convert PDF pages in a single editor.",
    icon: "FileText",
    category: "pdf",
    href: "/studio/pdf",
    tagline: "Organize, annotate, sign, convert",
  },
  {
    name: "Presentation Studio",
    description:
      "Build, edit and present slide decks without leaving the browser.",
    icon: "Layers",
    category: "docs",
    href: "/studio/presentations",
    tagline: "Build, edit, present",
    status: "building",
  },
  {
    name: "Social Studio",
    description:
      "Create posts, carousels, thumbnails and captions in one workspace.",
    icon: "Share2",
    category: "social",
    href: "/studio/social",
    tagline: "Posts, carousels, captions",
  },
  {
    name: "Data Studio",
    description:
      "Import, clean, generate, chart and export tabular data in one workspace.",
    icon: "Table2",
    category: "data",
    href: "/studio/data",
    tagline: "Import, clean, chart, export",
    status: "building",
  },
  {
    name: "Subtitle Studio",
    description: "Edit SRT and VTT captions against your video or audio.",
    icon: "Captions",
    category: "subtitle",
    href: "/studio/subtitles",
    tagline: "Edit SRT and VTT cues",
  },
  {
    name: "Mockup Studio",
    description:
      "Frame screenshots and artwork in device, browser and print scenes.",
    icon: "Camera",
    category: "mockup",
    href: "/studio/mockups",
    tagline: "Device, browser & print scenes",
    status: "building",
  },
  {
    name: "Batch Studio",
    description: "Convert, compress and resize many images in one local pass.",
    icon: "Layers",
    category: "image",
    href: "/studio/batch",
    tagline: "Bulk convert, compress, resize",
    status: "building",
  },
  {
    name: "Design Studio",
    description: "Build palettes, gradients, type scales and design tokens.",
    icon: "Palette",
    category: "color",
    href: "/studio/design",
    tagline: "Palettes, type, tokens",
    status: "building",
  },
  {
    name: "API Studio",
    description: "Build HTTP requests and inspect responses from the browser.",
    icon: "Braces",
    category: "developer",
    href: "/studio/api",
    tagline: "HTTP requests & responses",
    status: "building",
  },
  {
    name: "SEO Studio",
    description: "Draft metadata, schema and content briefs in one workspace.",
    icon: "Search",
    category: "seo",
    href: "/studio/seo",
    tagline: "Metadata, schema, briefs",
    status: "building",
  },
  {
    name: "Document Studio",
    description: "Write Markdown documents and export PDF or HTML.",
    icon: "FilePen",
    category: "docs",
    href: "/studio/documents",
    tagline: "Write Markdown, export PDF",
    status: "building",
  },
  {
    name: "Print Studio",
    description: "Design posters, cards and labels with bleed guides.",
    icon: "Printer",
    category: "image",
    href: "/studio/print",
    tagline: "Posters, cards, bleed guides",
    status: "building",
  },
  {
    name: "Ebook Studio",
    description: "Write chapters and export EPUB, PDF or HTML.",
    icon: "BookOpen",
    category: "docs",
    href: "/studio/ebooks",
    tagline: "Chapters to EPUB or PDF",
    status: "building",
  },
  {
    name: "Whiteboard Studio",
    description: "Sketch notes, flows and diagrams on a local canvas.",
    icon: "Layers",
    category: "docs",
    href: "/studio/whiteboard",
    tagline: "Notes, flows, diagrams",
    status: "building",
  },
  {
    name: "Capture Studio",
    description: "Record a screen, camera or microphone in the browser.",
    icon: "Camera",
    category: "video",
    href: "/studio/capture",
    tagline: "Screen, camera, microphone",
    status: "building",
  },
];

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { createSocialImage } from "../lib/og";
import {
  categories,
  categoryBySlug,
  TOOL_COUNT,
  toolBySlug,
  toolsInCategory,
} from "../lib/registry";
import {
  alternativePages,
  bestPages,
  formatComparisons,
} from "../lib/seo/seo-pages";
import { categoryTheme } from "../lib/site/category-theme";
import { STUDIO_KINDS, type StudioKind } from "../lib/site/studio-router";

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

type OgJob = {
  group: "home" | "category" | "alternatives" | "best" | "compare" | "studio";
  outPath: string;
  options: Parameters<typeof createSocialImage>[0];
};

function shortDescription(text: string, maxChars = 125): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  const first =
    normalized.match(/^.*?[.!?](?:\s|$)/)?.[0]?.trim() ?? normalized;
  if (first.length <= maxChars) return first;
  const cut = first.slice(0, maxChars - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

function buildJobs(): OgJob[] {
  const jobs: OgJob[] = [];

  jobs.push({
    group: "home",
    outPath: "public/og/home.png",
    options: {
      eyebrow: "utils.sbs",
      title: "Tools for the small jobs in between.",
      description: `${TOOL_COUNT} free browser-based tools, plus studios and players in progress. No uploads, no accounts, no install.`,
      accent: "#d8f36b",
      meta: `${TOOL_COUNT} tools · studios + players in progress`,
      variant: "landing",
    },
  });

  for (const category of categories) {
    const count = toolsInCategory(category.slug).length;
    jobs.push({
      group: "category",
      outPath: `public/og/category/${category.slug}.png`,
      options: {
        eyebrow: `${category.name} shelf`,
        title: `${category.name} tools`,
        description: `${category.tagline}. ${count} free browser-based tools that run locally in your browser.`,
        accent: category.accent,
        meta: `${count} tools · utils.sbs`,
        activeCategory: category.slug,
      },
    });
  }

  for (const page of alternativePages) {
    const categorySlug = page.competitor.categorySlugs[0] ?? "utility";
    const theme = categoryTheme(categorySlug);
    jobs.push({
      group: "alternatives",
      outPath: `public/og/alternatives/${page.slug}.png`,
      options: {
        eyebrow: "Alternatives",
        title: `Free alternatives to ${page.competitor.name}`,
        description: shortDescription(page.intro),
        accent: theme.tile,
        meta: `${page.alternatives.length} options compared · utils.sbs`,
        activeCategory: categorySlug,
      },
    });
  }

  for (const page of bestPages) {
    jobs.push({
      group: "best",
      outPath: `public/og/best/${page.slug}.png`,
      options: {
        eyebrow: "Best tools",
        title: page.title,
        description: shortDescription(page.intro),
        accent: "#d8f36b",
        meta: `${page.items.length} tools compared · utils.sbs`,
      },
    });
  }

  for (const page of formatComparisons) {
    const categorySlug =
      toolBySlug.get(page.toolSlugs[0] ?? "")?.category ?? "image";
    const theme = categoryTheme(categorySlug);
    jobs.push({
      group: "compare",
      outPath: `public/og/compare/${page.slug}.png`,
      options: {
        eyebrow: "Format comparison",
        title: `${page.a.name} vs ${page.b.name}`,
        description: shortDescription(page.verdict),
        accent: theme.tile,
        meta: "utils.sbs · compare",
        activeCategory: categorySlug,
      },
    });
  }

  for (const kind of STUDIO_KINDS) {
    const studio = STUDIOS[kind];
    const category = categoryBySlug.get(studio.category);
    const theme = categoryTheme(studio.category);
    jobs.push({
      group: "studio",
      outPath: `public/og/studio/${kind}.png`,
      options: {
        eyebrow: "Studio",
        title: studio.title,
        description: studio.description,
        accent: category?.accent ?? theme.tile,
        meta: "Full-page editor · utils.sbs",
        activeCategory: studio.category,
      },
    });
  }

  return jobs;
}

async function main() {
  const onlyArg = process.argv.find((arg) => arg.startsWith("--only="));
  const groups = onlyArg
    ? new Set(onlyArg.slice("--only=".length).split(",").filter(Boolean))
    : null;
  const jobs = buildJobs().filter((job) => !groups || groups.has(job.group));
  const started = Date.now();
  console.log(`Generating ${jobs.length} static OG images...`);

  for (const job of jobs) {
    const response = await createSocialImage(job.options);
    const buffer = Buffer.from(await response.arrayBuffer());
    const target = join(process.cwd(), job.outPath);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, buffer);
  }

  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`Generated ${jobs.length} OG images in ${seconds}s.`);
}

void main();

"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { CategoryIcon } from "./icon";
import { GridFillers } from "./grid-fillers";
import { LandingCatalog, type CatalogItem } from "./landing-catalog";
import { categoryTheme } from "@/lib/site/category-theme";
import { STUDIOS_ENABLED } from "@/lib/site/studio-access";
import { cn, hexToRgba } from "@/lib/utils";

type Mode = "shelves" | "studios";

const studios = [
  {
    name: "Image Studio",
    description:
      "Crop, resize, retouch, convert and export images in one focused workspace.",
    icon: "Image",
    category: "image",
    href: "/studio/images",
  },
  {
    name: "Screenshot Studio",
    description:
      "Capture, annotate, frame and export screenshots without leaving the browser.",
    icon: "Camera",
    category: "photo",
    href: "/studio/screenshots",
  },
  {
    name: "Audio Studio",
    description:
      "Trim, clean, process and export audio in one focused workspace.",
    icon: "AudioLines",
    category: "audio",
    href: "/studio/audio",
  },
  {
    name: "Presentation Studio",
    description:
      "Build, edit and present slide decks without leaving the browser.",
    icon: "Layers",
    category: "docs",
    href: "/studio/presentations",
  },
  {
    name: "Social Studio",
    description:
      "Create posts, carousels, thumbnails and captions in one workspace.",
    icon: "Share2",
    category: "social",
    href: "/studio/social",
  },
  {
    name: "Data Studio",
    description:
      "Import, clean, generate, chart and export tabular data in one workspace.",
    icon: "Table2",
    category: "data",
    href: "/studio/data",
  },
  {
    name: "Code Studio",
    description: "Write code and export polished, syntax-highlighted images.",
    icon: "Code2",
    category: "json",
    href: "/studio/code",
  },
  {
    name: "Subtitle Studio",
    description: "Edit SRT and VTT captions against your video or audio.",
    icon: "Captions",
    category: "subtitle",
    href: "/studio/subtitles",
  },
  {
    name: "Mockup Studio",
    description:
      "Frame screenshots and artwork in device, browser and print scenes.",
    icon: "Camera",
    category: "mockup",
    href: "/studio/mockups",
  },
  {
    name: "Batch Studio",
    description: "Convert, compress and resize many images in one local pass.",
    icon: "Layers",
    category: "image",
    href: "/studio/batch",
  },
  {
    name: "Design Studio",
    description: "Build palettes, gradients, type scales and design tokens.",
    icon: "Palette",
    category: "color",
    href: "/studio/design",
  },
  {
    name: "API Studio",
    description: "Build HTTP requests and inspect responses from the browser.",
    icon: "Braces",
    category: "developer",
    href: "/studio/api",
  },
  {
    name: "SEO Studio",
    description: "Draft metadata, schema and content briefs in one workspace.",
    icon: "Search",
    category: "seo",
    href: "/studio/seo",
  },
  {
    name: "Document Studio",
    description: "Write Markdown documents and export PDF or HTML.",
    icon: "FilePen",
    category: "docs",
    href: "/studio/documents",
  },
  {
    name: "Print Studio",
    description: "Design posters, cards and labels with bleed guides.",
    icon: "Printer",
    category: "image",
    href: "/studio/print",
  },
  {
    name: "Ebook Studio",
    description: "Write chapters and export EPUB, PDF or HTML.",
    icon: "BookOpen",
    category: "docs",
    href: "/studio/ebooks",
  },
  {
    name: "Whiteboard Studio",
    description: "Sketch notes, flows and diagrams on a local canvas.",
    icon: "Layers",
    category: "docs",
    href: "/studio/whiteboard",
  },
  {
    name: "Capture Studio",
    description: "Record a screen, camera or microphone in the browser.",
    icon: "Camera",
    category: "video",
    href: "/studio/capture",
  },
  {
    name: "Video Studio",
    description:
      "Trim, compress, convert and capture video without leaving the browser.",
    icon: "Video",
    category: "video",
    href: "/studio/video",
  },
  {
    name: "PDF Studio",
    description:
      "Organize, annotate, sign and convert PDF pages in a single editor.",
    icon: "FileText",
    category: "pdf",
    href: "/studio/pdf",
  },
];

const STUDIO_TAGLINES: Record<string, string> = {
  "Image Studio": "Crop, resize, retouch, convert",
  "Screenshot Studio": "Capture, annotate, frame",
  "Audio Studio": "Trim, clean, process, export",
  "Presentation Studio": "Build, edit, present",
  "Social Studio": "Posts, carousels, captions",
  "Data Studio": "Import, clean, generate, chart",
  "Code Studio": "Write code, export images",
  "Subtitle Studio": "Edit SRT and VTT captions",
  "Mockup Studio": "Frame screenshots in scenes",
  "Batch Studio": "Process many images at once",
  "Design Studio": "Palettes, type, tokens",
  "API Studio": "Build requests, inspect responses",
  "SEO Studio": "Metadata, schema, briefs",
  "Document Studio": "Write Markdown, export PDF",
  "Print Studio": "Posters, cards, labels",
  "Ebook Studio": "Chapters to EPUB",
  "Whiteboard Studio": "Notes, shapes, arrows",
  "Capture Studio": "Screen, camera, microphone",
  "Video Studio": "Trim, compress, convert",
  "PDF Studio": "Organize, annotate, sign",
};

const tileGradient = (tile: string) =>
  `linear-gradient(145deg, color-mix(in srgb, white 20%, ${tile}) 0%, ${tile} 55%, color-mix(in srgb, black 8%, ${tile}) 100%)`;

const tileShadow = (shadow: string) =>
  `0 10px 20px -12px ${shadow}, inset 0 1px 0 rgba(255,255,255,0.5)`;

export function BrowseShelves({
  items,
  totalTools,
  categoryCount,
}: {
  items: CatalogItem[];
  totalTools: number;
  categoryCount: number;
}) {
  const [mode, setMode] = useState<Mode>("shelves");
  const reduce = useReducedMotion();
  const showStudios = STUDIOS_ENABLED && mode === "studios";

  return (
    <section id="shelf" className="scroll-mt-4">
      {/* Full-width header band */}
      <div className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mono-label text-brand">The catalogue</p>
            <h2 className="serif mt-2 text-3xl leading-none tracking-[-0.03em] sm:text-4xl">
              {showStudios ? "Open a studio" : "Browse the shelves"}
            </h2>
          </div>

          {STUDIOS_ENABLED && (
            <div
              className="depth-inset inline-flex w-fit shrink-0 items-center rounded-lg border border-dashed border-ink/25 bg-white p-0.5"
              role="tablist"
              aria-label="Catalogue view"
            >
              {(
                [
                  ["shelves", "Shelves"],
                  ["studios", "Studios"],
                ] as const
              ).map(([value, label]) => {
                const active = mode === value;
                return (
                  <motion.button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(value)}
                    whileHover={reduce ? undefined : { scale: 1.03 }}
                    whileTap={reduce ? undefined : { scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className={cn(
                      "relative rounded-md px-3.5 py-1.5 text-[11px] font-medium transition-colors",
                      active ? "text-paper" : "text-muted hover:text-ink",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="catalogue-mode"
                        aria-hidden="true"
                        className="depth-ink absolute inset-0 rounded-md bg-ink"
                        transition={
                          reduce
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 38 }
                        }
                      />
                    )}
                    <span className="relative">{label}</span>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>

        <p className="mt-3 max-w-xl text-[12px] leading-relaxed text-muted">
          {showStudios
            ? "Bigger jobs get a full-page workspace. Pick a studio to open its editor outside this catalogue."
            : "Every shelf is a self-contained set of tools, sorted by the job rather than the file type."}
        </p>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {!showStudios ? (
          <motion.div
            key="shelves"
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <LandingCatalog
              items={items}
              totalTools={totalTools}
              categoryCount={categoryCount}
            />
          </motion.div>
        ) : (
          <motion.div
            key="studios"
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="collapsed-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {studios.map((studio) => {
                const theme = categoryTheme(studio.category);

                return (
                  <motion.div
                    key={studio.name}
                    initial="rest"
                    animate="rest"
                    whileHover={reduce ? undefined : "hover"}
                    whileTap={reduce ? undefined : { scale: 0.995 }}
                    variants={{ rest: { y: 0 }, hover: { y: 0 } }}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="h-full"
                  >
                    <Link
                      href={studio.href}
                      className="group flex h-full w-full items-start gap-3 bg-white p-4 transition-colors duration-200 hover:bg-paper-2/50"
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${hexToRgba(theme.tile, 0.11)} 0%, rgba(255,255,255,0) 54%, ${hexToRgba(theme.tile, 0.05)} 100%)`,
                      }}
                    >
                      <motion.span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                        style={{
                          background: tileGradient(theme.tile),
                          boxShadow: tileShadow(theme.shadow),
                        }}
                        variants={{
                          rest: { rotate: 0, scale: 1 },
                          hover: { rotate: -6, scale: 1.07 },
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 18,
                        }}
                      >
                        <CategoryIcon name={studio.icon} className="h-5 w-5" />
                      </motion.span>

                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="text-[13.5px] font-semibold tracking-[-0.02em]">
                            {studio.name}
                          </span>
                          <span className="mono-label text-[8px] text-muted/60">
                            Studio
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[11.5px] text-muted">
                          {STUDIO_TAGLINES[studio.name] ??
                            "Local-first workspace"}
                        </span>
                        <span className="mt-1 line-clamp-2 block text-[10.5px] leading-relaxed text-ink/45">
                          {studio.description}
                        </span>
                      </span>

                      <motion.span
                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-dashed border-ink/30 bg-paper text-ink"
                        variants={{
                          rest: {
                            rotate: 0,
                            borderColor: "rgba(28,24,19,0.3)",
                          },
                          hover: {
                            rotate: 45,
                            borderColor: "rgba(28,24,19,0.6)",
                          },
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 20,
                        }}
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </motion.span>
                    </Link>
                  </motion.div>
                );
              })}
              <GridFillers count={studios.length} />
            </div>

            <p className="border-t border-dashed border-ink/15 px-5 py-3 text-[10.5px] text-muted/70 sm:px-8 lg:px-10">
              {studios.length} studios · every edit and export stays in the
              browser.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

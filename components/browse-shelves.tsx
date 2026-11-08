"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { CategoryIcon } from "./icon";
import { LandingCatalog, type CatalogItem } from "./landing-catalog";
import { categoryTheme } from "@/lib/category-theme";
import { cn } from "@/lib/utils";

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

  return (
    <section id="shelf" className="scroll-mt-4 px-5 py-9 sm:px-8 lg:px-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mono-label text-brand">The catalogue</p>
          <h2 className="serif mt-2 text-3xl leading-none tracking-[-0.03em] sm:text-4xl">
            {mode === "shelves" ? "Browse the shelves" : "Open a studio"}
          </h2>
        </div>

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
      </div>

      <div className="mt-6">
        <AnimatePresence mode="wait" initial={false}>
          {mode === "shelves" ? (
            <motion.div
              key="shelves"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <p className="mb-4 max-w-xs text-[12px] leading-relaxed text-muted">
                Every shelf is a self-contained set of tools, sorted by the job
                rather than the file type.
              </p>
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
              <p className="max-w-md text-[12px] leading-relaxed text-muted">
                Bigger jobs get a full-page workspace. Pick a studio to open its
                editor outside this catalogue.
              </p>

              <ul className="mt-4 space-y-2.5">
                {studios.map((studio) => {
                  const theme = categoryTheme(studio.category);

                  return (
                    <li key={studio.name}>
                      <Link
                        href={studio.href}
                        className="depth-card depth-card-hover group flex items-center gap-4 rounded-xl border border-dashed border-ink/25 bg-white p-4 transition-colors hover:border-ink/50 hover:bg-paper-2/40"
                      >
                        <span
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white"
                          style={{
                            background: tileGradient(theme.tile),
                            boxShadow: tileShadow(theme.shadow),
                          }}
                        >
                          <CategoryIcon
                            name={studio.icon}
                            className="h-5 w-5"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline gap-2">
                            <span className="text-[14px] font-semibold tracking-[-0.02em]">
                              {studio.name}
                            </span>
                            <span className="mono-label text-[9px] text-muted/60">
                              Studio
                            </span>
                          </span>
                          <span className="mt-0.5 block text-[12px] leading-relaxed text-muted">
                            {studio.description}
                          </span>
                        </span>
                        <span className="depth-raised flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-dashed border-ink/30 bg-paper text-ink">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-4 text-[11px] text-muted/70">
                Audio and more studios are on the way.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { CategoryWheel, type WheelShelf } from "@/components/landing/category-wheel";
import { PartnerShelf } from "@/components/partner-shelf";
import { GridFillers } from "@/components/grid-fillers";
import { partners } from "@/lib/site/partners";
import { categoryTheme } from "@/lib/site/category-theme";
import { toolCardBackground } from "@/lib/site/tool-tint";
import {
  CATEGORY_COUNT,
  TOOL_COUNT,
  categories,
  categoryBySlug,
  featuredTools,
  toolsInCategory,
} from "@/lib/registry";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const shelves: WheelShelf[] = categories.map((category) => ({
  slug: category.slug,
  name: category.name,
  tagline: category.tagline,
  description: category.description,
  icon: category.icon,
  count: toolsInCategory(category.slug).length,
  theme: categoryTheme(category.slug),
  tools: toolsInCategory(category.slug)
    .slice(0, 8)
    .map((tool) => ({ slug: tool.slug, name: tool.name })),
}));

const popular = featuredTools.slice(0, 9).map((tool) => ({
  slug: tool.slug,
  name: tool.name,
  category: tool.category,
  categoryName: categoryBySlug.get(tool.category)?.name ?? tool.category,
  icon: categoryBySlug.get(tool.category)?.icon ?? "Sparkles",
  theme: categoryTheme(tool.category),
}));

export default function HomePage() {
  return (
    <>
      <h1 className="sr-only">
        Free local-first online tools for images, PDFs, video, audio, text,
        code and everyday small jobs
      </h1>

      <CategoryWheel shelves={shelves} />

      <section id="popular" className="scroll-mt-4">
        <div className="px-5 py-6 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="mono-label text-brand">Popular right now</p>
              <h2 className="serif mt-2 text-3xl leading-none tracking-[-0.03em] sm:text-4xl">
                The top shelf
              </h2>
            </div>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-brand"
            >
              See all {TOOL_COUNT} tools
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="collapsed-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((tool, index) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="group flex h-full w-full items-start gap-3 bg-white p-4 transition-colors duration-200 hover:bg-paper-2/50"
              style={{
                backgroundImage: toolCardBackground(tool.theme, index),
              }}
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                style={{
                  background: `linear-gradient(145deg, color-mix(in srgb, white 20%, ${tool.theme.tile}) 0%, ${tool.theme.tile} 55%, color-mix(in srgb, black 8%, ${tool.theme.tile}) 100%)`,
                  boxShadow: `0 10px 20px -12px ${tool.theme.shadow}, inset 0 1px 0 rgba(255,255,255,0.4)`,
                }}
              >
                <CategoryIcon name={tool.icon} className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-medium">
                  {tool.name}
                </span>
                <span className="mt-0.5 block text-[10.5px] text-muted">
                  {tool.categoryName}
                </span>
              </span>
              <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
            </Link>
          ))}
          <GridFillers count={popular.length} />
        </div>
      </section>

      <PartnerShelf partners={partners} />

      <footer className="px-5 py-6 text-center text-[11px] text-muted sm:px-8 lg:px-10">
        {TOOL_COUNT} tools across {CATEGORY_COUNT} shelves. Every file stays on
        your device.
      </footer>
    </>
  );
}

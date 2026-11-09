import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { BrowseShelves } from "@/components/browse-shelves";
import { GridFillers } from "@/components/grid-fillers";
import { PartnerShelf } from "@/components/partner-shelf";
import { partners } from "@/lib/partners";
import type { CatalogItem } from "@/components/landing-catalog";
import { categoryTheme } from "@/lib/category-theme";
import { hexToRgba } from "@/lib/utils";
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

const catalog: CatalogItem[] = categories.map((category) => ({
  slug: category.slug,
  name: category.name,
  tagline: category.tagline,
  description: category.description,
  icon: category.icon,
  count: toolsInCategory(category.slug).length,
  theme: categoryTheme(category.slug),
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
      <section className="border-b border-dashed border-ink/20 px-5 py-8 text-center sm:px-8 lg:px-12 lg:py-10">
        <div className="fade-up mx-auto max-w-2xl">
          <div className="depth-raised inline-flex items-center gap-2 rounded-lg border border-dashed border-ink/25 bg-white px-3 py-1.5 text-[11px] font-medium text-muted">
            <Sparkles className="h-3.5 w-3.5 text-brand" />
            {TOOL_COUNT} tools · {CATEGORY_COUNT} shelves
          </div>

          <h1 className="serif mt-4 text-[clamp(2.6rem,5.4vw,4.2rem)] leading-[0.9] tracking-[-0.045em]">
            Tools for the <span className="italic text-brand">small jobs</span>{" "}
            in between.
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-[13.5px] leading-relaxed text-muted sm:text-[14px]">
            Local-first utilities that open instantly. No sign-in, no uploads
            and no install.
          </p>
        </div>
      </section>

      <PartnerShelf partners={partners} />

      <BrowseShelves
        items={catalog}
        totalTools={TOOL_COUNT}
        categoryCount={CATEGORY_COUNT}
      />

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
          {popular.map((tool) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="group flex h-full w-full items-start gap-3 bg-white p-4 transition-colors duration-200 hover:bg-paper-2/50"
              style={{
                backgroundImage: `linear-gradient(135deg, ${hexToRgba(tool.theme.tile, 0.11)} 0%, rgba(255,255,255,0) 54%, ${hexToRgba(tool.theme.tile, 0.05)} 100%)`,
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
    </>
  );
}

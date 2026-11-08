import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { SearchButton } from "@/components/search";
import { HoverLift } from "@/components/hover-lift";
import { BrowseShelves } from "@/components/browse-shelves";
import type { CatalogItem } from "@/components/landing-catalog";
import { categoryTheme } from "@/lib/category-theme";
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

const popular = featuredTools.slice(0, 8).map((tool) => ({
  slug: tool.slug,
  name: tool.name,
  category: tool.category,
  categoryName: categoryBySlug.get(tool.category)?.name ?? tool.category,
  icon: categoryBySlug.get(tool.category)?.icon ?? "Sparkles",
  theme: categoryTheme(tool.category),
}));

const heroShelves = catalog.slice(0, 5);

export default function HomePage() {
  return (
    <>
      <section className="border-b border-dashed border-ink/20 px-5 py-12 text-center sm:px-8 lg:px-12 lg:py-16">
        <div className="fade-up mx-auto max-w-2xl">
          <div className="depth-raised inline-flex items-center gap-2 rounded-lg border border-dashed border-ink/25 bg-white px-3 py-1.5 text-[11px] font-medium text-muted">
            <Sparkles className="h-3.5 w-3.5 text-brand" />
            {TOOL_COUNT} tools · {CATEGORY_COUNT} shelves
          </div>

          <h1 className="serif mt-5 text-[clamp(2.8rem,6vw,4.8rem)] leading-[0.9] tracking-[-0.045em]">
            Tools for the <span className="italic text-brand">small jobs</span>{" "}
            in between.
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-[14px] leading-relaxed text-muted sm:text-[15px]">
            A catalog of utilities that open instantly and never ask you to
            sign in. Pick a shelf, finish the task, close the tab.
          </p>

          <div className="mx-auto mt-7 w-full max-w-xl">
            <SearchButton variant="hero" square />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
            {heroShelves.map((item) => (
              <HoverLift key={item.slug} distance={2}>
                <Link
                  href={`/category/${item.slug}`}
                  className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-dashed border-ink/25 bg-white px-2.5 py-1.5 text-[11px] text-muted transition-colors hover:border-ink/50 hover:text-ink"
                >
                  <span
                    className="flex h-4 w-4 items-center justify-center rounded-[4px]"
                    style={{
                      background: `linear-gradient(145deg, color-mix(in srgb, white 20%, ${item.theme.tile}) 0%, ${item.theme.tile} 100%)`,
                    }}
                  >
                    <CategoryIcon
                      name={item.icon}
                      className="h-2.5 w-2.5 text-white"
                    />
                  </span>
                  {item.name}
                </Link>
              </HoverLift>
            ))}
            <Link
              href="/categories"
              className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] font-semibold text-brand hover:text-brand-deep"
            >
              All shelves <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <dl className="mx-auto mt-9 grid max-w-md grid-cols-3 divide-x divide-dashed divide-ink/20 border-y border-dashed border-ink/20 py-3">
            <Stat label="Processing" value="On device" />
            <Stat label="Uploads" value="Zero" />
            <Stat label="Price" value="Free" />
          </dl>
        </div>
      </section>

      <BrowseShelves
        items={catalog}
        totalTools={TOOL_COUNT}
        categoryCount={CATEGORY_COUNT}
      />

      <section
        id="popular"
        className="scroll-mt-4 border-t border-dashed border-ink/20 px-5 py-9 sm:px-8 lg:px-10"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="mono-label text-brand">Popular right now</p>
            <h2 className="serif mt-2 text-3xl leading-none tracking-[-0.03em] sm:text-4xl">
              The top shelf
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-brand"
          >
            See all {CATEGORY_COUNT} shelves
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {popular.map((tool, index) => (
            <HoverLift key={tool.slug}>
              <Link
                href={`/tools/${tool.slug}`}
                className="depth-card depth-card-hover group flex w-full items-center gap-4 rounded-xl border border-dashed border-ink/25 bg-white p-4 transition-colors duration-200 hover:border-ink/50 hover:bg-paper-2/40"
              >
                <span className="w-5 shrink-0 font-mono text-[10px] text-muted/50">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white"
                  style={{
                    background: `linear-gradient(145deg, color-mix(in srgb, white 20%, ${tool.theme.tile}) 0%, ${tool.theme.tile} 55%, color-mix(in srgb, black 8%, ${tool.theme.tile}) 100%)`,
                    boxShadow: `0 10px 20px -12px ${tool.theme.shadow}, inset 0 1px 0 rgba(255,255,255,0.4)`,
                  }}
                >
                  <CategoryIcon name={tool.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium">
                    {tool.name}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    {tool.categoryName}
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted/40 transition group-hover:text-ink" />
              </Link>
            </HoverLift>
          ))}
        </div>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-2 text-center">
      <dt className="mono-label text-[9px] text-muted/60">{label}</dt>
      <dd className="mt-1 text-[13px] font-semibold tracking-[-0.01em]">
        {value}
      </dd>
    </div>
  );
}

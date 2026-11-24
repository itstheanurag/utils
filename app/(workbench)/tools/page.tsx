import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { GridFillers } from "@/components/grid-fillers";
import { categories, tools, toolsInCategory, TOOL_COUNT } from "@/lib/registry";
import { categoryTheme } from "@/lib/site/category-theme";
import { toolCardBackground } from "@/lib/site/tool-tint";
import { canonicalToolSlug } from "@/lib/seo/seo-canonical";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const metadata: Metadata = {
  title: "All tools — the complete browser tool index",
  description: `Browse all ${TOOL_COUNT} free browser-based tools on utils.sbs, grouped by category. No accounts, no uploads, no install.`,
  alternates: { canonical: "/tools" },
  openGraph: {
    type: "website",
    title: "All tools · utils.sbs",
    description: `${TOOL_COUNT} free browser tools across ${categories.length} categories.`,
    url: `${BASE}/tools`,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "All tools",
  url: `${BASE}/tools`,
  description: `The complete index of ${TOOL_COUNT} browser-based tools on utils.sbs.`,
  isPartOf: { "@id": `${BASE}#website` },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: tools.length,
    itemListElement: tools.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      description: tool.description,
      url: `${BASE}/tools/${canonicalToolSlug(tool.slug)}`,
    })),
  },
};

export default function AllToolsPage() {
  return (
    <article className="fade-up">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="relative overflow-hidden border-b border-dashed border-ink/20 px-5 py-8 sm:px-8 lg:px-10">
        <div
          className="absolute -right-24 -top-28 h-72 w-72 rounded-full opacity-25 blur-[80px]"
          style={{ background: "#d8f36b" }}
          aria-hidden="true"
        />
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[11px] text-muted"
        >
          <Link href="/" className="hover:text-ink">
            Home
          </Link>
          <span className="text-muted/30">/</span>
          <span className="text-ink">All tools</span>
        </nav>

        <div className="relative mt-5">
          <p className="mono-label text-brand">The complete index</p>
          <h1 className="serif mt-2 text-5xl leading-[0.9] tracking-[-0.04em] sm:text-6xl">
            Every tool, one page.
          </h1>
          <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted">
            {TOOL_COUNT} free browser-based utilities across {categories.length}{" "}
            categories. Each tool has its own page with a working workspace, an
            explanation of how it works, inputs, and FAQs.
          </p>
          <p className="mt-3 text-[12px] text-muted/80">
            Every tool runs locally when the browser allows it. No account, no
            install, no file uploads.
          </p>
        </div>
      </header>

      <nav
        aria-label="Jump to a category"
        className="border-b border-dashed border-ink/20 px-5 py-3.5 sm:px-8 sm:py-4 lg:px-10"
      >
        <div className="hide-scrollbar -mx-5 flex flex-nowrap gap-1.5 overflow-x-auto px-5 snap-x sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {categories.map((category) => (
            <a
              key={category.slug}
              href={`#category-${category.slug}`}
              className="depth-raised inline-flex min-h-[36px] shrink-0 snap-start items-center gap-1.5 rounded-lg border border-dashed border-ink/20 bg-white px-2.5 py-1.5 text-[11.5px] text-muted transition-[border-color,color,transform] duration-150 hover:border-ink/40 hover:text-ink active:scale-[0.97] sm:min-h-0 sm:text-[11px]"
            >
              <CategoryIcon name={category.icon} className="h-3 w-3" />
              {category.name}
              <span className="font-mono text-[9.5px] tabular-nums text-muted/75">
                {toolsInCategory(category.slug).length}
              </span>
            </a>
          ))}
        </div>
      </nav>

      {categories.map((category) => {
        const items = toolsInCategory(category.slug);
        const theme = categoryTheme(category.slug);

        return (
          <section
            key={category.slug}
            id={`category-${category.slug}`}
            aria-labelledby={`heading-${category.slug}`}
            className="scroll-mt-16 border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:scroll-mt-4 lg:px-10"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                  style={{
                    background: `linear-gradient(145deg, color-mix(in srgb, white 20%, ${theme.tile}) 0%, ${theme.tile} 100%)`,
                    boxShadow: `0 10px 20px -12px ${theme.shadow}`,
                  }}
                >
                  <CategoryIcon name={category.icon} className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id={`heading-${category.slug}`}
                    className="serif text-2xl leading-none tracking-[-0.03em]"
                  >
                    {category.name}
                  </h2>
                  <p className="mt-1 font-mono text-[10.5px] tabular-nums text-muted">
                    {items.length} tools
                  </p>
                </div>
              </div>
              <Link
                href={`/category/${category.slug}`}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-[12px] font-medium text-muted transition-colors hover:text-ink sm:min-h-0 sm:text-[11.5px]"
              >
                View {category.name.toLowerCase()} shelf
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <ul className="mt-4 grid list-none grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-3">
              {items.map((tool, index) => (
                <li key={tool.slug} className="min-w-0">
                  <Link
                    href={`/tools/${canonicalToolSlug(tool.slug)}`}
                    className="depth-card depth-card-hover group flex h-full w-full items-start gap-3.5 rounded-xl border border-ink/10 bg-white p-3.5 transition-[border-color,transform] duration-150 hover:border-ink/25 active:scale-[0.99] sm:p-4"
                    style={{
                      backgroundImage: toolCardBackground(theme, index),
                    }}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white transition-transform duration-150 group-hover:-rotate-3"
                      style={{
                        background: `linear-gradient(145deg, color-mix(in srgb, white 20%, ${theme.tile}) 0%, ${theme.tile} 55%, color-mix(in srgb, black 8%, ${theme.tile}) 100%)`,
                        boxShadow: `0 8px 16px -12px ${theme.shadow}`,
                      }}
                    >
                      <CategoryIcon
                        name={category.icon}
                        className="h-4 w-4"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-baseline gap-1.5">
                          <span className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-ink group-hover:text-brand">
                            {tool.name}
                          </span>
                          {tool.badge && (
                            <span className="shrink-0 rounded-full bg-paper-2 px-1.5 py-px font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted">
                              {tool.badge}
                            </span>
                          )}
                        </span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-muted/60 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand"
                        />
                      </span>
                      <span className="mt-1 line-clamp-2 block text-[12px] leading-relaxed text-muted">
                        {tool.description}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <aside className="px-5 py-8 sm:px-8 lg:px-10">
        <div className="depth-card flex flex-col items-start justify-between gap-4 rounded-xl border border-dashed border-ink/20 bg-white p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="depth-raised flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lime text-ink">
              <BookOpen className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[13px] font-medium">
                How the tools are built and reviewed
              </p>
              <p className="mt-1 max-w-xl text-[11.5px] leading-relaxed text-muted">
                Read the methodology behind local processing, accuracy,
                limitations and the review process for every tool.
              </p>
            </div>
          </div>
          <Link
            href="/methodology"
            className="depth-ink inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
          >
            Read the methodology
            <ArrowUpRight className="h-3.5 w-3.5 text-lime" />
          </Link>
        </div>
      </aside>
    </article>
  );
}

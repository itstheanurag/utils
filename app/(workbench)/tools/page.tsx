import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import {
  categories,
  tools,
  toolsInCategory,
  TOOL_COUNT,
} from "@/lib/registry";
import { categoryTheme } from "@/lib/category-theme";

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
      url: `${BASE}/tools/${tool.slug}`,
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
            {TOOL_COUNT} free browser-based utilities across{" "}
            {categories.length} categories. Each tool has its own page with a
            working workspace, an explanation of how it works, inputs, and FAQs.
          </p>
          <p className="mt-3 text-[12px] text-muted/80">
            Every tool runs locally when the browser allows it. No account, no
            install, no file uploads.
          </p>
        </div>
      </header>

      <nav
        aria-label="Jump to a category"
        className="border-b border-dashed border-ink/20 px-5 py-4 sm:px-8 lg:px-10"
      >
        <div className="flex flex-wrap gap-1.5">
          {categories.map((category) => (
            <a
              key={category.slug}
              href={`#category-${category.slug}`}
              className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-dashed border-ink/20 bg-white px-2.5 py-1.5 text-[11px] text-muted transition hover:border-ink/40 hover:text-ink"
            >
              <CategoryIcon name={category.icon} className="h-3 w-3" />
              {category.name}
              <span className="font-mono text-[9px] text-muted/50">
                {toolsInCategory(category.slug).length}
              </span>
            </a>
          ))}
        </div>
      </nav>

      <div className="px-5 py-8 sm:px-8 lg:px-10">
        {categories.map((category) => {
          const items = toolsInCategory(category.slug);
          const theme = categoryTheme(category.slug);

          return (
            <section
              key={category.slug}
              id={`category-${category.slug}`}
              aria-labelledby={`heading-${category.slug}`}
              className="scroll-mt-4 border-b border-dashed border-ink/15 py-7 first:pt-0 last:border-0"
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
                    <CategoryIcon
                      name={category.icon}
                      className="h-5 w-5"
                    />
                  </span>
                  <div>
                    <h2
                      id={`heading-${category.slug}`}
                      className="serif text-2xl leading-none tracking-[-0.03em]"
                    >
                      {category.name}
                    </h2>
                    <p className="mt-1 text-[11px] text-muted">
                      {items.length} tools
                    </p>
                  </div>
                </div>
                <Link
                  href={`/category/${category.slug}`}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted hover:text-ink"
                >
                  View {category.name.toLowerCase()} shelf
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>

              <ul className="mt-4 grid gap-x-8 gap-y-1 sm:grid-cols-2">
                {items.map((tool) => (
                  <li key={tool.slug}>
                    <Link
                      href={`/tools/${tool.slug}`}
                      className="group flex items-start justify-between gap-3 rounded-lg border border-transparent px-2 py-2 transition hover:border-dashed hover:border-ink/15 hover:bg-paper-2/50"
                    >
                      <span className="min-w-0">
                        <span className="block text-[12.5px] font-medium text-ink">
                          {tool.name}
                        </span>
                        <span className="mt-0.5 line-clamp-1 block text-[10.5px] text-muted">
                          {tool.description}
                        </span>
                      </span>
                      <ArrowUpRight className="mt-0.5 h-3 w-3 shrink-0 text-muted/30 transition group-hover:text-ink" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <aside className="border-t border-dashed border-ink/20 px-5 py-8 sm:px-8 lg:px-10">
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

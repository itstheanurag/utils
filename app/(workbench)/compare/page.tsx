import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock3, ShieldCheck, Sparkles } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { categoryBySlug, toolBySlug } from "@/lib/registry";
import { categoryTheme } from "@/lib/site/category-theme";
import { formatComparisons } from "@/lib/seo/seo-pages";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const metadata: Metadata = {
  title: "Compare file formats — which format should you use?",
  description:
    "Side-by-side comparisons of common image, document, media and data formats, with a clear recommendation and the right browser tool for each job.",
  alternates: { canonical: "/compare" },
  openGraph: {
    type: "website",
    title: "Compare file formats · utils.sbs",
    description:
      "PNG vs JPG, WebP vs PNG, JSON vs YAML and more — choose the right format, then convert it in the browser.",
    url: `${BASE}/compare`,
  },
  robots: { index: formatComparisons.length > 0, follow: true },
};

export default function CompareHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Compare file formats",
    url: `${BASE}/compare`,
    description:
      "Side-by-side comparisons of common file formats with recommendations and browser tools.",
    isPartOf: { "@id": `${BASE}#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: formatComparisons.length,
      itemListElement: formatComparisons.map((page, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `${page.a.name} vs ${page.b.name}`,
        url: `${BASE}/compare/${page.slug}`,
      })),
    },
  };

  return (
    <article className="fade-up">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="relative overflow-hidden border-b border-dashed border-ink/20 px-5 py-8 sm:px-8 lg:px-10">
        <p className="mono-label text-brand">Compare</p>
        <h1 className="serif mt-2 max-w-3xl text-4xl leading-[0.95] tracking-[-0.03em] sm:text-6xl">
          Which format should you use?
        </h1>
        <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted">
          Plain-English comparisons of the formats behind everyday files. Each
          page explains the trade-offs, tells you when each option wins, and
          links to a browser tool that does the conversion locally.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[10.5px] text-muted">
          <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5">
            <ShieldCheck className="h-3 w-3 text-brand" />
            {formatComparisons.length} comparisons live
          </span>
          <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5">
            <Clock3 className="h-3 w-3 text-brand" />
            Reviewed with format specs
          </span>
        </div>
      </header>

      <section className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10">
        <div className="mx-auto w-full max-w-none">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mono-label text-brand">Browse</p>
              <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
                Pick the format question
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/alternatives"
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
              >
                Alternatives
                <ArrowUpRight className="h-3 w-3" />
              </Link>
              <Link
                href="/best"
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
              >
                Best tools
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <ul className="mt-5 grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {formatComparisons.map((page) => {
              const firstTool = page.toolSlugs[0]
                ? toolBySlug.get(page.toolSlugs[0])
                : undefined;
              const categorySlug = firstTool?.category ?? "utilities";
              const category = categoryBySlug.get(categorySlug);
              const theme = categoryTheme(categorySlug);
              const tools = page.toolSlugs
                .map((toolSlug) => toolBySlug.get(toolSlug)?.name)
                .filter((name): name is string => Boolean(name))
                .slice(0, 2);

              return (
                <li key={page.slug} className="min-w-0">
                  <Link
                    href={`/compare/${page.slug}`}
                    className="depth-card group flex h-full flex-col rounded-2xl border border-ink/10 bg-card p-5 transition hover:border-ink/25"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                        style={{
                          background: `linear-gradient(145deg, color-mix(in srgb, white 20%, ${theme.tile}) 0%, ${theme.tile} 55%, color-mix(in srgb, black 8%, ${theme.tile}) 100%)`,
                          boxShadow: `0 8px 16px -12px ${theme.shadow}`,
                        }}
                      >
                        <CategoryIcon
                          name={category?.icon ?? "Sparkles"}
                          className="h-4 w-4"
                        />
                      </span>
                      <span className="rounded-full border border-line bg-paper px-2.5 py-1 text-[9.5px] text-muted">
                        {category?.name ?? "Formats"}
                      </span>
                    </div>

                    <p className="mono-label mt-5 text-[9px] text-muted/60">
                      Comparison
                    </p>
                    <h3 className="serif mt-1 text-2xl leading-none tracking-[-0.02em]">
                      {page.a.name} vs {page.b.name}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-muted">
                      {page.verdict}
                    </p>

                    {tools.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {tools.map((tool) => (
                          <li
                            key={tool}
                            className="rounded-full border border-line bg-paper px-2 py-0.5 text-[9.5px] text-muted"
                          >
                            {tool}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
                      <span className="font-mono text-[9.5px] text-muted">
                        {page.toolSlugs.length} tool
                        {page.toolSlugs.length === 1 ? "" : "s"} linked
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink">
                        Read comparison
                        <ArrowUpRight className="h-3 w-3 text-muted/50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <p className="mono-label text-brand">How to read a comparison</p>
          <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
            A verdict, the trade-offs, and a tool
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              {
                title: "One clear verdict",
                copy: "The top of each page says which format to use for the common case.",
              },
              {
                title: "A side-by-side table",
                copy: "Compression, transparency, compatibility and the gotchas that matter.",
              },
              {
                title: "A local tool",
                copy: "Every page links to the converter or compressor that does the job.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="depth-card rounded-xl border border-ink/10 bg-card p-4"
              >
                <p className="text-[12px] font-medium">{item.title}</p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                  {item.copy}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-6 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="mono-label text-brand">Keep going</p>
            <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
              Ready to convert?
            </h2>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-brand"
          >
            All tools
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
          <Sparkles className="h-3 w-3 text-lime-deep" />
          Most conversions run locally in your browser.
        </p>
      </section>
    </article>
  );
}

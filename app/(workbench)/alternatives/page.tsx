import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock3, ShieldCheck } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { categoryBySlug } from "@/lib/registry";
import { categoryTheme } from "@/lib/site/category-theme";
import { alternativePages } from "@/lib/seo/seo-pages";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const metadata: Metadata = {
  title: "Free alternatives to popular online tools",
  description:
    "Verified, free alternatives to popular PDF, image, converter and design tools — with honest notes on pricing, privacy and where each option fits.",
  alternates: { canonical: "/alternatives" },
  openGraph: {
    type: "website",
    title: "Free alternatives to popular online tools · utils.sbs",
    description:
      "Honest alternatives to iLovePDF, Smallpdf, TinyPNG, CloudConvert and more.",
    url: `${BASE}/alternatives`,
  },
  robots: { index: alternativePages.length > 0, follow: true },
};

function reviewedLabel(value: string) {
  return new Date(`${value}T00:00:00.000Z`).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

export default function AlternativesHubPage() {
  const pages = [...alternativePages].sort((a, b) => {
    const categoryA = a.competitor.categorySlugs[0] ?? "";
    const categoryB = b.competitor.categorySlugs[0] ?? "";
    if (categoryA === categoryB) {
      return a.competitor.name.localeCompare(b.competitor.name);
    }
    return categoryA.localeCompare(categoryB);
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Free alternatives to popular online tools",
    url: `${BASE}/alternatives`,
    description:
      "Verified free alternatives to popular PDF, image, converter and design tools.",
    isPartOf: { "@id": `${BASE}#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: pages.length,
      itemListElement: pages.map((page, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `${page.competitor.name} alternatives`,
        url: `${BASE}/alternatives/${page.slug}`,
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
        <p className="mono-label text-brand">Alternatives</p>
        <h1 className="serif mt-2 max-w-3xl text-4xl leading-[0.95] tracking-[-0.03em] sm:text-6xl">
          Free alternatives to tools you already know
        </h1>
        <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted">
          If you are looking for a different option, these pages compare a
          well-known tool with free and browser-based replacements. Pricing,
          account requirements and whether files leave your device are stated
          plainly.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[10.5px] text-muted">
          <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5">
            <ShieldCheck className="h-3 w-3 text-brand" />
            {pages.length} comparisons live
          </span>
          <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5">
            <Clock3 className="h-3 w-3 text-brand" />
            Free-tier facts checked Nov 2026
          </span>
        </div>
      </header>

      <section className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10">
        <div className="mx-auto w-full max-w-none">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mono-label text-brand">Browse</p>
              <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
                Pick the tool you are leaving
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/compare"
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
              >
                Compare formats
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
            {pages.map((page) => {
              const categorySlug =
                page.competitor.categorySlugs[0] ?? "utilities";
              const category = categoryBySlug.get(categorySlug);
              const theme = categoryTheme(categorySlug);
              const preview = page.alternatives.slice(0, 3);
              const remaining = page.alternatives.length - preview.length;

              return (
                <li key={page.slug} className="min-w-0">
                  <Link
                    href={`/alternatives/${page.slug}`}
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
                        {category?.name ?? "Other"}
                      </span>
                    </div>

                    <p className="mono-label mt-5 text-[9px] text-muted/60">
                      Alternatives
                    </p>
                    <h3 className="serif mt-1 text-2xl leading-none tracking-[-0.02em]">
                      {page.competitor.name}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-muted">
                      {page.intro}
                    </p>

                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {preview.map((entry) => (
                        <li
                          key={entry.name}
                          className="rounded-full border border-line bg-paper px-2 py-0.5 text-[9.5px] text-muted"
                        >
                          {entry.ours ? "utils.sbs" : entry.name}
                        </li>
                      ))}
                      {remaining > 0 && (
                        <li className="rounded-full border border-line bg-paper px-2 py-0.5 text-[9.5px] text-muted">
                          +{remaining} more
                        </li>
                      )}
                    </ul>

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
                      <span className="font-mono text-[9.5px] text-muted">
                        {page.alternatives.length} options · reviewed{" "}
                        {reviewedLabel(page.reviewed)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink">
                        Compare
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
          <p className="mono-label text-brand">How we choose</p>
          <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
            No fake ratings, no hidden sponsorship
          </h2>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">
            Every page lists the competitor&apos;s published free-tier limits,
            where processing happens, and whether an account is required. We
            disclose when utils.sbs is one of the options and link to the
            competitor&apos;s own pricing or documentation for the facts. Prices
            and limits change, so check the current source before subscribing.
          </p>
          <Link
            href="/methodology"
            className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink hover:text-brand"
          >
            Read our methodology
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </section>

      <section className="px-5 py-6 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="mono-label text-brand">Keep going</p>
            <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
              Prefer a roundup?
            </h2>
          </div>
          <Link
            href="/best"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-brand"
          >
            Best free tools
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </article>
  );
}

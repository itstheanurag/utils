import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, Clock3, ShieldCheck, Trophy } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { categoryBySlug, toolBySlug } from "@/lib/registry";
import { categoryTheme } from "@/lib/site/category-theme";
import { bestPages, type BestPage } from "@/lib/seo/seo-pages";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const metadata: Metadata = {
  title: "Best free browser tools, tested and compared",
  description:
    "Tested roundups of the best free tools for PDF, image, data, video and design jobs — with a published scoring method and honest trade-offs.",
  alternates: { canonical: "/best" },
  openGraph: {
    type: "website",
    title: "Best free browser tools · utils.sbs",
    description:
      "Tested roundups with a published method, not an auto-generated list.",
    url: `${BASE}/best`,
  },
  robots: { index: bestPages.length > 0, follow: true },
};

function categoryForPage(page: BestPage) {
  const href = page.items[0]?.href ?? "";
  if (href.startsWith("/category/")) return href.split("/")[2] ?? "utilities";
  if (href.startsWith("/tools/")) {
    return toolBySlug.get(href.split("/")[2] ?? "")?.category ?? "utilities";
  }
  return "utilities";
}

function reviewedLabel(value: string) {
  return new Date(`${value}T00:00:00.000Z`).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

export default function BestHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Best free browser tools",
    url: `${BASE}/best`,
    description:
      "Tested roundups of the best free tools for common file and data jobs.",
    isPartOf: { "@id": `${BASE}#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: bestPages.length,
      itemListElement: bestPages.map((page, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: page.title,
        url: `${BASE}/best/${page.slug}`,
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
        <p className="mono-label text-brand">Best tools</p>
        <h1 className="serif mt-2 max-w-3xl text-4xl leading-[0.95] tracking-[-0.03em] sm:text-6xl">
          The best free tools, tested
        </h1>
        <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted">
          Roundups with a published scoring method: privacy, price, output
          quality, limits and ease of use. Every entry is tried on the same
          files before it is listed.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[10.5px] text-muted">
          <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5">
            <ShieldCheck className="h-3 w-3 text-brand" />
            {bestPages.length} roundups live
          </span>
          <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5">
            <Clock3 className="h-3 w-3 text-brand" />
            Published rubric, updated Nov 2026
          </span>
        </div>
      </header>

      <section className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10">
        <div className="mx-auto w-full max-w-none">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mono-label text-brand">Browse</p>
              <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
                Pick the job, not the brand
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
                href="/alternatives"
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
              >
                Alternatives
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <ul className="mt-5 grid list-none gap-4">
            {bestPages.map((page) => {
              const categorySlug = categoryForPage(page);
              const category = categoryBySlug.get(categorySlug);
              const theme = categoryTheme(categorySlug);
              const top = page.items[0];
              const topCategorySlug = top?.href.startsWith("/tools/")
                ? (toolBySlug.get(top.href.split("/")[2] ?? "")?.category ??
                  categorySlug)
                : categorySlug;
              const topTheme = categoryTheme(topCategorySlug);

              return (
                <li key={page.slug}>
                  <Link
                    href={`/best/${page.slug}`}
                    className="depth-card group grid gap-5 rounded-2xl border border-ink/10 bg-card p-5 transition hover:border-ink/25 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:p-6"
                  >
                    <div className="flex min-w-0 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white"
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
                          {category?.name ?? "Tools"} · {page.items.length}{" "}
                          compared
                        </span>
                      </div>

                      <p className="mono-label mt-5 text-[9px] text-muted/60">
                        Roundup
                      </p>
                      <h3 className="serif mt-1 text-3xl leading-[0.98] tracking-[-0.02em]">
                        {page.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 max-w-2xl text-[12.5px] leading-relaxed text-muted">
                        {page.intro}
                      </p>

                      <ul className="mt-4 flex flex-wrap gap-1.5">
                        {page.rubric.slice(0, 3).map((criterion) => (
                          <li
                            key={criterion.criterion}
                            className="rounded-full border border-line bg-paper px-2 py-0.5 text-[9.5px] text-muted"
                          >
                            {criterion.criterion} · {criterion.weight}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
                        <span className="font-mono text-[9.5px] text-muted">
                          Reviewed {reviewedLabel(page.reviewed)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink">
                          Read the roundup
                          <ArrowUpRight className="h-3 w-3 text-muted/50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                        </span>
                      </div>
                    </div>

                    {top && (
                      <div className="rounded-xl border border-line bg-paper/50 p-4">
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-white"
                            style={{
                              background: `linear-gradient(145deg, color-mix(in srgb, white 20%, ${topTheme.tile}) 0%, ${topTheme.tile} 55%, color-mix(in srgb, black 8%, ${topTheme.tile}) 100%)`,
                            }}
                          >
                            <Trophy className="h-3.5 w-3.5" />
                          </span>
                          <p className="mono-label text-[9px] text-muted/60">
                            Our pick
                          </p>
                        </div>
                        <p className="mt-3 text-[14px] font-semibold">
                          {top.name}
                        </p>
                        <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                          {top.bestFor}
                        </p>
                        <p className="mt-2 inline-flex rounded-full border border-line bg-card px-2 py-0.5 text-[9.5px] text-muted">
                          {top.pricing}
                        </p>
                        <ul className="mt-3 space-y-1.5 border-t border-line pt-3">
                          {top.pros.slice(0, 2).map((pro) => (
                            <li
                              key={pro}
                              className="flex gap-1.5 text-[10.5px] leading-relaxed text-muted"
                            >
                              <Check className="mt-0.5 h-2.5 w-2.5 shrink-0 text-lime-deep" />
                              {pro}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <p className="mono-label text-brand">How we test</p>
          <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
            Same files, same rubric, no fake ratings
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              {
                title: "One set of files",
                copy: "Each tool is tried on the same sample files so the comparison is fair.",
              },
              {
                title: "A published rubric",
                copy: "Privacy, free-tier usefulness, output quality, limits and ease of use.",
              },
              {
                title: "Honest trade-offs",
                copy: "We state where a competitor wins instead of pretending our tool is always best.",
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
              Prefer a direct comparison?
            </h2>
          </div>
          <Link
            href="/compare"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-brand"
          >
            Compare formats
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </article>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock3,
  Minus,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { EditorialSection } from "@/components/editorial/editorial-section";
import { FaqGrid } from "@/components/editorial/tables";
import { bestBySlug, bestPages } from "@/lib/seo/seo-pages";
import { bestMetaDescription } from "@/lib/seo/meta";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

type Params = { slug: string };

function firstSentence(value: string) {
  return value.match(/^.*?[.!?](\s|$)/)?.[0]?.trim() ?? value;
}

function reviewedLabel(value: string) {
  return new Date(`${value}T00:00:00.000Z`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function absolute(href: string) {
  return href.startsWith("http") ? href : `${BASE}${href}`;
}

function OptionLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  if (href.startsWith("http")) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export const dynamicParams = false;

export function generateStaticParams() {
  return bestPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = bestBySlug.get(slug);
  if (!page) return {};

  const description = bestMetaDescription(page);
  const url = `${BASE}/best/${page.slug}`;

  return {
    title: page.title,
    description,
    keywords: [
      page.title,
      "best free tools",
      "free online tools",
      "tested",
      "compared",
    ],
    alternates: { canonical: `/best/${page.slug}` },
    openGraph: {
      type: "article",
      title: page.title,
      description,
      url,
      images: [{ url: `/og/best/${page.slug}.png`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description,
      images: [`/og/best/${page.slug}.png`],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}

export default async function BestPageRoute({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const page = bestBySlug.get(slug);
  if (!page) notFound();

  const url = `${BASE}/best/${page.slug}`;
  const modified = `${page.reviewed}T00:00:00.000Z`;
  const related = page.related
    .map((relatedSlug) => bestBySlug.get(relatedSlug))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: page.title,
        description: firstSentence(page.intro),
        inLanguage: "en",
        datePublished: modified,
        dateModified: modified,
        isPartOf: { "@id": `${BASE}#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#article` },
      },
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: page.title,
        description: page.intro,
        datePublished: modified,
        dateModified: modified,
        inLanguage: "en",
        author: { "@id": `${BASE}#organization` },
        publisher: { "@id": `${BASE}#organization` },
        mainEntityOfPage: { "@id": `${url}#webpage` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE },
          {
            "@type": "ListItem",
            position: 2,
            name: "Best tools",
            item: `${BASE}/best`,
          },
          { "@type": "ListItem", position: 3, name: page.title, item: url },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${url}#items`,
        name: page.title,
        numberOfItems: page.items.length,
        itemListElement: page.items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "SoftwareApplication",
            name: item.name,
            url: absolute(item.href),
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any modern web browser",
            isAccessibleForFree: true,
            description: item.verdict,
          },
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: page.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };

  return (
    <article className="fade-up">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="relative overflow-hidden border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted"
        >
          <Link href="/" className="hover:text-ink">
            Home
          </Link>
          <span className="text-muted/30">/</span>
          <Link href="/best" className="hover:text-ink">
            Best tools
          </Link>
          <span className="text-muted/30">/</span>
          <span className="truncate text-ink">{page.title}</span>
        </nav>

        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mono-label text-brand">Roundup</p>
            <h1 className="serif mt-2 max-w-3xl text-4xl leading-[0.95] tracking-[-0.03em] sm:text-5xl">
              {page.title}
            </h1>
            <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-muted">
              A tested shortlist with a published method, honest trade-offs and
              no fabricated ratings.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[10.5px] text-muted">
              <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5">
                <Clock3 className="h-3 w-3 text-brand" />
                Reviewed {reviewedLabel(page.reviewed)}
              </span>
              <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5">
                <ShieldCheck className="h-3 w-3 text-brand" />
                {page.items.length} tools compared
              </span>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {page.items[0] && (
              <OptionLink
                href={page.items[0].href}
                className="depth-ink inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
              >
                <Trophy className="h-3.5 w-3.5 text-lime" />
                Try our pick
              </OptionLink>
            )}
            <Link
              href="/best"
              className="depth-raised inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-2 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All roundups
            </Link>
          </div>
        </div>
      </header>

      <EditorialSection id="quick-answer" eyebrow="Our pick">
        <p className="max-w-[72ch] text-[15px] leading-relaxed text-ink/85">
          {page.items[0]?.verdict ?? firstSentence(page.intro)}
        </p>
        <p className="mt-3 max-w-[72ch] text-[13.5px] leading-relaxed text-muted">
          {page.intro}
        </p>
        <p className="mt-3 text-[10.5px] text-muted/70">
          By the utils.sbs team · Reviewed {reviewedLabel(page.reviewed)} ·{" "}
          <Link
            href="/methodology"
            className="underline decoration-line underline-offset-2 hover:decoration-ink"
          >
            How we research and review
          </Link>
        </p>
      </EditorialSection>

      <EditorialSection eyebrow="Method" title="How we ranked these tools" wide>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {page.rubric.map((criterion) => (
            <div
              key={criterion.criterion}
              className="depth-card rounded-xl border border-ink/10 bg-card p-4"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand">
                {criterion.weight}
              </p>
              <p className="mt-2 text-[12.5px] font-medium leading-relaxed">
                {criterion.criterion}
              </p>
            </div>
          ))}
        </div>
      </EditorialSection>

      <EditorialSection title="At a glance" wide>
        <div className="depth-card overflow-x-auto rounded-2xl border border-ink/10 bg-card">
          <table className="w-full min-w-[720px] border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-line bg-paper/50">
                <th className="w-14 py-3 pl-4 pr-3 align-bottom text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Rank
                </th>
                <th className="px-3 py-3 align-bottom font-medium">Tool</th>
                <th className="px-3 py-3 align-bottom font-medium">Best for</th>
                <th className="px-3 py-3 align-bottom font-medium">Price</th>
              </tr>
            </thead>
            <tbody>
              {page.items.map((item, index) => (
                <tr
                  key={item.name}
                  className="border-b border-line last:border-b-0"
                >
                  <td className="py-3 pl-4 pr-3 align-top font-mono text-[11px] text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td className="px-3 py-3 align-top">
                    <OptionLink
                      href={item.href}
                      className="font-medium text-ink hover:text-brand"
                    >
                      {item.name}
                    </OptionLink>
                    {item.ours && (
                      <span className="ml-2 rounded-full bg-lime px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wider text-ink">
                        ours
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3 align-top text-muted">
                    {item.bestFor}
                  </td>
                  <td className="py-3 pl-3 pr-4 align-top text-muted">
                    {item.pricing}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </EditorialSection>

      <section className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10">
        <div className="mx-auto w-full max-w-none">
          <p className="mono-label text-brand">The picks</p>
          <h2 className="serif mt-2 text-3xl leading-none tracking-[-0.03em]">
            {page.items.length} tools worth trying
          </h2>

          <ul className="mt-5 grid list-none gap-4 lg:grid-cols-2">
            {page.items.map((item, index) => (
              <li key={item.name} className="min-w-0">
                <div
                  className={`depth-card flex h-full flex-col rounded-2xl border bg-card p-5 ${
                    item.ours ? "border-lime-deep/40" : "border-ink/10"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted/60">
                        {String(index + 1).padStart(2, "0")}
                        {item.ours ? " · utils.sbs" : ""}
                      </p>
                      <h3 className="mt-1 text-[15px] font-semibold">
                        {item.name}
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] text-muted">
                      {item.pricing}
                    </span>
                  </div>

                  <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                    {item.bestFor}
                  </p>

                  <div className="mt-4 grid flex-1 gap-4 border-t border-line pt-4 sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/60">
                        Pros
                      </p>
                      <ul className="mt-1.5 space-y-1">
                        {item.pros.map((pro) => (
                          <li
                            key={pro}
                            className="flex gap-2 text-[12px] leading-relaxed text-muted"
                          >
                            <Check className="mt-0.5 h-3 w-3 shrink-0 text-lime-deep" />
                            {pro}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/60">
                        Cons
                      </p>
                      <ul className="mt-1.5 space-y-1">
                        {item.cons.map((con) => (
                          <li
                            key={con}
                            className="flex gap-2 text-[12px] leading-relaxed text-muted"
                          >
                            <Minus className="mt-0.5 h-3 w-3 shrink-0 text-ink/30" />
                            {con}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <p className="mt-4 border-t border-line pt-3 text-[12px] leading-relaxed text-ink/80">
                    {item.verdict}
                  </p>

                  <div className="mt-3">
                    <OptionLink
                      href={item.href}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink hover:text-brand"
                    >
                      {item.href.startsWith("http")
                        ? "Visit site"
                        : "Open tool"}
                      <ArrowUpRight className="h-3 w-3" />
                    </OptionLink>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <EditorialSection eyebrow="Method" title="How we tested">
        <p className="text-[13px] leading-relaxed text-muted">{page.tested}</p>
        <p className="mt-3 text-[12px] leading-relaxed text-muted">
          Prices and free-tier limits change. If a detail is wrong,{" "}
          <Link
            href="/contact"
            className="underline decoration-line underline-offset-2 hover:decoration-ink"
          >
            tell us
          </Link>{" "}
          and we will re-check it.
        </p>
      </EditorialSection>

      <FaqGrid faqs={page.faqs} />

      <EditorialSection eyebrow="Bottom line" title="What we would use">
        <p className="text-[13.5px] leading-relaxed text-ink/85">
          {page.bottomLine}
        </p>
      </EditorialSection>

      {related.length > 0 && (
        <EditorialSection eyebrow="Keep reading" title="Related roundups" wide>
          <ul className="grid gap-2 sm:grid-cols-2">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/best/${item.slug}`}
                  className="depth-card flex items-center justify-between gap-2 rounded-xl border border-ink/10 bg-card p-3.5 text-[12.5px] font-medium transition hover:border-ink/25"
                >
                  {item.title}
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted/50" />
                </Link>
              </li>
            ))}
          </ul>
        </EditorialSection>
      )}

      <section className="px-5 py-6 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="mono-label text-brand">Keep going</p>
            <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
              More free tools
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
      </section>
    </article>
  );
}

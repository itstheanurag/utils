import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CircleAlert,
  Clock3,
  Minus,
  ShieldCheck,
} from "lucide-react";
import { EditorialSection } from "@/components/editorial/editorial-section";
import { FaqGrid, FeatureMatrix } from "@/components/editorial/tables";
import {
  alternativeBySlug,
  alternativePages,
  relatedAlternativePages,
} from "@/lib/seo/seo-pages";
import { alternativeMetaDescription } from "@/lib/seo/meta";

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
  return alternativePages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = alternativeBySlug.get(slug);
  if (!page) return {};

  const title = `Free alternatives to ${page.competitor.name}`;
  const description = alternativeMetaDescription(page);
  const url = `${BASE}/alternatives/${page.slug}`;

  return {
    title,
    description,
    keywords: [
      `${page.competitor.name} alternative`,
      `${page.competitor.name} alternatives`,
      `free alternative to ${page.competitor.name}`,
      `${page.competitor.name} replacement`,
      "free online tool",
      "no upload",
    ],
    alternates: { canonical: `/alternatives/${page.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      images: [{ url: `/og/alternatives/${page.slug}.png`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/og/alternatives/${page.slug}.png`],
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

export default async function AlternativePageRoute({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const page = alternativeBySlug.get(slug);
  if (!page) notFound();

  const competitor = page.competitor;
  const related = relatedAlternativePages(page);
  const url = `${BASE}/alternatives/${page.slug}`;
  const modified = `${page.reviewed}T00:00:00.000Z`;
  const ourTool = page.alternatives.find((entry) => entry.ours);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `Free alternatives to ${competitor.name}`,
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
        headline: `Free alternatives to ${competitor.name}`,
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
            name: "Alternatives",
            item: `${BASE}/alternatives`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `${competitor.name} alternatives`,
            item: url,
          },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${url}#alternatives`,
        name: `Alternatives to ${competitor.name}`,
        numberOfItems: page.alternatives.length,
        itemListElement: page.alternatives.map((entry, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "SoftwareApplication",
            name: entry.name,
            url: absolute(entry.href),
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Any modern web browser",
            isAccessibleForFree: true,
          },
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: page.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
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
          <Link href="/alternatives" className="hover:text-ink">
            Alternatives
          </Link>
          <span className="text-muted/30">/</span>
          <span className="truncate text-ink">{competitor.name}</span>
        </nav>

        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mono-label text-brand">Alternatives</p>
            <h1 className="serif mt-2 max-w-3xl text-4xl leading-[0.95] tracking-[-0.03em] sm:text-5xl">
              Free alternatives to {competitor.name}
            </h1>
            <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-muted">
              {firstSentence(page.intro)}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[10.5px] text-muted">
              <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5">
                <Clock3 className="h-3 w-3 text-brand" />
                Reviewed {reviewedLabel(page.reviewed)}
              </span>
              <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5">
                <ShieldCheck className="h-3 w-3 text-brand" />
                {page.alternatives.length} options compared
              </span>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {ourTool && (
              <OptionLink
                href={ourTool.href}
                className="depth-ink inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
              >
                {ourTool.name}
                <ArrowUpRight className="h-3.5 w-3.5 text-lime" />
              </OptionLink>
            )}
            <Link
              href="/alternatives"
              className="depth-raised inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-2 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All alternatives
            </Link>
          </div>
        </div>
      </header>

      <EditorialSection id="quick-answer" eyebrow="Quick picks" wide>
        <p className="max-w-4xl text-[13.5px] leading-relaxed text-muted">
          {page.intro}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {page.quickPicks.map((pick) => (
            <div
              key={pick.label}
              className="depth-card rounded-xl border border-ink/10 bg-card p-4"
            >
              <p className="mono-label text-[9px] text-muted/60">
                {pick.label}
              </p>
              <p className="mt-1.5 text-[12.5px] font-medium leading-relaxed">
                {pick.pick}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[10.5px] text-muted/70">
          Disclosure: utils.sbs is one of the tools listed on this page. We
          include it because it is a genuine fit, not because it has to be
          first. Competitor facts were checked in {reviewedLabel(page.reviewed)}
          .
        </p>
      </EditorialSection>

      <EditorialSection
        eyebrow="Before you switch"
        title={`${competitor.name} at a glance`}
        wide
      >
        <div className="depth-card rounded-2xl border border-ink/10 bg-card p-5 sm:p-6">
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/60">
                Pricing
              </dt>
              <dd className="mt-1 text-[12.5px] text-muted">
                {competitor.pricing === "freemium"
                  ? "Free tier with paid upgrades"
                  : competitor.pricing === "free"
                    ? "Free"
                    : "Paid"}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/60">
                Free tier
              </dt>
              <dd className="mt-1 text-[12.5px] text-muted">
                {competitor.freeTier}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/60">
                Processing
              </dt>
              <dd className="mt-1 text-[12.5px] text-muted">
                {competitor.uploadsFiles
                  ? "Files are uploaded to the vendor's servers"
                  : "Files stay on your device"}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/60">
                Account
              </dt>
              <dd className="mt-1 text-[12.5px] text-muted">
                {competitor.accountRequired
                  ? "Required"
                  : "Not required for basic use"}
              </dd>
            </div>
          </dl>

          <div className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
            <div>
              <h3 className="text-[12px] font-semibold">What it does well</h3>
              <ul className="mt-2 space-y-1.5">
                {competitor.strengths.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-[12px] leading-relaxed text-muted"
                  >
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-lime-deep" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-[12px] font-semibold">
                Where it falls short
              </h3>
              <ul className="mt-2 space-y-1.5">
                {competitor.limitations.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-[12px] leading-relaxed text-muted"
                  >
                    <CircleAlert className="mt-0.5 h-3 w-3 shrink-0 text-ink/40" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
            {competitor.sources.map((source) => (
              <a
                key={source.url}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10.5px] text-muted underline decoration-line underline-offset-2 hover:text-ink"
              >
                {source.label}
                <ArrowUpRight className="h-2.5 w-2.5" />
              </a>
            ))}
          </div>
        </div>
      </EditorialSection>

      <section className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10">
        <div className="mx-auto w-full max-w-none">
          <p className="mono-label text-brand">The options</p>
          <h2 className="serif mt-2 text-3xl leading-none tracking-[-0.03em]">
            {page.alternatives.length} ways to replace {competitor.name}
          </h2>

          <ul className="mt-5 grid list-none gap-4 lg:grid-cols-2">
            {page.alternatives.map((entry, index) => (
              <li
                key={entry.name}
                className={`min-w-0 ${entry.ours ? "lg:col-span-2" : ""}`}
              >
                <div
                  className={`depth-card flex h-full flex-col rounded-2xl border bg-card p-5 ${
                    entry.ours ? "border-lime-deep/40" : "border-ink/10"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted/60">
                        {String(index + 1).padStart(2, "0")}
                        {entry.ours ? " · utils.sbs" : ""}
                      </p>
                      <h3 className="mt-1 text-[15px] font-semibold">
                        {entry.name}
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] text-muted">
                      {entry.pricing}
                    </span>
                  </div>

                  <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                    {entry.bestFor}
                  </p>

                  <div className="mt-4 grid flex-1 gap-4 border-t border-line pt-4 sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/60">
                        Pros
                      </p>
                      <ul className="mt-1.5 space-y-1">
                        {entry.pros.map((pro) => (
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
                        {entry.cons.map((con) => (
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

                  <div className="mt-4 border-t border-line pt-3">
                    <OptionLink
                      href={entry.href}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink hover:text-brand"
                    >
                      {entry.href.startsWith("http")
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

      <EditorialSection title="Feature comparison" wide>
        <FeatureMatrix
          columns={page.alternatives.map((entry) => ({
            name: entry.name,
            ours: entry.ours,
          }))}
          features={page.matrix}
        />
      </EditorialSection>

      <EditorialSection eyebrow="Method" title="How we evaluated these options">
        <p className="text-[13px] leading-relaxed text-muted">
          {page.evaluation}
        </p>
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

      <EditorialSection
        eyebrow="Bottom line"
        title="Which one should you pick?"
      >
        <p className="text-[13.5px] leading-relaxed text-ink/85">
          {page.bottomLine}
        </p>
        {ourTool && (
          <div className="mt-4">
            <OptionLink
              href={ourTool.href}
              className="depth-ink inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
            >
              Open {ourTool.name}
              <ArrowUpRight className="h-3.5 w-3.5 text-lime" />
            </OptionLink>
          </div>
        )}
      </EditorialSection>

      {related.length > 0 && (
        <EditorialSection
          eyebrow="Keep comparing"
          title="Related alternatives"
          wide
        >
          <ul className="grid gap-2 sm:grid-cols-2">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/alternatives/${item.slug}`}
                  className="depth-card flex items-center justify-between gap-2 rounded-xl border border-ink/10 bg-card p-3.5 text-[12.5px] font-medium transition hover:border-ink/25"
                >
                  Alternatives to {item.competitor.name}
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
              More image tools
            </h2>
          </div>
          <Link
            href="/category/image"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-brand"
          >
            All image tools
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </article>
  );
}

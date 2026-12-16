import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CircleAlert,
  Clock3,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { EditorialSection } from "@/components/editorial/editorial-section";
import { FaqGrid, FormatComparisonTable } from "@/components/editorial/tables";
import { toolBySlug, type Tool } from "@/lib/registry";
import {
  comparisonBySlug,
  formatComparisons,
  relatedComparisonPages,
} from "@/lib/seo/seo-pages";
import { canonicalToolSlug } from "@/lib/seo/seo-canonical";
import { comparisonMetaDescription } from "@/lib/seo/meta";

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

export const dynamicParams = false;

export function generateStaticParams() {
  return formatComparisons.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = comparisonBySlug.get(slug);
  if (!page) return {};

  const title = `${page.a.name} vs ${page.b.name}: which should you use?`;
  const description = comparisonMetaDescription(page);
  const url = `${BASE}/compare/${page.slug}`;

  return {
    title,
    description,
    keywords: [
      `${page.a.name} vs ${page.b.name}`,
      `${page.a.name} or ${page.b.name}`,
      `difference between ${page.a.name} and ${page.b.name}`,
      ...page.toolSlugs.map((toolSlug) => toolBySlug.get(toolSlug)?.name ?? ""),
    ].filter(Boolean),
    alternates: { canonical: `/compare/${page.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      images: [{ url: `/og/compare/${page.slug}.png`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/og/compare/${page.slug}.png`],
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

export default async function ComparisonPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const page = comparisonBySlug.get(slug);
  if (!page) notFound();

  const tools = page.toolSlugs
    .map((toolSlug) => toolBySlug.get(canonicalToolSlug(toolSlug)))
    .filter((tool): tool is Tool => Boolean(tool));
  const primaryTool = tools[0];
  const related = relatedComparisonPages(page);
  const url = `${BASE}/compare/${page.slug}`;
  const modified = `${page.reviewed}T00:00:00.000Z`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${page.a.name} vs ${page.b.name}`,
        description: firstSentence(page.verdict),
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
        headline: `${page.a.name} vs ${page.b.name}: which should you use?`,
        description: page.intro,
        datePublished: modified,
        dateModified: modified,
        inLanguage: "en",
        author: { "@id": `${BASE}#organization` },
        publisher: { "@id": `${BASE}#organization` },
        mainEntityOfPage: { "@id": `${url}#webpage` },
        about: [page.a.name, page.b.name],
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE },
          {
            "@type": "ListItem",
            position: 2,
            name: "Compare formats",
            item: `${BASE}/compare`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `${page.a.name} vs ${page.b.name}`,
            item: url,
          },
        ],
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
          <Link href="/compare" className="hover:text-ink">
            Compare
          </Link>
          <span className="text-muted/30">/</span>
          <span className="truncate text-ink">
            {page.a.name} vs {page.b.name}
          </span>
        </nav>

        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mono-label text-brand">Format comparison</p>
            <h1 className="serif mt-2 text-4xl leading-[0.95] tracking-[-0.03em] sm:text-5xl">
              {page.a.name} vs {page.b.name}
            </h1>
            <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-muted">
              {page.a.summary} {page.b.summary}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[10.5px] text-muted">
              <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5">
                <Clock3 className="h-3 w-3 text-brand" />
                Reviewed {reviewedLabel(page.reviewed)}
              </span>
              <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5">
                <ShieldCheck className="h-3 w-3 text-brand" />
                Facts checked against format specs
              </span>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {primaryTool && (
              <Link
                href={`/tools/${primaryTool.slug}`}
                className="depth-ink inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
              >
                <Sparkles className="h-3.5 w-3.5 text-lime" />
                Open {primaryTool.name}
              </Link>
            )}
            <Link
              href="/compare"
              className="depth-raised inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-2 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All comparisons
            </Link>
          </div>
        </div>
      </header>

      <EditorialSection id="quick-answer" eyebrow="Quick verdict">
        <p className="max-w-[72ch] border-l-2 border-lime-deep pl-4 text-[15px] leading-relaxed text-ink/85">
          {page.verdict}
        </p>
        <p className="mt-4 max-w-[72ch] text-[13.5px] leading-relaxed text-muted">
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

      <EditorialSection
        title={`${page.a.name} vs ${page.b.name} at a glance`}
        wide
      >
        <FormatComparisonTable
          aLabel={page.a.name}
          bLabel={page.b.name}
          rows={page.rows}
        />
      </EditorialSection>

      <EditorialSection title="Which should you choose?" wide>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { title: `Choose ${page.a.name} if…`, items: page.chooseA },
            { title: `Choose ${page.b.name} if…`, items: page.chooseB },
          ].map((column) => (
            <div
              key={column.title}
              className="depth-card rounded-2xl border border-ink/10 bg-card p-5"
            >
              <h3 className="text-[13px] font-semibold">{column.title}</h3>
              <ul className="mt-3 space-y-2">
                {column.items.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-[12.5px] leading-relaxed text-muted"
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime-deep" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </EditorialSection>

      <EditorialSection
        eyebrow="The technical difference"
        title="What is actually changing inside the file"
      >
        <div className="space-y-5">
          {page.technical.map((section) => (
            <div key={section.heading}>
              <h3 className="text-[13px] font-semibold">{section.heading}</h3>
              <p className="mt-1.5 max-w-[75ch] text-[13px] leading-relaxed text-muted">
                {section.body}
              </p>
            </div>
          ))}
        </div>
      </EditorialSection>

      <EditorialSection eyebrow="Gotchas" title="What usually goes wrong">
        <ul className="space-y-2.5">
          {page.gotchas.map((gotcha) => (
            <li
              key={gotcha}
              className="flex gap-2 text-[13px] leading-relaxed text-muted"
            >
              <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/40" />
              <span>{gotcha}</span>
            </li>
          ))}
        </ul>
      </EditorialSection>

      <EditorialSection
        eyebrow="Do it now"
        title={`Convert between ${page.a.name} and ${page.b.name}`}
        wide
      >
        <ol className="space-y-3">
          {page.steps.map((step, index) => (
            <li
              key={step}
              className="flex gap-3 text-[13px] leading-relaxed text-muted"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-[9px] text-paper">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap gap-2">
          {tools.map((tool) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="depth-raised inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-2 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
            >
              {tool.name}
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          ))}
        </div>
      </EditorialSection>

      <FaqGrid faqs={page.faqs} />

      {related.length > 0 && (
        <EditorialSection
          eyebrow="Keep comparing"
          title="Related comparisons"
          wide
        >
          <ul className="grid gap-2 sm:grid-cols-2">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/compare/${item.slug}`}
                  className="depth-card flex items-center justify-between gap-2 rounded-xl border border-ink/10 bg-card p-3.5 text-[12.5px] font-medium transition hover:border-ink/25"
                >
                  {item.a.name} vs {item.b.name}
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
              Related browser tools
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

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ShieldCheck, Sparkles } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { GridFillers } from "@/components/grid-fillers";
import { categories, categoryBySlug, toolsInCategory } from "@/lib/registry";
import { categoryTheme } from "@/lib/site/category-theme";
import { toolCardBackground } from "@/lib/site/tool-tint";
import { canonicalToolSlug } from "@/lib/seo/seo-canonical";
import { guidesForCategory } from "@/lib/seo/seo-pages";
import { CategoryToolChooser } from "@/components/category-tool-chooser";
import { studioKindForCategory } from "@/lib/site/studio-router";
import { STUDIOS_ENABLED } from "@/lib/site/studio-access";

type Params = { slug: string };

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = categoryBySlug.get(slug);
  if (!category) return {};
  const count = toolsInCategory(slug).length;
  const title = `${category.name} tools — ${count} free browser tools`;
  const description = `${category.description} ${count} free ${category.name.toLowerCase()} tools that run entirely in your browser. No uploads, no account, no install.`;
  return {
    title,
    description,
    keywords: [
      `${category.name} tools`,
      "free online tools",
      "browser tools",
      "no upload",
      category.name,
    ],
    authors: [{ name: "utils.sbs" }],
    category: category.name,
    alternates: { canonical: `/category/${slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `${BASE}/category/${slug}`,
    },
    twitter: { card: "summary_large_image", title, description },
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

export default async function CategoryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const category = categoryBySlug.get(slug);
  if (!category) notFound();

  const items = toolsInCategory(slug);
  const guides = guidesForCategory(slug);
  const guideCount =
    guides.comparisons.length + guides.alternatives.length + guides.best.length;
  const theme = categoryTheme(slug);
  const studioKind = studioKindForCategory(slug);
  const others = categories.filter((item) => item.slug !== slug).slice(0, 6);
  const reviewed = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const faqs = [
    {
      question: `Are ${category.name.toLowerCase()} tools free?`,
      answer: `Yes. Every ${category.name.toLowerCase()} tool on utils.sbs is free, requires no account, and has no per-file or per-use charge.`,
    },
    {
      question: `Are my files uploaded when I use a ${category.name.toLowerCase()} tool?`,
      answer: `No. The tools are designed to process input in the browser whenever the platform API allows it. Files are not uploaded to a server for processing.`,
    },
    {
      question: `Do I need to install anything to use these tools?`,
      answer: `No. Everything runs in a modern web browser. Open a tool page, use the workspace, and download the result.`,
    },
    {
      question: `How do I choose the right ${category.name.toLowerCase()} tool?`,
      answer: `Each tool page describes what it does, its input and output formats, the engine it uses, and its limitations. Start with the description that matches your job, then open the tool page for the workspace and step-by-step guide.`,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${BASE}/category/${slug}#page`,
        name: `${category.name} tools`,
        description: category.description,
        url: `${BASE}/category/${slug}`,
        isPartOf: { "@id": `${BASE}#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: items.length,
          itemListElement: items.map((tool, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: tool.name,
            description: tool.description,
            url: `${BASE}/tools/${canonicalToolSlug(tool.slug)}`,
          })),
        },
        breadcrumb: { "@id": `${BASE}/category/${slug}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${BASE}/category/${slug}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE },
          {
            "@type": "ListItem",
            position: 2,
            name: "Categories",
            item: `${BASE}/categories`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: category.name,
            item: `${BASE}/category/${slug}`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${BASE}/category/${slug}#faq`,
        mainEntity: faqs.map((faq) => ({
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

      <header className="relative overflow-hidden border-b border-dashed border-ink/20">
        <div
          className="absolute -right-20 -top-24 h-64 w-64 rounded-full opacity-30 blur-[70px]"
          style={{ background: category.accent }}
          aria-hidden="true"
        />
        <div className="relative px-5 py-8 sm:px-8 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[11px] text-muted"
          >
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
            <span className="text-muted/30">/</span>
            <Link href="/tools" className="hover:text-ink">
              All tools
            </Link>
            <span className="text-muted/30">/</span>
            <span className="text-ink">{category.name}</span>
          </nav>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-ink/15"
                style={{ background: category.accent }}
              >
                <CategoryIcon name={category.icon} className="h-5 w-5" />
              </span>
              <h1 className="serif text-5xl leading-[0.9] tracking-[-0.04em] sm:text-6xl">
                {category.name}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-dashed border-ink/25 bg-white px-2.5 py-1.5 text-[10.5px] text-muted">
                <ShieldCheck className="h-3 w-3 text-brand" />
                Runs on-device
              </span>
              {STUDIOS_ENABLED && studioKind && (
                <Link
                  href={`/studio/${studioKind}`}
                  className="depth-ink inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[10.5px] font-medium text-paper hover:bg-ink-soft"
                >
                  <Sparkles className="h-3 w-3 text-lime" />
                  Open studio
                </Link>
              )}
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted">
            {category.description}
          </p>
          <p className="mt-3 max-w-2xl text-[12px] leading-relaxed text-muted/80">
            {items.length} free {category.name.toLowerCase()} tools. Every tool
            runs in your browser, works without an account, and processes files
            locally whenever the browser allows it.
          </p>
          <p className="mt-3 text-[10.5px] text-muted/70">
            By the utils.sbs team · Reviewed {reviewed}
          </p>
        </div>
      </header>

      <CategoryToolChooser categoryName={category.name} tools={items} />

      <section aria-labelledby="tools-heading">
        <div className="px-5 py-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="mono-label text-brand">The shelf</p>
              <h2
                id="tools-heading"
                className="serif mt-1 text-3xl leading-none tracking-[-0.03em]"
              >
                All {category.name.toLowerCase()} tools
              </h2>
            </div>
            <p className="text-[11px] text-muted">
              {items.length} tools · updated for {new Date().getFullYear()}
            </p>
          </div>
        </div>

        <ul className="collapsed-grid list-none grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((tool, index) => (
            <li key={tool.slug} className="min-w-0">
              <Link
                href={`/tools/${canonicalToolSlug(tool.slug)}`}
                className="group flex h-full w-full flex-col bg-white p-4 text-left transition-colors hover:bg-paper-2/50"
                style={{
                  backgroundImage: toolCardBackground(theme, index),
                }}
              >
                <span className="flex w-full items-start justify-between gap-2">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-white"
                    style={{
                      background: `linear-gradient(145deg, color-mix(in srgb, white 20%, ${theme.tile}) 0%, ${theme.tile} 55%, color-mix(in srgb, black 8%, ${theme.tile}) 100%)`,
                      boxShadow: `0 8px 16px -12px ${theme.shadow}`,
                    }}
                  >
                    <CategoryIcon name={category.icon} className="h-4 w-4" />
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                </span>
                <span className="mt-3 flex items-baseline gap-2">
                  <span className="text-[13px] font-medium">{tool.name}</span>
                  {tool.badge && (
                    <span className="rounded-full bg-paper-2 px-1.5 py-px font-mono text-[8px] uppercase tracking-[0.1em] text-muted">
                      {tool.badge}
                    </span>
                  )}
                </span>
                <span className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted">
                  {tool.description}
                </span>
              </Link>
            </li>
          ))}
          <GridFillers count={items.length} as="li" />
        </ul>
      </section>

      {guideCount > 0 && (
        <section className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mono-label text-brand">Guides</p>
              <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
                Choose the right {category.name.toLowerCase()} tool
              </h2>
            </div>
            <p className="text-[11px] text-muted">
              {guideCount} comparison{guideCount === 1 ? "" : "s"} and guide
              {guideCount === 1 ? "" : "s"}
            </p>
          </div>

          <ul className="mt-4 grid list-none gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {guides.comparisons.map((guide) => (
              <li key={`compare-${guide.slug}`} className="min-w-0">
                <Link
                  href={`/compare/${guide.slug}`}
                  className="depth-card group flex h-full flex-col rounded-xl border border-ink/10 bg-card p-4 transition hover:border-ink/25"
                >
                  <p className="mono-label text-[9px] text-muted/60">
                    Compare formats
                  </p>
                  <p className="mt-1 text-[13px] font-medium">
                    {guide.a.name} vs {guide.b.name}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted">
                    {guide.verdict}
                  </p>
                  <span className="mt-auto pt-3 text-[10.5px] font-medium text-ink">
                    Read comparison →
                  </span>
                </Link>
              </li>
            ))}

            {guides.alternatives.map((guide) => (
              <li key={`alt-${guide.slug}`} className="min-w-0">
                <Link
                  href={`/alternatives/${guide.slug}`}
                  className="depth-card group flex h-full flex-col rounded-xl border border-ink/10 bg-card p-4 transition hover:border-ink/25"
                >
                  <p className="mono-label text-[9px] text-muted/60">
                    Alternatives
                  </p>
                  <p className="mt-1 text-[13px] font-medium">
                    Alternatives to {guide.competitor.name}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted">
                    {guide.intro}
                  </p>
                  <span className="mt-auto pt-3 text-[10.5px] font-medium text-ink">
                    Compare options →
                  </span>
                </Link>
              </li>
            ))}

            {guides.best.map((guide) => (
              <li key={`best-${guide.slug}`} className="min-w-0">
                <Link
                  href={`/best/${guide.slug}`}
                  className="depth-card group flex h-full flex-col rounded-xl border border-ink/10 bg-card p-4 transition hover:border-ink/25"
                >
                  <p className="mono-label text-[9px] text-muted/60">
                    Best tools
                  </p>
                  <p className="mt-1 text-[13px] font-medium">{guide.title}</p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted">
                    {guide.intro}
                  </p>
                  <span className="mt-auto pt-3 text-[10.5px] font-medium text-ink">
                    Read roundup →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section
        aria-labelledby="about-heading"
        className="border-b border-dashed border-ink/20 px-5 py-8 sm:px-8 lg:px-10"
      >
        <div className="max-w-3xl">
          <p className="mono-label text-brand">How this shelf works</p>
          <h2
            id="about-heading"
            className="serif mt-2 text-3xl leading-none tracking-[-0.03em]"
          >
            About {category.name.toLowerCase()} tools
          </h2>
          <div className="mt-4 space-y-3 text-[13px] leading-relaxed text-muted">
            <p>
              {category.name} tools handle the small, repeatable jobs that show
              up between real work: {category.tagline.toLowerCase()}. They are
              built as focused utilities, so each page does one job without
              asking you to create an account or install software.
            </p>
            <p>
              Open a tool, add your input, adjust the settings, and download the
              result. Processing happens in the browser using the platform APIs
              available for that file type. Files are not uploaded to a server,
              so the tool keeps working offline once the page has loaded.
            </p>
            <p>
              Looking for something else? Browse the full{" "}
              <Link
                href="/tools"
                className="font-medium text-ink underline decoration-line underline-offset-2 hover:decoration-ink"
              >
                tool index
              </Link>{" "}
              or search the catalogue from the{" "}
              <Link
                href="/"
                className="font-medium text-ink underline decoration-line underline-offset-2 hover:decoration-ink"
              >
                homepage
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-heading">
        <div className="px-5 py-6 sm:px-8 lg:px-10">
          <h2 id="faq-heading" className="serif text-3xl tracking-[-0.03em]">
            {category.name} tool questions
          </h2>
        </div>
        <ul className="collapsed-grid list-none grid-cols-1 border-x border-dashed border-ink/20 sm:grid-cols-2">
          {faqs.map((faq) => (
            <li key={faq.question} className="min-w-0">
              <div className="h-full bg-white p-4">
                <h3 className="text-[12.5px] font-medium">{faq.question}</h3>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                  {faq.answer}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-5 py-6 sm:px-8 lg:px-10">
        <h2 className="serif text-2xl tracking-[-0.03em]">Keep wandering</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {others.map((other) => (
            <Link
              key={other.slug}
              href={`/category/${other.slug}`}
              className="depth-raised rounded-full border border-line bg-card px-3 py-2 text-xs text-muted transition hover:border-ink/30 hover:text-ink"
            >
              {other.name}
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}

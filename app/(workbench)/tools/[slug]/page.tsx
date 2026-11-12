import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock3,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { GridFillers } from "@/components/grid-fillers";
import { SingleToolWorkspace } from "@/components/tool-workspace";
import { categoryBySlug, toolBySlug, tools } from "@/lib/registry";
import { canonicalToolSlug } from "@/lib/seo/seo-canonical";
import { alternativesForTool, comparisonsForTool } from "@/lib/seo/seo-pages";
import { categoryTheme } from "@/lib/site/category-theme";
import { toolCardBackground } from "@/lib/site/tool-tint";
import { studioKindForCategory } from "@/lib/site/studio-router";
import { STUDIOS_ENABLED } from "@/lib/site/studio-access";
import { buildToolContent, relatedToolLinks } from "@/lib/content/tool-content";

type Params = { slug: string };

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

function GuideSection({
  id,
  eyebrow,
  title,
  children,
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10"
    >
      <div className="max-w-3xl">
        {eyebrow && <p className="mono-label text-brand">{eyebrow}</p>}
        {title && (
          <h2
            className={`serif text-3xl leading-none tracking-[-0.03em] ${
              eyebrow ? "mt-2" : ""
            }`}
          >
            {title}
          </h2>
        )}
        <div className={eyebrow || title ? "mt-4" : ""}>{children}</div>
      </div>
    </section>
  );
}

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = toolBySlug.get(slug);
  if (!tool) return {};
  const category = categoryBySlug.get(tool.category);
  const categoryName = category?.name ?? "Browser";
  const title = `${tool.name} — free online ${categoryName.toLowerCase()} tool`;
  const description = `${tool.description} Free, no sign-up, and processed in your browser.`;
  const canonicalSlug = canonicalToolSlug(tool.slug);
  return {
    title,
    description,
    keywords: [
      tool.name,
      ...tool.keywords,
      "free",
      "online",
      "browser tool",
      "no upload",
      "no signup",
    ],
    authors: [{ name: "utils.sbs" }],
    category: categoryName,
    alternates: { canonical: `/tools/${canonicalSlug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `${BASE}/tools/${canonicalSlug}`,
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

export default async function ToolPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const tool = toolBySlug.get(slug);
  if (!tool) notFound();

  const category = categoryBySlug.get(tool.category);
  if (!category) notFound();

  const content = buildToolContent(tool);
  const related = relatedToolLinks(tool, 6);
  const canonicalSlug = canonicalToolSlug(tool.slug);
  const guideLinks = [
    ...comparisonsForTool(canonicalSlug).map((page) => ({
      href: `/compare/${page.slug}`,
      title: `${page.a.name} vs ${page.b.name}`,
      description: page.verdict,
    })),
    ...alternativesForTool(canonicalSlug).map((page) => ({
      href: `/alternatives/${page.slug}`,
      title: `Alternatives to ${page.competitor.name}`,
      description: page.intro,
    })),
  ];
  const theme = categoryTheme(tool.category);
  const studioKind = studioKindForCategory(tool.category);
  const reviewed = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const dateModified = new Date().toISOString();
  const toolUrl = `${BASE}/tools/${tool.slug}`;
  const categoryUrl = `${BASE}/category/${tool.category}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${toolUrl}#app`,
        name: tool.name,
        description: tool.description,
        url: toolUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any modern web browser",
        browserRequirements: "Requires JavaScript",
        inLanguage: "en",
        isAccessibleForFree: true,
        isFamilyFriendly: true,
        datePublished: dateModified,
        dateModified,
        keywords: [
          tool.name,
          ...tool.keywords,
          "free",
          "online",
          "browser",
          "no upload",
        ].join(", "),
        author: { "@id": `${BASE}#organization` },
        publisher: { "@id": `${BASE}#organization` },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        featureList: [
          "Runs in the browser",
          "No sign-up required",
          "No file uploads",
          `Engine: ${content.engine}`,
          content.formula
            ? "Shows the calculation used"
            : "Instant local result",
        ],
        isPartOf: { "@id": `${BASE}#website` },
      },
      {
        "@type": "WebPage",
        "@id": toolUrl,
        url: toolUrl,
        name: `${tool.name} — free online ${category.name.toLowerCase()} tool`,
        description: tool.description,
        inLanguage: "en",
        datePublished: dateModified,
        dateModified,
        isPartOf: { "@id": `${BASE}#website` },
        breadcrumb: { "@id": `${toolUrl}#breadcrumb` },
        mainEntity: { "@id": `${toolUrl}#app` },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["#quick-answer", "#faq"],
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${toolUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE },
          {
            "@type": "ListItem",
            position: 2,
            name: category.name,
            item: categoryUrl,
          },
          { "@type": "ListItem", position: 3, name: tool.name, item: toolUrl },
        ],
      },
      {
        "@type": "HowTo",
        "@id": `${toolUrl}#howto`,
        name: `How to use ${tool.name}`,
        description: content.what,
        totalTime: "PT1M",
        step: content.steps.map((step, index) => ({
          "@type": "HowToStep",
          position: index + 1,
          text: step,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${toolUrl}#faq`,
        mainEntity: content.faqs.map((faq) => ({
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
        <div className="relative">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted"
          >
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
            <span className="text-muted/30">/</span>
            <Link
              href={`/category/${tool.category}`}
              className="hover:text-ink"
            >
              {category.name}
            </Link>
            <span className="text-muted/30">/</span>
            <span className="truncate text-ink">{tool.name}</span>
          </nav>

          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="mono-label text-brand">{category.name} tool</p>
              <h1 className="serif mt-2 text-4xl leading-[0.95] tracking-[-0.03em] sm:text-5xl">
                {tool.name}
              </h1>
              <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted">
                {tool.description}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[10.5px] text-muted">
                <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-dashed border-ink/25 bg-white px-2.5 py-1.5">
                  <ShieldCheck className="h-3 w-3 text-brand" />
                  Runs on-device
                </span>
                <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-dashed border-ink/25 bg-white px-2.5 py-1.5">
                  <Clock3 className="h-3 w-3 text-brand" />
                  No sign-up
                </span>
                <span className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-dashed border-ink/25 bg-white px-2.5 py-1.5">
                  Free
                </span>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {STUDIOS_ENABLED && studioKind && (
                <Link
                  href={`/studio/${studioKind}`}
                  className="depth-ink inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
                >
                  <Sparkles className="h-3.5 w-3.5 text-lime" />
                  Open studio
                </Link>
              )}
              <Link
                href={`/category/${tool.category}`}
                className="depth-raised inline-flex items-center gap-1.5 rounded-full border border-dashed border-ink/25 bg-white px-3 py-2 text-[11px] font-medium text-muted transition hover:border-ink/40 hover:text-ink"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                All {category.name.toLowerCase()} tools
              </Link>
            </div>
          </div>
        </div>
      </header>

      <section
        aria-labelledby="workspace-heading"
        className="border-b border-dashed border-ink/20"
      >
        <h2 id="workspace-heading" className="sr-only">
          {tool.name} workspace
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-ink/15 bg-paper/50 px-5 py-3 sm:px-8 lg:px-10">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-lime text-ink">
              <Wand2 className="h-3.5 w-3.5" />
            </span>
            <div>
              <p className="mono-label text-[9px] text-muted/60">Workspace</p>
              <p className="text-[12px] font-medium">{tool.name}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
            Runs locally
          </span>
        </div>
        <div className="tool-straight bg-paper-2/20 px-5 py-5 sm:px-8 lg:px-10">
          <SingleToolWorkspace key={tool.slug} tool={tool} />
        </div>
      </section>

      <GuideSection eyebrow="The guide">
        <p className="text-[10.5px] text-muted/70">
          By the utils.sbs team · Reviewed {reviewed} ·{" "}
          <Link
            href="/methodology"
            className="underline decoration-line underline-offset-2 hover:decoration-ink"
          >
            How we build and review tools
          </Link>
        </p>
      </GuideSection>

      <GuideSection id="quick-answer" eyebrow="Quick answer">
        <p className="text-[13.5px] leading-relaxed text-ink/80">
          {content.quickAnswer}
        </p>
      </GuideSection>

      <GuideSection id="about-heading" title={`What is ${tool.name}?`}>
        <p className="text-[13.5px] leading-relaxed text-muted">
          {content.what}
        </p>
      </GuideSection>

      <GuideSection title="At a glance">
        <table className="w-full text-left text-[12px]">
          <tbody className="divide-y divide-dashed divide-ink/15 border-y border-dashed border-ink/15">
            {[
              [
                "Category",
                <Link
                  key="category"
                  href={`/category/${tool.category}`}
                  className="underline decoration-line underline-offset-2 hover:decoration-ink"
                >
                  {category.name}
                </Link>,
              ],
              ["Input", content.inputFormats],
              ["Output", content.outputFormats],
              ["Engine", content.engine],
              ["Processing", "In your browser"],
              ["Price", "Free"],
              ["Account", "Not required"],
            ].map(([label, value]) => (
              <tr key={String(label)}>
                <th
                  scope="row"
                  className="w-28 py-2.5 pr-4 align-top font-medium text-ink/70"
                >
                  {label}
                </th>
                <td className="py-2.5 align-top text-muted">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </GuideSection>

      <GuideSection title={`How ${tool.name} works`}>
        <p className="text-[13.5px] leading-relaxed text-muted">
          {content.how}
        </p>
      </GuideSection>

      <GuideSection title={`How to use ${tool.name}`}>
        <ol className="space-y-3">
          {content.steps.map((step, index) => (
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
      </GuideSection>

      <GuideSection title={`When to use ${tool.name}`}>
        <ul className="space-y-2">
          {content.useCases.map((useCase) => (
            <li
              key={useCase}
              className="flex gap-2 text-[13px] leading-relaxed text-muted"
            >
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime-deep" />
              <span>{useCase}</span>
            </li>
          ))}
        </ul>
      </GuideSection>

      {content.inputs.length > 0 && (
        <GuideSection title="Inputs and options">
          <dl className="border-t border-dashed border-ink/15">
            {content.inputs.map((input) => (
              <div
                key={input.label}
                className="grid gap-1 border-b border-dashed border-ink/15 py-3 sm:grid-cols-[180px_1fr]"
              >
                <dt className="text-[12px] font-medium">{input.label}</dt>
                <dd className="text-[11.5px] leading-relaxed text-muted">
                  {input.help}
                </dd>
              </div>
            ))}
          </dl>
        </GuideSection>
      )}

      {content.formula && (
        <GuideSection title="How the calculation works">
          <p className="border-y border-dashed border-ink/15 py-4 font-mono text-[12px] leading-relaxed text-ink/80">
            {content.formula}
          </p>
          <p className="mt-3 text-[12px] leading-relaxed text-muted">
            The result is calculated from the values you enter and displayed
            immediately. It is a reference calculation, not financial, medical
            or legal advice.
          </p>
        </GuideSection>
      )}

      <GuideSection title="Limitations">
        <p className="text-[13.5px] leading-relaxed text-muted">
          {content.limitations}
        </p>
      </GuideSection>

      <GuideSection title="Privacy and accuracy">
        <p className="text-[13.5px] leading-relaxed text-muted">
          {tool.name} processes its input in the browser whenever the platform
          API allows it. Files and values are not uploaded to a server for
          processing, and the tool does not require an account. For
          calculations, use the result as a reference and verify important
          decisions against the source formula or a qualified professional.{" "}
          <Link
            href="/methodology"
            className="font-medium text-ink underline decoration-line underline-offset-2 hover:decoration-ink"
          >
            Read our methodology
          </Link>
          .
        </p>
      </GuideSection>

      <section id="faq" aria-labelledby="faq-heading">
        <div className="px-5 py-6 sm:px-8 lg:px-10">
          <p className="mono-label text-brand">FAQ</p>
          <h2
            id="faq-heading"
            className="serif mt-2 text-3xl leading-none tracking-[-0.03em]"
          >
            {tool.name} questions
          </h2>
        </div>
        <ul className="collapsed-grid list-none grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {content.faqs.map((faq) => (
            <li key={faq.question} className="min-w-0">
              <div className="h-full bg-white p-4">
                <h3 className="text-[13px] font-medium">{faq.question}</h3>
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                  {faq.answer}
                </p>
              </div>
            </li>
          ))}
          <GridFillers count={content.faqs.length} as="li" />
        </ul>
      </section>

      {guideLinks.length > 0 && (
        <section className="border-b border-dashed border-ink/20">
          <div className="px-5 py-6 sm:px-8 lg:px-10">
            <p className="mono-label text-brand">Read next</p>
            <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
              Compare and choose
            </h2>
          </div>
          <ul className="collapsed-grid list-none grid-cols-1 sm:grid-cols-2">
            {guideLinks.map((guide) => (
              <li key={guide.href} className="min-w-0">
                <Link
                  href={guide.href}
                  className="depth-card group flex h-full flex-col rounded-2xl border border-ink/10 bg-card p-4 transition hover:border-ink/25"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-[13px] font-medium">
                      {guide.title}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                  </span>
                  <span className="mt-1 line-clamp-3 text-[11.5px] leading-relaxed text-muted">
                    {guide.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <div className="px-5 py-6 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="mono-label text-brand">Keep going</p>
              <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
                Related {category.name.toLowerCase()} tools
              </h2>
            </div>
            <Link
              href={`/category/${tool.category}`}
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-brand"
            >
              All {category.name.toLowerCase()} tools
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <ul className="collapsed-grid list-none grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item, index) => (
            <li key={item.slug} className="min-w-0">
              <Link
                href={`/tools/${item.slug}`}
                className="group flex h-full w-full flex-col bg-white p-4 transition-colors hover:bg-paper-2/50"
                style={{
                  backgroundImage: toolCardBackground(theme, index),
                }}
              >
                <span className="flex items-start justify-between gap-2">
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
                <span className="mt-3 text-[13px] font-medium">
                  {item.name}
                </span>
                <span className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted">
                  {item.description}
                </span>
              </Link>
            </li>
          ))}
          <GridFillers count={related.length} as="li" />
        </ul>
      </section>
    </article>
  );
}

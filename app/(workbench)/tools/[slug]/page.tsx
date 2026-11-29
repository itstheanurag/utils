import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, ShieldCheck } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { FaqGrid } from "@/components/editorial/tables";
import { SingleToolWorkspace } from "@/components/tool-workspace";
import { categoryBySlug, toolBySlug, tools } from "@/lib/registry";
import { canonicalToolSlug } from "@/lib/seo/seo-canonical";
import { alternativesForTool, comparisonsForTool } from "@/lib/seo/seo-pages";
import { categoryTheme } from "@/lib/site/category-theme";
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

export const dynamicParams = false;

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

      <header className="relative overflow-hidden border-b border-dashed border-ink/20 px-5 py-5 sm:px-8 sm:py-6 lg:px-10">
        <div className="relative">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted"
          >
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
            <span className="text-muted/40" aria-hidden="true">
              /
            </span>
            <Link
              href={`/category/${tool.category}`}
              className="hover:text-ink"
            >
              {category.name}
            </Link>
            <span className="text-muted/40" aria-hidden="true">
              /
            </span>
            <span className="truncate text-ink">{tool.name}</span>
          </nav>

          <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="mono-label text-brand">{category.name} tool</p>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-lime-deep"
                    aria-hidden="true"
                  />
                  Runs on-device · No sign-up · Free
                </span>
              </div>
              <h1 className="serif mt-1.5 text-balance text-3xl leading-[0.98] tracking-[-0.03em] sm:text-5xl">
                {tool.name}
              </h1>
              <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted">
                {tool.description}
              </p>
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
        <div className="tool-straight bg-paper-2/20 px-4 py-4 sm:px-8 sm:py-6 lg:px-10">
          <SingleToolWorkspace key={tool.slug} tool={tool} />
        </div>
      </section>

      <section className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
          <div id="quick-answer" className="scroll-mt-16 lg:scroll-mt-4">
            <p className="mono-label text-brand">Quick answer</p>
            <p className="mt-2.5 text-[14px] leading-relaxed text-ink/85 sm:text-[13.5px]">
              {content.quickAnswer}
            </p>
            <p className="mt-4 text-[11px] text-muted">
              By the utils.sbs team · Reviewed {reviewed} ·{" "}
              <Link
                href="/methodology"
                className="underline decoration-line underline-offset-2 hover:decoration-ink"
              >
                How we build and review tools
              </Link>
            </p>
          </div>

          <div>
            <h2 className="serif text-2xl leading-none tracking-[-0.03em]">
              At a glance
            </h2>
            <table className="mt-3 w-full text-left text-[12px]">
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
                  ["Price", "Free · no account"],
                ].map(([label, value]) => (
                  <tr key={String(label)}>
                    <th
                      scope="row"
                      className="w-24 py-2 pr-3 align-top font-medium text-ink/75"
                    >
                      {label}
                    </th>
                    <td className="py-2 align-top text-muted">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <GuideSection id="about-heading" title={`What is ${tool.name}?`}>
        <p className="text-[13.5px] leading-relaxed text-muted">
          {content.what}
        </p>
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

      <FaqGrid faqs={content.faqs} title={`${tool.name} questions`} />

      {guideLinks.length > 0 && (
        <section className="border-b border-dashed border-ink/20">
          <div className="px-5 py-6 sm:px-8 lg:px-10">
            <p className="mono-label text-brand">Read next</p>
            <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
              Compare and choose
            </h2>
          </div>
          <ul className="grid list-none grid-cols-1 gap-3 px-5 pb-6 sm:grid-cols-2 sm:gap-4 sm:px-8 lg:px-10">
            {guideLinks.map((guide) => (
              <li key={guide.href} className="min-w-0">
                <Link
                  href={guide.href}
                  className="depth-card group flex h-full flex-col rounded-xl border border-ink/10 bg-card p-4 transition-colors hover:border-ink/25 hover:bg-paper-2/40 sm:p-5"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-[13px] font-medium">
                      {guide.title}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                  </span>
                  <span className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted">
                    {guide.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="px-5 py-7 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="mono-label text-brand">Keep going</p>
            <h2 className="serif mt-1 text-balance text-3xl leading-none tracking-[-0.03em]">
              Related {category.name.toLowerCase()} tools
            </h2>
          </div>
          <Link
            href={`/category/${tool.category}`}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-[12.5px] font-semibold text-ink transition-colors hover:text-brand sm:min-h-0 sm:text-[12px]"
          >
            All {category.name.toLowerCase()} tools
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <ul className="mt-5 grid list-none grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-3">
          {related.map((item) => (
            <li key={item.slug} className="min-w-0">
              <Link
                href={`/tools/${item.slug}`}
                className="depth-card depth-card-hover group flex h-full items-start gap-3.5 rounded-xl border border-ink/10 bg-white p-3.5 transition-[border-color,transform] duration-150 hover:border-ink/25 active:scale-[0.99] sm:p-4"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white transition-transform duration-150 group-hover:-rotate-3"
                  style={{
                    background: `linear-gradient(145deg, color-mix(in srgb, white 20%, ${theme.tile}) 0%, ${theme.tile} 55%, color-mix(in srgb, black 8%, ${theme.tile}) 100%)`,
                    boxShadow: `0 8px 16px -12px ${theme.shadow}`,
                  }}
                >
                  <CategoryIcon name={category.icon} className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-ink group-hover:text-brand">
                      {item.name}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-muted/60 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand"
                    />
                  </span>
                  <span className="mt-1 line-clamp-2 block text-[12px] leading-relaxed text-muted">
                    {item.description}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

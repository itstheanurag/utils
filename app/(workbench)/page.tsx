import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  CategoryWheel,
  type WheelShelf,
} from "@/components/landing/category-wheel";
import { HomeShowcase } from "@/components/landing/home-showcase";
import { LandingFaq } from "@/components/landing/landing-faq";
import { HoneycombIcons } from "@/components/landing/honeycomb-icons";
import { LandingStudios } from "@/components/landing/landing-studios";
import { categoryTheme } from "@/lib/site/category-theme";
import { landingFaqs } from "@/lib/site/landing-faqs";

import {
  TOOL_COUNT,
  categories,
  categoryBySlug,
  featuredTools,
  toolsInCategory,
} from "@/lib/registry";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const shelves: WheelShelf[] = categories.map((category) => ({
  slug: category.slug,
  name: category.name,
  tagline: category.tagline,
  description: category.description,
  icon: category.icon,
  count: toolsInCategory(category.slug).length,
  theme: categoryTheme(category.slug),
  tools: toolsInCategory(category.slug)
    .slice(0, 8)
    .map((tool) => ({ slug: tool.slug, name: tool.name })),
}));

const popular = featuredTools.slice(0, 9).map((tool) => ({
  slug: tool.slug,
  name: tool.name,
  category: tool.category,
  categoryName: categoryBySlug.get(tool.category)?.name ?? tool.category,
  icon: categoryBySlug.get(tool.category)?.icon ?? "Sparkles",
  theme: categoryTheme(tool.category),
  description: tool.description,
}));

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: landingFaqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

export default function HomePage() {
  return (
    <>
      <h1 className="sr-only">
        Free local-first online tools for images, PDFs, video, audio, text, code
        and everyday small jobs
      </h1>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <CategoryWheel shelves={shelves} />

      <LandingStudios />

      <HomeShowcase
        tools={popular}
        shelves={shelves.slice(0, 9)}
        totalTools={TOOL_COUNT}
      />

      <LandingFaq />

      <section className="border-b border-dashed border-ink/20 px-5 py-10 sm:px-8 lg:px-10">
        <div className="depth-card relative overflow-hidden rounded-2xl border border-ink/10 bg-white p-6 sm:p-8">
          <HoneycombIcons className="absolute right-0 top-0 hidden translate-x-1/2 -translate-y-1/2 lg:block" />
          <div className="relative max-w-2xl">
            <p className="mono-label text-brand">Start anywhere</p>
            <h2 className="serif mt-2 text-balance text-4xl leading-[0.95] tracking-[-0.035em] sm:text-5xl">
              One tab.
              <br />
              Every small job.
            </h2>
            <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted sm:text-[13.5px]">
              Open a tool, finish the job and close the tab. No account, no
              upload step and no waiting for a server. If something is missing,
              ask for it.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/tools"
                className="depth-ink inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-[13px] font-semibold text-paper transition-[background-color,transform] duration-150 hover:bg-ink-soft active:scale-[0.97] sm:min-h-0 sm:text-[12px]"
              >
                Browse all {TOOL_COUNT} tools
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-line bg-white px-4 py-2.5 text-[13px] font-medium text-muted transition-[border-color,color,transform] duration-150 hover:border-ink/30 hover:text-ink active:scale-[0.97] sm:min-h-0 sm:text-[12px]"
              >
                Request a tool
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

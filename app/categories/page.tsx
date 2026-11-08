import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories, toolsInCategory, TOOL_COUNT } from "@/lib/registry";
import { CategoryCard } from "@/components/category-card";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const metadata: Metadata = {
  title: "All categories",
  description: `Explore ${categories.length} tool categories on utils — image, PDF, video, audio, data, SEO, design and more.`,
  alternates: { canonical: "/categories" },
  openGraph: {
    type: "website",
    title: "All tool categories · utils.sbs",
    description: `${TOOL_COUNT} browser tools across ${categories.length} practical categories.`,
    url: `${BASE}/categories`,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "All tool categories",
  url: `${BASE}/categories`,
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: categories.length,
    itemListElement: categories.map((category, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: category.name,
      description: category.description,
      url: `${BASE}/category/${category.slug}`,
    })),
  },
};

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-3xl">
        <p className="mono-label text-muted">
          Atlas / {categories.length} categories
        </p>
        <h1 className="serif mt-4 text-5xl leading-[0.9] tracking-[-0.04em] sm:text-7xl">
          A place for
          <br />
          <span className="italic">every small job.</span>
        </h1>
        <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted">
          {TOOL_COUNT} tools, sorted into {categories.length} practical
          categories. No “miscellaneous” junk drawer — every category earns its
          place.
        </p>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {categories.map((category) => (
          <CategoryCard
            key={category.slug}
            category={category}
            count={toolsInCategory(category.slug).length}
          />
        ))}
      </div>

      <div className="mt-16 flex flex-col items-start justify-between gap-4 rounded-[1.5rem] border border-line bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <p className="mono-label text-brand">Can’t decide?</p>
          <p className="mt-2 text-lg font-semibold">
            Search the whole shelf from the homepage.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-deep"
        >
          Back to search <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

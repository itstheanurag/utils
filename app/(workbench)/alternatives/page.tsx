import type { Metadata } from "next";
import { CollectionHub, type HubGroup } from "@/components/editorial/collection-hub";
import { categoryBySlug } from "@/lib/registry";
import { alternativePages } from "@/lib/seo-pages";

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

export default function AlternativesHubPage() {
  const grouped = new Map<string, typeof alternativePages>();
  for (const page of alternativePages) {
    const key = page.competitor.categorySlugs[0] ?? "other";
    grouped.set(key, [...(grouped.get(key) ?? []), page]);
  }

  const groups: HubGroup[] = [...grouped.entries()].map(([slug, pages]) => ({
    label: categoryBySlug.get(slug)?.name ?? "Other tools",
    items: pages.map((page) => ({
      href: `/alternatives/${page.slug}`,
      title: `${page.competitor.name} alternatives`,
      description: page.intro,
    })),
  }));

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
      numberOfItems: alternativePages.length,
      itemListElement: alternativePages.map((page, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `${page.competitor.name} alternatives`,
        url: `${BASE}/alternatives/${page.slug}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CollectionHub
        eyebrow="Alternatives"
        title="Free alternatives to tools you already know"
        intro="If you are looking for a different option, these pages compare the well-known tool with free and browser-based replacements. Pricing, account requirements and whether files leave your device are stated plainly."
        groups={groups}
        emptyLinks={[
          { href: "/category/pdf", label: "PDF tools" },
          { href: "/category/image", label: "Image tools" },
          { href: "/category/converters", label: "Converters" },
          { href: "/tools", label: "All tools" },
        ]}
      />
    </>
  );
}

import type { Metadata } from "next";
import { CollectionHub, type HubGroup } from "@/components/editorial/collection-hub";
import { formatComparisons } from "@/lib/seo-pages";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const metadata: Metadata = {
  title: "Compare file formats — which format should you use?",
  description:
    "Side-by-side comparisons of common image, document, media and data formats, with a clear recommendation and the right browser tool for each job.",
  alternates: { canonical: "/compare" },
  openGraph: {
    type: "website",
    title: "Compare file formats · utils.sbs",
    description:
      "PNG vs JPG, WebP vs PNG, JSON vs YAML and more — choose the right format, then convert it in the browser.",
    url: `${BASE}/compare`,
  },
  robots: { index: formatComparisons.length > 0, follow: true },
};

export default function CompareHubPage() {
  const groups: HubGroup[] = [
    {
      label: "Format comparisons",
      items: formatComparisons.map((page) => ({
        href: `/compare/${page.slug}`,
        title: `${page.a.name} vs ${page.b.name}`,
        description: page.verdict,
      })),
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Compare file formats",
    url: `${BASE}/compare`,
    description:
      "Side-by-side comparisons of common file formats with recommendations and browser tools.",
    isPartOf: { "@id": `${BASE}#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: formatComparisons.length,
      itemListElement: formatComparisons.map((page, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `${page.a.name} vs ${page.b.name}`,
        url: `${BASE}/compare/${page.slug}`,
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
        eyebrow="Compare"
        title="Which format should you use?"
        intro="Plain-English comparisons of the formats behind everyday files. Each page explains the trade-offs, tells you when each option wins, and links to a browser tool that does the conversion locally."
        groups={groups}
        emptyLinks={[
          { href: "/category/image", label: "Image tools" },
          { href: "/category/pdf", label: "PDF tools" },
          { href: "/category/data", label: "Data tools" },
          { href: "/tools", label: "All tools" },
        ]}
      />
    </>
  );
}

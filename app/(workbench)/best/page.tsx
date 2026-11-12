import type { Metadata } from "next";
import { CollectionHub, type HubGroup } from "@/components/editorial/collection-hub";
import { bestPages } from "@/lib/seo-pages";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const metadata: Metadata = {
  title: "Best free browser tools, tested and compared",
  description:
    "Tested roundups of the best free tools for PDF, image, data, video and design jobs — with a published scoring method and honest trade-offs.",
  alternates: { canonical: "/best" },
  openGraph: {
    type: "website",
    title: "Best free browser tools · utils.sbs",
    description:
      "Tested roundups with a published method, not an auto-generated list.",
    url: `${BASE}/best`,
  },
  robots: { index: bestPages.length > 0, follow: true },
};

export default function BestHubPage() {
  const groups: HubGroup[] = [
    {
      label: "Roundups",
      items: bestPages.map((page) => ({
        href: `/best/${page.slug}`,
        title: page.title,
        description: page.intro,
      })),
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Best free browser tools",
    url: `${BASE}/best`,
    description:
      "Tested roundups of the best free tools for common file and data jobs.",
    isPartOf: { "@id": `${BASE}#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: bestPages.length,
      itemListElement: bestPages.map((page, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: page.title,
        url: `${BASE}/best/${page.slug}`,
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
        eyebrow="Best tools"
        title="The best free tools, tested"
        intro="Roundups with a published scoring method: privacy, price, output quality, limits and ease of use. Every entry is actually tried on the same files before it is listed."
        groups={groups}
        emptyLinks={[
          { href: "/category/pdf", label: "PDF tools" },
          { href: "/category/image", label: "Image tools" },
          { href: "/category/coding", label: "Developer tools" },
          { href: "/tools", label: "All tools" },
        ]}
      />
    </>
  );
}

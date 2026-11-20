import type { NextConfig } from "next";
import { duplicateToolCanonicals } from "./lib/seo/seo-canonical";

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    const reversedComparisons = [
      ["jpg-vs-png", "png-vs-jpg"],
      ["png-vs-webp", "webp-vs-png"],
      ["jpg-vs-webp", "webp-vs-jpg"],
      ["webp-vs-avif", "avif-vs-webp"],
      ["yaml-vs-json", "json-vs-yaml"],
      ["xml-vs-json", "json-vs-xml"],
      ["yaml-vs-xml", "xml-vs-yaml"],
      ["jpg-vs-pdf", "pdf-vs-jpg"],
      ["docx-vs-pdf", "pdf-vs-docx"],
      ["mp4-vs-mov", "mov-vs-mp4"],
      ["rgb-vs-hex", "hex-vs-rgb"],
      ["cmyk-vs-rgb", "rgb-vs-cmyk"],
    ];

    return [
      {
        source: "/studio/code",
        destination: "/tools/code-to-image",
        permanent: true,
      },
      {
        source: "/categories",
        destination: "/tools",
        permanent: true,
      },
      ...reversedComparisons.map(([source, destination]) => ({
        source: `/compare/${source}`,
        destination: `/compare/${destination}`,
        permanent: true,
      })),
      // Duplicate tool pages now redirect to the tool that owns the entry.
      ...Object.entries(duplicateToolCanonicals).map(
        ([source, destination]) => ({
          source: `/tools/${source}`,
          destination: `/tools/${destination}`,
          permanent: true,
        }),
      ),
    ];
  },
};

export default nextConfig;

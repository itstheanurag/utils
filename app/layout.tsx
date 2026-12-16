import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource-variable/instrument-sans";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SearchCommand } from "@/components/search";
import { TOOL_COUNT } from "@/lib/registry";
import { FOUNDER, SOCIAL_SAME_AS } from "@/lib/site/identity";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";
const googleTagId =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "GTM-MX2WHXN7";
const isGtmTag = googleTagId.startsWith("GTM-");

const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}#website`,
      name: "utils.sbs",
      url: siteUrl,
      description:
        "Free browser-based tools for images, PDFs, video, audio, text, data, SEO, design and everyday calculations — plus a growing set of studios and players in progress.",
      inLanguage: "en",
      isAccessibleForFree: true,
      publisher: { "@id": `${siteUrl}#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}#organization`,
      name: "utils.sbs",
      url: siteUrl,
      description:
        "A catalogue of local-first browser utilities with no uploads, no accounts and no install.",
      founder: { "@id": `${siteUrl}#founder` },
      sameAs: SOCIAL_SAME_AS,
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}#founder`,
      name: FOUNDER.name,
      alternateName: FOUNDER.handle,
      url: siteUrl,
      sameAs: SOCIAL_SAME_AS,
      knowsAbout: [
        "browser tools",
        "local-first software",
        "web development",
        "developer tools",
      ],
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "utils.sbs — tools for everything",
    template: "%s · utils.sbs",
  },
  description:
    "Free browser-based tools across images, PDFs, video, audio, data, SEO, design and more. Studios and players are a work in progress. Nothing is uploaded.",
  keywords: [
    "online tools",
    "browser tools",
    "image tools",
    "pdf tools",
    "developer tools",
    "free tools",
  ],
  authors: [{ name: FOUNDER.name, url: "https://x.com/itstheanurag" }],
  creator: FOUNDER.name,
  publisher: "utils.sbs",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "utils.sbs",
    title: "utils.sbs — tools for everything",
    description: `${TOOL_COUNT} private, browser-based tools — plus studios and players in progress. No uploads, no accounts.`,
    images: [{ url: "/og/home.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "utils.sbs — tools for everything",
    description: `${TOOL_COUNT} private, browser-based tools — plus studios and players in progress. No uploads, no accounts.`,
    images: ["/og/home.png"],
    site: "@itstheanurag",
    creator: "@itstheanurag",
  },
  ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
    ? {
        other: {
          "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION,
        },
      }
    : {}),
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

export const viewport: Viewport = {
  themeColor: "#fbf8f3",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body suppressHydrationWarning>
        <Script
          src="https://cloud.umami.is/script.js"
          data-website-id="79aa04ff-286b-4b65-810c-16132205e581"
          strategy="afterInteractive"
        />
        {googleTagId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/${isGtmTag ? "gtm.js" : "gtag/js"}?id=${encodeURIComponent(googleTagId)}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {isGtmTag
                ? `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`
                : `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(googleTagId)});`}
            </Script>
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        {children}
        <SearchCommand />
        <Analytics />
      </body>
    </html>
  );
}

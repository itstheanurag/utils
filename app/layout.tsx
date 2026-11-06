import type { Metadata, Viewport } from "next";
import "@fontsource-variable/instrument-sans";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SiteChrome } from "@/components/site-chrome";
import { SearchCommand } from "@/components/search";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "utils.sbs — tools for everything",
    template: "%s · utils.sbs",
  },
  description:
    "584 free browser-based tools across 29 categories: images, PDFs, video, audio, data, SEO, design, mockups and more. Nothing is uploaded.",
  keywords: [
    "online tools",
    "browser tools",
    "image tools",
    "pdf tools",
    "developer tools",
    "free tools",
  ],
  openGraph: {
    type: "website",
    siteName: "utils.sbs",
    title: "utils.sbs — tools for everything",
    description: "584 private, browser-based tools. No uploads, no accounts.",
  },
  twitter: {
    card: "summary_large_image",
    title: "utils.sbs — tools for everything",
    description: "584 private, browser-based tools. No uploads, no accounts.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#fbf8f3",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <SiteChrome>{children}</SiteChrome>
        <SearchCommand />
        <Analytics />
      </body>
    </html>
  );
}

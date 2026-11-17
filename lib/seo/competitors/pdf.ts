import type { Competitor } from "../types";
export const pdfCompetitors: Competitor[] = [
  {
    slug: "ilovepdf",
    name: "iLovePDF",
    url: "https://www.ilovepdf.com/",
    categorySlugs: ["pdf", "docs"],
    pricing: "freemium",
    freeTier:
      "Free plan with limited daily tasks; for example 2 PDF compressions per day and a 200 MB limit per compressed file",
    accountRequired: false,
    uploadsFiles: true,
    batch: true,
    api: true,
    strengths: [
      "Broad PDF toolkit with a polished interface",
      "Desktop and mobile apps alongside the web tools",
      "Bulk actions and an API on paid plans",
    ],
    limitations: [
      "Files are uploaded to iLovePDF servers",
      "The free plan has low daily task limits",
      "Unlimited processing requires a Premium subscription",
    ],
    sources: [
      { label: "iLovePDF pricing", url: "https://www.ilovepdf.com/pricing" },
      { label: "iLovePDF", url: "https://www.ilovepdf.com/" },
    ],
    lastVerified: "2026-11-12",
  },
  {
    slug: "smallpdf",
    name: "Smallpdf",
    url: "https://smallpdf.com/",
    categorySlugs: ["pdf", "docs"],
    pricing: "freemium",
    freeTier:
      "Free plan includes 30+ tools with limited daily downloads and limited mobile access",
    accountRequired: false,
    uploadsFiles: true,
    batch: true,
    api: false,
    strengths: [
      "Simple, well-known PDF and document workflows",
      "Good mobile and desktop app coverage",
      "Also covers e-signing, OCR and AI PDF tools",
    ],
    limitations: [
      "Cloud processing means documents leave the device",
      "The free plan limits daily downloads",
      "Unlimited access and strong compression require Pro",
    ],
    sources: [
      { label: "Smallpdf pricing", url: "https://smallpdf.com/pricing" },
      { label: "Smallpdf", url: "https://smallpdf.com/" },
    ],
    lastVerified: "2026-11-12",
  },
  {
    slug: "adobe-acrobat-online",
    name: "Adobe Acrobat online",
    url: "https://www.adobe.com/acrobat/online.html",
    categorySlugs: ["pdf", "docs"],
    pricing: "freemium",
    freeTier: "Limited free conversions and tasks; account required for most",
    accountRequired: true,
    uploadsFiles: true,
    batch: false,
    api: false,
    strengths: [
      "Strong PDF fidelity and Adobe ecosystem integration",
      "Trusted brand for document workflows",
      "Covers signing, editing and conversion",
    ],
    limitations: [
      "Account required for most operations",
      "Cloud upload and storage",
      "Free actions are limited and upsell-heavy",
    ],
    sources: [
      {
        label: "Adobe Acrobat online",
        url: "https://www.adobe.com/acrobat/online.html",
      },
      {
        label: "Adobe Acrobat pricing",
        url: "https://www.adobe.com/acrobat/pricing.html",
      },
    ],
    lastVerified: "2026-11-12",
  },
  {
    slug: "pdf24",
    name: "PDF24",
    url: "https://tools.pdf24.org/en/",
    categorySlugs: ["pdf", "docs"],
    pricing: "free",
    freeTier:
      "All online tools are free with no artificial limits; a Windows desktop Creator is also available",
    accountRequired: false,
    uploadsFiles: true,
    batch: true,
    api: false,
    strengths: [
      "Very broad set of free PDF tools",
      "No account or artificial usage limits",
      "Desktop Creator app for local processing",
    ],
    limitations: [
      "Online tools upload files to PDF24 servers",
      "Interface is functional rather than polished",
      "Desktop Creator is Windows-focused",
    ],
    sources: [
      { label: "PDF24 tools", url: "https://tools.pdf24.org/en/" },
      { label: "PDF24 Creator", url: "https://tools.pdf24.org/en/creator" },
    ],
    lastVerified: "2026-11-12",
  },
];

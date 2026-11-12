/**
 * Data model and seed records for the comparison, alternatives and best-tool
 * pages.
 *
 * Publishing rule: a page is only generated (and included in the sitemap)
 * when it is complete. See scripts/seo-check.ts and docs/seo-pages-plan.md.
 *
 * Competitor facts are seeds for Phase 1 research. Re-verify every pricing and
 * feature claim against the linked source before publishing a page, and bump
 * `lastVerified`.
 */

export type Source = {
  label: string;
  url: string;
};

export type Competitor = {
  slug: string;
  name: string;
  url: string;
  categorySlugs: string[];
  pricing: "free" | "freemium" | "paid";
  freeTier: string;
  accountRequired: boolean;
  uploadsFiles: boolean;
  batch: boolean;
  api: boolean;
  strengths: string[];
  limitations: string[];
  sources: Source[];
  lastVerified: string;
};

export type FormatComparison = {
  slug: string;
  a: { name: string; summary: string };
  b: { name: string; summary: string };
  verdict: string;
  rows: { label: string; a: string; b: string }[];
  chooseA: string[];
  chooseB: string[];
  gotchas: string[];
  toolSlugs: string[];
  faqs: { question: string; answer: string }[];
  related: string[];
  reviewed: string;
};

export type AlternativeEntry = {
  name: string;
  href: string;
  ours?: boolean;
  bestFor: string;
  pricing: string;
  pros: string[];
  cons: string[];
};

export type AlternativePage = {
  slug: string;
  competitor: Competitor;
  intro: string;
  quickPicks: { label: string; pick: string }[];
  alternatives: AlternativeEntry[];
  matrix: { feature: string; values: (string | boolean)[] }[];
  evaluation: string;
  faqs: { question: string; answer: string }[];
  related: string[];
  reviewed: string;
};

export type BestItem = {
  name: string;
  href: string;
  ours?: boolean;
  bestFor: string;
  pricing: string;
  pros: string[];
  cons: string[];
  verdict: string;
};

export type BestPage = {
  slug: string;
  title: string;
  intro: string;
  rubric: { criterion: string; weight: string }[];
  items: BestItem[];
  tested: string;
  faqs: { question: string; answer: string }[];
  related: string[];
  reviewed: string;
};

export const MIN_ALTERNATIVES = 5;
export const MIN_BEST_ITEMS = 6;

/**
 * Competitors with a plausible free/browser replacement among the utils.sbs
 * tool set. Phase 1 turns these into /alternatives/[slug] pages.
 */
export const competitors: Competitor[] = [
  {
    slug: "ilovepdf",
    name: "iLovePDF",
    url: "https://www.ilovepdf.com/",
    categorySlugs: ["pdf", "docs"],
    pricing: "freemium",
    freeTier: "Free plan with daily task and file-size limits",
    accountRequired: false,
    uploadsFiles: true,
    batch: true,
    api: true,
    strengths: [
      "Broad PDF toolkit with a polished interface",
      "Desktop and mobile apps",
      "Batch processing on paid plans",
    ],
    limitations: [
      "Files are uploaded to iLovePDF servers",
      "Free usage is capped",
      "Some actions are pushed toward a paid plan",
    ],
    sources: [{ label: "iLovePDF pricing", url: "https://www.ilovepdf.com/pricing" }],
    lastVerified: "2026-11-12",
  },
  {
    slug: "smallpdf",
    name: "Smallpdf",
    url: "https://smallpdf.com/",
    categorySlugs: ["pdf", "docs"],
    pricing: "freemium",
    freeTier: "Free plan with a daily usage limit",
    accountRequired: false,
    uploadsFiles: true,
    batch: true,
    api: false,
    strengths: [
      "Simple, well-known PDF and document workflows",
      "Good mobile experience",
      "Also covers e-signing and document conversion",
    ],
    limitations: [
      "Cloud processing means documents leave the device",
      "Daily free-task limit",
      "Most advanced features require a subscription",
    ],
    sources: [{ label: "Smallpdf pricing", url: "https://smallpdf.com/pricing" }],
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
      { label: "Adobe Acrobat online", url: "https://www.adobe.com/acrobat/online.html" },
      { label: "Adobe Acrobat pricing", url: "https://www.adobe.com/acrobat/pricing.html" },
    ],
    lastVerified: "2026-11-12",
  },
  {
    slug: "tinypng",
    name: "TinyPNG",
    url: "https://tinypng.com/",
    categorySlugs: ["image", "photo"],
    pricing: "freemium",
    freeTier: "Free compression with per-file and batch limits",
    accountRequired: false,
    uploadsFiles: true,
    batch: true,
    api: true,
    strengths: [
      "Excellent PNG and JPEG compression",
      "Simple drag-and-drop workflow",
      "Developer API",
    ],
    limitations: [
      "Images are uploaded to TinyPNG servers",
      "Free tier has size and batch limits",
      "No general image editing or conversion suite",
    ],
    sources: [
      { label: "TinyPNG", url: "https://tinypng.com/" },
      { label: "TinyPNG developer API", url: "https://tinypng.com/developers" },
    ],
    lastVerified: "2026-11-12",
  },
  {
    slug: "squoosh",
    name: "Squoosh",
    url: "https://squoosh.app/",
    categorySlugs: ["image", "photo"],
    pricing: "free",
    freeTier: "Free, open source, no account",
    accountRequired: false,
    uploadsFiles: false,
    batch: false,
    api: false,
    strengths: [
      "Runs image compression locally in the browser",
      "Fine-grained codec and quality controls",
      "Open source and privacy-friendly",
    ],
    limitations: [
      "One image at a time",
      "Not a full editing or conversion suite",
      "Project has been in maintenance mode",
    ],
    sources: [{ label: "Squoosh", url: "https://squoosh.app/" }],
    lastVerified: "2026-11-12",
  },
  {
    slug: "cloudconvert",
    name: "CloudConvert",
    url: "https://cloudconvert.com/",
    categorySlugs: ["converters", "image", "video", "audio", "docs"],
    pricing: "freemium",
    freeTier: "Free conversion minutes with file-size limits",
    accountRequired: false,
    uploadsFiles: true,
    batch: true,
    api: true,
    strengths: [
      "Very broad format coverage",
      "Batch conversion and automation",
      "Mature API and integrations",
    ],
    limitations: [
      "Cloud processing",
      "Free usage is measured in minutes and capped",
      "Quality and options vary by format pair",
    ],
    sources: [{ label: "CloudConvert pricing", url: "https://cloudconvert.com/pricing" }],
    lastVerified: "2026-11-12",
  },
  {
    slug: "convertio",
    name: "Convertio",
    url: "https://convertio.co/",
    categorySlugs: ["converters", "image", "video", "audio", "docs"],
    pricing: "freemium",
    freeTier: "Free conversions with file-size and daily limits",
    accountRequired: false,
    uploadsFiles: true,
    batch: true,
    api: true,
    strengths: [
      "Large catalogue of conversion pairs",
      "Works from the browser without installing software",
      "Supports documents, media and archives",
    ],
    limitations: [
      "Files are uploaded to Convertio servers",
      "Free tier is limited by file size and daily conversions",
      "Ads and upsells on the free plan",
    ],
    sources: [{ label: "Convertio pricing", url: "https://convertio.co/pricing/" }],
    lastVerified: "2026-11-12",
  },
  {
    slug: "photopea",
    name: "Photopea",
    url: "https://www.photopea.com/",
    categorySlugs: ["photo", "image", "color"],
    pricing: "freemium",
    freeTier: "Free, ad-supported; pro removes ads",
    accountRequired: false,
    uploadsFiles: false,
    batch: false,
    api: false,
    strengths: [
      "Full image editor in the browser",
      "Opens PSD and many other formats",
      "Runs locally and works offline",
    ],
    limitations: [
      "Heavy interface for simple edits",
      "Ads on the free tier",
      "Steeper learning curve than single-purpose tools",
    ],
    sources: [{ label: "Photopea", url: "https://www.photopea.com/" }],
    lastVerified: "2026-11-12",
  },
];

export const competitorBySlug = new Map(
  competitors.map((competitor) => [competitor.slug, competitor]),
);

/** Populated in Phase 1. */
export const formatComparisons: FormatComparison[] = [];

/** Populated in Phase 1 from competitors. */
export const alternativePages: AlternativePage[] = [];

/** Populated in Phase 1. */
export const bestPages: BestPage[] = [];

export const comparisonBySlug = new Map(
  formatComparisons.map((page) => [page.slug, page]),
);

export const alternativeBySlug = new Map(
  alternativePages.map((page) => [page.slug, page]),
);

export const bestBySlug = new Map(bestPages.map((page) => [page.slug, page]));

export function hasAltPage(slug: string): boolean {
  return alternativeBySlug.has(slug);
}

export function hasBestPage(slug: string): boolean {
  return bestBySlug.has(slug);
}

export function hasComparison(slug: string): boolean {
  return comparisonBySlug.has(slug);
}

export const SEO_PAGE_COUNT =
  formatComparisons.length + alternativePages.length + bestPages.length;

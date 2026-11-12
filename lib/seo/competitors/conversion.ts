import type { Competitor } from "../types";
export const conversionCompetitors: Competitor[] = [
  {
    slug: "cloudconvert",
    name: "CloudConvert",
    url: "https://cloudconvert.com/",
    categorySlugs: ["converter", "image", "video", "audio", "docs"],
    pricing: "freemium",
    freeTier:
      "Free plan: 10 conversion credits per day, 1 GB max file size, 5-minute processing limit and 5 concurrent tasks",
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
      "Free plan is limited to 10 credits per day",
      "Longer or more complex conversions consume more credits",
    ],
    sources: [
      {
        label: "CloudConvert pricing",
        url: "https://cloudconvert.com/pricing",
      },
      { label: "CloudConvert", url: "https://cloudconvert.com/" },
    ],
    lastVerified: "2026-11-12",
  },
  {
    slug: "convertio",
    name: "Convertio",
    url: "https://convertio.co/",
    categorySlugs: ["converter", "image", "video", "audio", "docs"],
    pricing: "freemium",
    freeTier:
      "Free tier with file-size and daily limits; paid plans start at $6.99 per month billed yearly",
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
    sources: [
      { label: "Convertio pricing", url: "https://convertio.co/pricing/" },
      { label: "Convertio", url: "https://convertio.co/" },
    ],
    lastVerified: "2026-11-12",
  },
  {
    slug: "freeconvert",
    name: "FreeConvert",
    url: "https://www.freeconvert.com/",
    categorySlugs: ["converter", "image", "video", "audio", "docs"],
    pricing: "freemium",
    freeTier:
      "Free use: 20 conversion minutes per day, with a 5-minute limit per file",
    accountRequired: false,
    uploadsFiles: true,
    batch: true,
    api: true,
    strengths: [
      "Broad conversion catalogue across media and documents",
      "Free daily conversion minutes without an account on the web",
      "Batch operations and an API on paid plans",
    ],
    limitations: [
      "Files are processed on FreeConvert servers",
      "Free use is limited to 20 conversion minutes per day",
      "Each free file is capped at 5 conversion minutes",
    ],
    sources: [
      {
        label: "FreeConvert pricing",
        url: "https://www.freeconvert.com/pricing",
      },
      { label: "FreeConvert", url: "https://www.freeconvert.com/" },
    ],
    lastVerified: "2026-11-12",
  },
];

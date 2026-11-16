import type { Competitor } from "../types";

export const mediaCompetitors: Competitor[] = [
  {
    slug: "kapwing",
    name: "Kapwing",
    url: "https://www.kapwing.com/",
    categorySlugs: ["video", "social"],
    pricing: "freemium",
    freeTier:
      "Free plan: watermark on exports, 4-minute export length, 720p quality and 30 minutes of exports per month",
    accountRequired: true,
    uploadsFiles: true,
    batch: false,
    api: false,
    strengths: [
      "Browser video editor with templates, captions and resizing",
      "AI subtitling, dubbing and text-based editing",
      "Useful for social content beyond a simple trim",
    ],
    limitations: [
      "Free exports include a Kapwing watermark",
      "Free plan is limited to 4-minute, 720p exports",
      "Files are processed in the cloud and a workspace account is required",
    ],
    sources: [
      { label: "Kapwing pricing", url: "https://www.kapwing.com/pricing" },
      { label: "Kapwing", url: "https://www.kapwing.com/" },
    ],
    lastVerified: "2026-11-12",
  },
  {
    slug: "clideo",
    name: "Clideo",
    url: "https://clideo.com/",
    categorySlugs: ["video", "audio", "social"],
    pricing: "freemium",
    freeTier: "Free plan with feature and export limits; paid plans available",
    accountRequired: false,
    uploadsFiles: true,
    batch: false,
    api: false,
    strengths: [
      "Simple browser tools for trimming, compressing, subtitles and conversion",
      "Works without installing software",
      "Covers video, audio and GIF workflows",
    ],
    limitations: [
      "Free plan has feature and export limits",
      "Files are uploaded to Clideo servers",
      "Advanced options require a paid plan",
    ],
    sources: [
      { label: "Clideo pricing", url: "https://clideo.com/pricing" },
      {
        label: "Clideo usage limits",
        url: "https://help.clideo.com/hc/en-us/articles/4412770604562-Are-there-any-usage-limitations",
      },
    ],
    lastVerified: "2026-11-12",
  },
  {
    slug: "veed",
    name: "VEED",
    url: "https://www.veed.io/",
    categorySlugs: ["video", "social", "subtitle"],
    pricing: "freemium",
    freeTier:
      "Free plan with limited exports and watermark; paid plans available",
    accountRequired: true,
    uploadsFiles: true,
    batch: false,
    api: false,
    strengths: [
      "Browser video editor with subtitles and translation",
      "Templates and social formatting",
      "Useful for talking-head and marketing video",
    ],
    limitations: [
      "Free exports are limited and may include branding",
      "Files are processed in the cloud",
      "A workspace account is required",
    ],
    sources: [
      { label: "VEED pricing", url: "https://www.veed.io/pricing" },
      { label: "VEED", url: "https://www.veed.io/" },
    ],
    lastVerified: "2026-11-12",
  },
];

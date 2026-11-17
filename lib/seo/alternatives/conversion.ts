import type { AlternativePage } from "../types";
import { requireCompetitor } from "../competitors";
export const conversionAlternatives: AlternativePage[] = [
  {
    slug: "cloudconvert",
    competitor: requireCompetitor("cloudconvert"),
    intro:
      "CloudConvert is one of the broadest conversion services available, covering documents, images, audio, video, archives and more through a single interface and API. It is reliable and well documented. People usually look for an alternative because files are uploaded to CloudConvert servers, because the free plan is limited to 10 credits per day, or because they only need a narrow conversion that a local tool can do without an account. The options below cover those cases.",
    quickPicks: [
      {
        label: "Best for privacy",
        pick: "utils.sbs converters — many image, audio, data and document conversions run locally.",
      },
      {
        label: "Best free web alternative",
        pick: "Convertio — a similar cloud converter with a free tier.",
      },
      {
        label: "Best for PDFs",
        pick: "iLovePDF — a focused document toolkit with free basic tools.",
      },
      {
        label: "Best for video",
        pick: "HandBrake — free, open-source desktop transcoding with no credits.",
      },
    ],
    alternatives: [
      {
        name: "utils.sbs converters",
        href: "/category/converter",
        ours: true,
        bestFor:
          "Everyday image, audio, document and data conversions that can run in the browser without an account.",
        pricing: "Free",
        pros: [
          "Image, audio, data and subtitle conversions run locally where the browser supports it.",
          "No account, credits or daily conversion limit.",
          "Each converter has a written guide and a working workspace.",
        ],
        cons: [
          "Not a single universal converter: you choose the tool for the file type.",
          "Some formats rely on browser codec support and may not be available everywhere.",
        ],
      },
      {
        name: "Convertio",
        href: "https://convertio.co/",
        bestFor:
          "A broad cloud converter with a familiar upload-and-convert workflow.",
        pricing: "Free tier; paid plans from $6.99/month billed yearly",
        pros: [
          "Large catalogue of conversion pairs.",
          "Browser-based with batch conversion.",
          "Paid plans increase file size and credit limits.",
        ],
        cons: [
          "Files are uploaded to Convertio servers.",
          "Free tier is limited by file size and daily conversions.",
          "Ads and upsells on the free plan.",
        ],
      },
      {
        name: "iLovePDF",
        href: "https://www.ilovepdf.com/",
        bestFor:
          "Document and PDF conversions with a polished interface and mobile apps.",
        pricing: "Free tier; Premium subscription",
        pros: [
          "Strong PDF and office document conversion.",
          "Desktop and mobile apps.",
          "Batch processing and an API on paid plans.",
        ],
        cons: [
          "Not a general media converter.",
          "Files are uploaded to iLovePDF servers.",
          "Free plan has low daily task limits.",
        ],
      },
      {
        name: "iLoveIMG",
        href: "https://www.iloveimg.com/",
        bestFor:
          "Image conversion, resizing, cropping and compression in one place.",
        pricing: "Free tier; paid Premium plan",
        pros: [
          "Focused image toolkit with batch actions.",
          "Free plan includes 30 tasks with a 200 MB per-task limit.",
          "Simple interface and mobile apps.",
        ],
        cons: [
          "Images only, not documents or audio.",
          "Images are uploaded to iLoveIMG servers.",
          "Free tier is ad-supported and limited.",
        ],
      },
      {
        name: "HandBrake",
        href: "https://handbrake.fr/",
        bestFor:
          "Free, local video transcoding for people who need full control over codecs and presets.",
        pricing: "Free, open source",
        pros: [
          "Runs entirely on your computer.",
          "No account, credits or upload limits.",
          "Strong video encoding controls and presets.",
        ],
        cons: [
          "Desktop installation required.",
          "Video only, with a steeper learning curve.",
        ],
      },
      {
        name: "FFmpeg",
        href: "https://ffmpeg.org/",
        bestFor:
          "Scripted or high-volume conversions where a command-line tool is acceptable.",
        pricing: "Free, open source",
        pros: [
          "Extremely broad codec and format support.",
          "Runs locally and can be automated.",
          "No account or usage limits.",
        ],
        cons: [
          "Command-line interface with a significant learning curve.",
          "Not a consumer-friendly drag-and-drop tool.",
        ],
      },
    ],
    matrix: [
      {
        feature: "Free tier",
        values: [
          "Unlimited",
          "Limited",
          "Limited",
          "30 tasks",
          "Unlimited",
          "Unlimited",
        ],
      },
      {
        feature: "Processes locally",
        values: [true, false, false, false, true, true],
      },
      {
        feature: "Account required",
        values: [false, false, false, false, false, false],
      },
      {
        feature: "Batch conversion",
        values: ["Varies by tool", true, true, true, true, true],
      },
      {
        feature: "Runs in a browser",
        values: [true, true, true, true, false, false],
      },
      {
        feature: "API",
        values: [false, true, true, true, false, "CLI"],
      },
    ],
    evaluation:
      "This comparison is based on the published free-tier limits and processing model on each vendor's site, checked in November 2026. CloudConvert's free plan lists 10 conversion credits per day, a 1 GB maximum file size, a 5-minute processing limit and 5 concurrent tasks. Convertio's paid plans start at $6.99 per month billed yearly, and its free tier has separate file-size and daily limits. We did not benchmark conversion quality or speed for this first version. Check current limits before relying on a free tier for production work.",
    faqs: [
      {
        question: "Is there a free alternative to CloudConvert?",
        answer:
          "Yes. utils.sbs converters, Convertio, iLovePDF, iLoveIMG, HandBrake and FFmpeg all have free options. Some run locally and some use cloud processing.",
      },
      {
        question: "What is the CloudConvert free plan limit?",
        answer:
          "CloudConvert lists 10 conversion credits per day on its free plan, with a 1 GB maximum file size, a 5-minute processing limit and 5 concurrent tasks. Credits are consumed by conversion time and type.",
      },
      {
        question: "Which CloudConvert alternative does not upload my files?",
        answer:
          "utils.sbs converters that run in the browser, HandBrake and FFmpeg process files locally. Convertio, iLovePDF and iLoveIMG upload files to their servers.",
      },
      {
        question: "Can I convert video without a cloud service?",
        answer:
          "Yes. HandBrake is a free desktop transcoder, and FFmpeg offers command-line conversion. Both run locally and have no per-file cloud limits.",
      },
      {
        question: "Are free converters safe for private files?",
        answer:
          "Check where processing happens and read the provider's data policy. Local tools avoid uploads. Cloud services should be evaluated against your own privacy requirements.",
      },
    ],
    bottomLine:
      "For everyday image, audio, data or subtitle conversions you want to keep private, start with utils.sbs converters. For a broad cloud service, Convertio is the closest substitute; for documents, use iLovePDF. If you need serious video transcoding, HandBrake or FFmpeg will do more without a credit system.",
    related: ["tinypng"],
    reviewed: "2026-11-12",
  },
  {
    slug: "freeconvert",
    competitor: requireCompetitor("freeconvert"),
    intro:
      "FreeConvert is a broad cloud converter covering video, audio, images, PDFs, documents, ebooks and archives. It is easy to use and gives free users a useful daily allowance without requiring an account on the web. People usually look for an alternative because files are uploaded to FreeConvert servers, because the free allowance is measured in conversion minutes, or because a local tool can handle a simple job without a queue. The options below cover those cases.",
    quickPicks: [
      {
        label: "Best for privacy",
        pick: "utils.sbs converters — many image, audio and data conversions run locally.",
      },
      {
        label: "Best free cloud alternative",
        pick: "CloudConvert — 10 daily credits and a very broad format catalogue.",
      },
      {
        label: "Best for documents",
        pick: "iLovePDF — focused PDF and office conversion tools.",
      },
      {
        label: "Best for video",
        pick: "HandBrake — free desktop transcoding without conversion minutes.",
      },
    ],
    alternatives: [
      {
        name: "utils.sbs converters",
        href: "/category/converter",
        ours: true,
        bestFor:
          "Everyday conversions that can run in the browser without an account or a daily allowance.",
        pricing: "Free",
        pros: [
          "Image, audio, data and subtitle conversions run locally where supported.",
          "No account, conversion minutes or daily limit.",
          "Focused tools with written guides.",
        ],
        cons: [
          "Not a single universal converter.",
          "Some codecs depend on browser support.",
        ],
      },
      {
        name: "CloudConvert",
        href: "https://cloudconvert.com/",
        bestFor: "A broad cloud converter with a mature API and automation.",
        pricing: "Free tier; paid credits and subscriptions",
        pros: [
          "Very broad format coverage.",
          "Batch conversion and automation.",
          "Mature API and integrations.",
        ],
        cons: [
          "Files are uploaded to CloudConvert servers.",
          "Free plan is limited to 10 credits per day.",
          "Longer conversions consume more credits.",
        ],
      },
      {
        name: "Convertio",
        href: "https://convertio.co/",
        bestFor:
          "A familiar cloud converter with a large catalogue of format pairs.",
        pricing: "Free tier; paid plans from $6.99/month billed yearly",
        pros: [
          "Large conversion catalogue.",
          "Browser-based with batch conversion.",
          "Paid plans increase file size and credit limits.",
        ],
        cons: [
          "Files are uploaded to Convertio servers.",
          "Free tier is limited by file size and daily conversions.",
          "Ads and upsells on the free plan.",
        ],
      },
      {
        name: "iLovePDF",
        href: "https://www.ilovepdf.com/",
        bestFor: "Document and PDF conversions with mobile and desktop apps.",
        pricing: "Free tier; Premium subscription",
        pros: [
          "Strong PDF and office document conversion.",
          "Desktop and mobile apps.",
          "Batch processing and an API on paid plans.",
        ],
        cons: [
          "Not a general media converter.",
          "Files are uploaded to iLovePDF servers.",
          "Free plan has low daily task limits.",
        ],
      },
      {
        name: "HandBrake",
        href: "https://handbrake.fr/",
        bestFor:
          "Free, local video transcoding with full control over codecs and presets.",
        pricing: "Free, open source",
        pros: [
          "Runs entirely on your computer.",
          "No account, credits or upload limits.",
          "Strong video encoding controls.",
        ],
        cons: [
          "Desktop installation required.",
          "Video only and steeper learning curve.",
        ],
      },
      {
        name: "FFmpeg",
        href: "https://ffmpeg.org/",
        bestFor: "Scripted or high-volume conversions from the command line.",
        pricing: "Free, open source",
        pros: [
          "Extremely broad codec and format support.",
          "Runs locally and can be automated.",
          "No account or usage limits.",
        ],
        cons: [
          "Command-line interface with a learning curve.",
          "Not a consumer-friendly drag-and-drop tool.",
        ],
      },
    ],
    matrix: [
      {
        feature: "Free tier",
        values: [
          "Unlimited",
          "10 credits/day",
          "Limited",
          "Limited",
          "Unlimited",
          "Unlimited",
        ],
      },
      {
        feature: "Processes locally",
        values: [true, false, false, false, true, true],
      },
      {
        feature: "Account required",
        values: [false, false, false, false, false, false],
      },
      {
        feature: "Batch conversion",
        values: ["Varies by tool", true, true, true, true, true],
      },
      {
        feature: "Runs in a browser",
        values: [true, true, true, true, false, false],
      },
      {
        feature: "API",
        values: [false, true, true, true, false, "CLI"],
      },
    ],
    evaluation:
      "This comparison uses the published free-tier limits and processing model on each vendor's site, checked in November 2026. FreeConvert lists 20 conversion minutes per day for free users, with a 5-minute limit per file and no account required on the web. CloudConvert lists 10 credits per day, a 1 GB file limit and a 5-minute processing limit. Convertio's paid plans start at $6.99 per month billed yearly. We did not benchmark conversion quality or speed for this first version.",
    faqs: [
      {
        question: "Is there a free alternative to FreeConvert?",
        answer:
          "Yes. utils.sbs converters, CloudConvert, Convertio, iLovePDF, HandBrake and FFmpeg all have free options. Some run locally and some use cloud processing.",
      },
      {
        question: "What is the FreeConvert free limit?",
        answer:
          "Free users get 20 conversion minutes per day, with a 5-minute limit per file. No account is required for the web tools; the API free tier requires a free account.",
      },
      {
        question: "Which FreeConvert alternative does not upload my files?",
        answer:
          "utils.sbs tools that run in the browser, HandBrake and FFmpeg process files locally. CloudConvert, Convertio and iLovePDF upload files to their servers.",
      },
      {
        question: "Can I convert video without a cloud service?",
        answer:
          "Yes. HandBrake is a free desktop transcoder and FFmpeg offers command-line conversion. Both run locally without conversion minutes.",
      },
      {
        question: "Are free converters safe for private files?",
        answer:
          "Check where processing happens and read the provider's data policy. Local tools avoid uploads. Cloud services should be evaluated against your privacy requirements.",
      },
    ],
    bottomLine:
      "For a quick conversion you want to keep private, use a local utils.sbs tool. For a broad cloud catalogue, CloudConvert or Convertio are the closest alternatives to FreeConvert. For documents, use iLovePDF; for serious video work, HandBrake or FFmpeg.",
    related: ["cloudconvert"],
    reviewed: "2026-11-12",
  },
];

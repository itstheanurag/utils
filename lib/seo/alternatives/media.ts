import type { AlternativePage } from "../types";
import { requireCompetitor } from "../competitors";

export const mediaAlternatives: AlternativePage[] = [
  {
    slug: "kapwing",
    competitor: requireCompetitor("kapwing"),
    intro:
      "Kapwing is a browser-based video editor with templates, automatic subtitles, resizing and AI-assisted editing. It is a strong choice when trimming is only one part of a social video workflow. People usually look for an alternative because free exports include a watermark, because the free plan caps exports at 4 minutes and 720p, or because they need a private local cut rather than a cloud workspace.",
    quickPicks: [
      {
        label: "Best for privacy",
        pick: "utils.sbs video tools — trim, compress and convert locally in the browser.",
      },
      {
        label: "Best free browser editor",
        pick: "Clideo — a simple browser editor with a free plan.",
      },
      {
        label: "Best for captions",
        pick: "VEED — subtitles and social editing in the browser.",
      },
      {
        label: "Best desktop option",
        pick: "HandBrake — free, local transcoding without a watermark.",
      },
    ],
    alternatives: [
      {
        name: "utils.sbs video tools",
        href: "/category/video",
        ours: true,
        bestFor:
          "A private trim, crop, compress or frame export without an upload.",
        pricing: "Free",
        pros: [
          "Trim and process clips in the browser.",
          "No account, watermark or export minute limit.",
          "Focused tools for one job at a time.",
        ],
        cons: [
          "Not a template-based social editor.",
          "Browser codec support and device memory limit long clips.",
        ],
      },
      {
        name: "Clideo",
        href: "https://clideo.com/",
        bestFor:
          "A simple browser editor with trimming, subtitles and conversion.",
        pricing: "Free plan; paid plans",
        pros: [
          "Broad set of video tools in the browser.",
          "Simple upload-and-edit workflow.",
          "No software install.",
        ],
        cons: [
          "Free plan has feature and export limits.",
          "Files are uploaded to Clideo servers.",
          "Advanced features require a paid plan.",
        ],
      },
      {
        name: "VEED",
        href: "https://www.veed.io/",
        bestFor:
          "Captions, translations and social video editing in the browser.",
        pricing: "Free tier; paid plans",
        pros: [
          "Strong subtitle and translation workflow.",
          "Templates and social formatting.",
          "Browser-based with a simple editor.",
        ],
        cons: [
          "Free exports are limited and may include branding.",
          "Cloud processing and account prompts.",
          "Heavier than a single-purpose trimmer.",
        ],
      },
      {
        name: "FreeConvert",
        href: "https://www.freeconvert.com/video-trimmer",
        bestFor: "A cloud trim or conversion with a free daily allowance.",
        pricing: "Free tier; paid plans",
        pros: [
          "20 free conversion minutes per day.",
          "No account required for web use.",
          "Broad input and output format support.",
        ],
        cons: [
          "Files are uploaded to FreeConvert servers.",
          "Each free file is capped at 5 conversion minutes.",
          "Longer jobs consume the daily allowance.",
        ],
      },
      {
        name: "HandBrake",
        href: "https://handbrake.fr/",
        bestFor:
          "Free, local video transcoding without a watermark or export limit.",
        pricing: "Free, open source",
        pros: [
          "Runs entirely on your computer.",
          "No account, credits or upload.",
          "Strong encoding controls and presets.",
        ],
        cons: [
          "Desktop installation required.",
          "Not a template-based social editor.",
        ],
      },
      {
        name: "FFmpeg",
        href: "https://ffmpeg.org/",
        bestFor: "Scripted trims, conversions and batch video processing.",
        pricing: "Free, open source",
        pros: [
          "Extremely broad codec and format support.",
          "Runs locally and can be automated.",
          "No account or usage limits.",
        ],
        cons: [
          "Command-line interface with a learning curve.",
          "Not a visual editor.",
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
          "20 min/day",
          "Unlimited",
          "Unlimited",
        ],
      },
      {
        feature: "Processes locally",
        values: [true, false, false, false, true, true],
      },
      {
        feature: "Watermark-free free export",
        values: [true, "Limited", "Limited", true, true, true],
      },
      {
        feature: "Account required",
        values: [false, false, false, false, false, false],
      },
      {
        feature: "Runs in a browser",
        values: [true, true, true, true, false, false],
      },
      {
        feature: "Templates and captions",
        values: [false, "Limited", true, false, false, false],
      },
    ],
    evaluation:
      "This comparison uses the published free-tier limits and processing model on each vendor's site, checked in November 2026. Kapwing's free plan lists watermark exports, a 4-minute export length, 720p quality and 30 minutes of exports per month. Clideo and VEED have free plans with limits. FreeConvert lists 20 conversion minutes per day with a 5-minute limit per file. We did not run a controlled quality benchmark for this first version.",
    faqs: [
      {
        question: "Is there a free alternative to Kapwing?",
        answer:
          "Yes. utils.sbs video tools, Clideo, VEED, FreeConvert, HandBrake and FFmpeg all have free options. Some run locally and some use cloud processing.",
      },
      {
        question: "Does Kapwing add a watermark on the free plan?",
        answer:
          "Yes. Kapwing's free plan includes a watermark on exports. Watermark-free exports require a paid plan.",
      },
      {
        question: "Which Kapwing alternative does not upload my video?",
        answer:
          "utils.sbs video tools run in the browser where the codec is supported. HandBrake and FFmpeg run locally on your computer. Clideo, VEED and FreeConvert upload files.",
      },
      {
        question: "What is the Kapwing free export limit?",
        answer:
          "The free plan lists a 4-minute export length, 720p quality and 30 minutes of exports per month, with a watermark.",
      },
      {
        question: "Can I edit captions without Kapwing?",
        answer:
          "VEED and Clideo have caption workflows. For subtitle files, utils.sbs SRT/VTT tools and desktop editors such as Subtitle Edit are better suited.",
      },
    ],
    bottomLine:
      "For a private trim or conversion, use utils.sbs video tools, HandBrake or FFmpeg. For a free browser editor with templates and captions, Clideo or VEED are the closest alternatives to Kapwing. Stay with Kapwing if its templates and AI workflow are worth the paid plan.",
    related: ["freeconvert"],
    reviewed: "2026-11-12",
  },
  {
    slug: "clideo",
    competitor: requireCompetitor("clideo"),
    intro:
      "Clideo is a simple browser toolbox for trimming, compressing, converting, adding subtitles and making GIFs. It is easy to reach for when you need a quick edit without installing software. People usually look for an alternative because the free plan has feature and export limits, because files are uploaded to Clideo servers, or because they need a private local cut. The options below cover those cases.",
    quickPicks: [
      {
        label: "Best for privacy",
        pick: "utils.sbs video tools — trim and convert locally without an upload.",
      },
      {
        label: "Best free editor",
        pick: "Kapwing — templates and captions with a free watermark tier.",
      },
      {
        label: "Best for subtitles",
        pick: "VEED — subtitle-focused browser editing.",
      },
      {
        label: "Best desktop option",
        pick: "HandBrake — free local transcoding with no export limit.",
      },
    ],
    alternatives: [
      {
        name: "utils.sbs video tools",
        href: "/category/video",
        ours: true,
        bestFor:
          "A private trim, crop, compress or frame export in the browser.",
        pricing: "Free",
        pros: [
          "Runs locally with no upload or account.",
          "Focused tools for trimming, compression and frames.",
          "No watermark or export minute limit.",
        ],
        cons: [
          "Not a template-based social editor.",
          "Browser codec support and memory limit long clips.",
        ],
      },
      {
        name: "Kapwing",
        href: "https://www.kapwing.com/",
        bestFor: "A browser editor with templates, captions and AI features.",
        pricing: "Free tier; paid plans",
        pros: [
          "Templates and social formatting.",
          "Auto-subtitling and AI editing tools.",
          "Simple browser workflow.",
        ],
        cons: [
          "Free exports include a watermark.",
          "Free plan is limited to 4-minute, 720p exports.",
          "Cloud processing and an account.",
        ],
      },
      {
        name: "VEED",
        href: "https://www.veed.io/",
        bestFor:
          "Subtitles, translation and social video editing in the browser.",
        pricing: "Free tier; paid plans",
        pros: [
          "Strong subtitle and translation workflow.",
          "Templates and social formatting.",
          "Browser-based editor.",
        ],
        cons: [
          "Free exports are limited and may include branding.",
          "Cloud processing and account prompts.",
          "Heavier than a simple trimmer.",
        ],
      },
      {
        name: "FreeConvert",
        href: "https://www.freeconvert.com/video-trimmer",
        bestFor: "A cloud trim or conversion with a free daily allowance.",
        pricing: "Free tier; paid plans",
        pros: [
          "20 free conversion minutes per day.",
          "No account required for web use.",
          "Broad format support.",
        ],
        cons: [
          "Files are uploaded to FreeConvert servers.",
          "Each free file is capped at 5 conversion minutes.",
          "Longer jobs consume the daily allowance.",
        ],
      },
      {
        name: "HandBrake",
        href: "https://handbrake.fr/",
        bestFor:
          "Free, local video transcoding for larger files and offline work.",
        pricing: "Free, open source",
        pros: [
          "Runs entirely on your computer.",
          "No account, watermark or upload.",
          "Strong encoding controls.",
        ],
        cons: [
          "Desktop installation required.",
          "Not a template-based editor.",
        ],
      },
      {
        name: "FFmpeg",
        href: "https://ffmpeg.org/",
        bestFor: "Scripted trims, conversions and batch processing.",
        pricing: "Free, open source",
        pros: [
          "Extremely broad codec and format support.",
          "Runs locally and can be automated.",
          "No usage limits.",
        ],
        cons: [
          "Command-line interface with a learning curve.",
          "Not a visual editor.",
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
          "20 min/day",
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
        values: [false, true, true, false, false, false],
      },
      {
        feature: "Watermark-free free export",
        values: [true, "No", "Limited", true, true, true],
      },
      {
        feature: "Runs in a browser",
        values: [true, true, true, true, false, false],
      },
      {
        feature: "Templates and captions",
        values: [false, true, true, false, false, false],
      },
    ],
    evaluation:
      "This comparison uses the published free-tier limits and processing model on each vendor's site, checked in November 2026. Clideo states that a free plan exists with limits documented in its help center. Kapwing's free plan lists watermark exports, 4-minute/720p exports and 30 export minutes per month. VEED has a free plan with limited exports. FreeConvert lists 20 conversion minutes per day with a 5-minute limit per file. We did not run a controlled quality benchmark.",
    faqs: [
      {
        question: "Is there a free alternative to Clideo?",
        answer:
          "Yes. utils.sbs video tools, Kapwing, VEED, FreeConvert, HandBrake and FFmpeg all have free options. Some run locally and some use cloud processing.",
      },
      {
        question: "Which Clideo alternative does not upload my video?",
        answer:
          "utils.sbs video tools run in the browser where the codec is supported. HandBrake and FFmpeg run locally. Kapwing, VEED and FreeConvert upload files.",
      },
      {
        question: "Does Clideo have a watermark on the free plan?",
        answer:
          "Clideo's free plan has feature and export limits. Check the current help-center limits and test an export before relying on it for a final video.",
      },
      {
        question: "Can I trim a video without an account?",
        answer:
          "Yes, with a local browser tool or a desktop tool such as HandBrake. Many cloud editors require an account for the full workflow.",
      },
      {
        question: "What is the best free option for a quick cut?",
        answer:
          "Use utils.sbs Video Trimmer for a private local cut. Use Clideo or FreeConvert when you need a cloud format conversion and the file fits the free limits.",
      },
    ],
    bottomLine:
      "For a private trim, use utils.sbs video tools. Kapwing and VEED are the closest browser editors if you need templates or captions. FreeConvert is a good cloud conversion option, and HandBrake or FFmpeg are better for large local files.",
    related: ["freeconvert", "kapwing"],
    reviewed: "2026-11-12",
  },
  {
    slug: "veed",
    competitor: requireCompetitor("veed"),
    intro:
      "VEED is a browser video editor built around captions, translation and social formatting. It is a strong choice for talking-head videos, marketing clips and subtitle-heavy workflows. People usually look for an alternative because free exports are limited, because files are processed in the cloud, or because a simple trim does not need a full editor. The options below cover local tools, lighter editors and desktop encoders.",
    quickPicks: [
      {
        label: "Best for privacy",
        pick: "utils.sbs video and subtitle tools — local trimming and SRT/VTT conversion.",
      },
      {
        label: "Best free editor",
        pick: "Kapwing — templates and captions with a free watermark tier.",
      },
      {
        label: "Best lighter editor",
        pick: "Clideo — simple browser tools without a large workspace.",
      },
      {
        label: "Best for batch work",
        pick: "FFmpeg — scripted trimming, captions and conversion.",
      },
    ],
    alternatives: [
      {
        name: "utils.sbs video tools",
        href: "/category/video",
        ours: true,
        bestFor:
          "A private trim, compression or subtitle conversion without an account.",
        pricing: "Free",
        pros: [
          "Trim and process clips locally in the browser.",
          "Subtitle tools for SRT and VTT.",
          "No watermark, account or export minute limit.",
        ],
        cons: [
          "Not a template-based social editor.",
          "No automatic speech-to-text captions.",
        ],
      },
      {
        name: "Kapwing",
        href: "https://www.kapwing.com/",
        bestFor: "A browser editor with templates, captions and AI features.",
        pricing: "Free tier; paid plans",
        pros: [
          "Templates and social formatting.",
          "Auto-subtitling and AI-assisted editing.",
          "Simple browser workflow.",
        ],
        cons: [
          "Free exports include a watermark.",
          "Free plan is limited to 4-minute, 720p exports.",
          "Cloud processing and an account.",
        ],
      },
      {
        name: "Clideo",
        href: "https://clideo.com/",
        bestFor: "A lighter browser toolbox for trimming and subtitles.",
        pricing: "Free plan; paid plans",
        pros: [
          "Simple, focused video tools.",
          "Works in the browser without installing software.",
          "Covers trimming, compression and subtitles.",
        ],
        cons: [
          "Free plan has feature and export limits.",
          "Files are uploaded to Clideo servers.",
          "Advanced options require a paid plan.",
        ],
      },
      {
        name: "FreeConvert",
        href: "https://www.freeconvert.com/",
        bestFor:
          "Cloud conversion with a free daily allowance and broad formats.",
        pricing: "Free tier; paid plans",
        pros: [
          "20 free conversion minutes per day.",
          "No account required for web use.",
          "Wide format support.",
        ],
        cons: [
          "Files are uploaded to FreeConvert servers.",
          "Each free file is capped at 5 conversion minutes.",
          "Not a caption editor.",
        ],
      },
      {
        name: "HandBrake",
        href: "https://handbrake.fr/",
        bestFor: "Local transcoding without watermarks or export limits.",
        pricing: "Free, open source",
        pros: [
          "Runs entirely on your computer.",
          "No account, credits or upload.",
          "Strong encoding controls.",
        ],
        cons: [
          "Desktop installation required.",
          "Not a caption or template editor.",
        ],
      },
      {
        name: "FFmpeg",
        href: "https://ffmpeg.org/",
        bestFor: "Scripted editing, subtitle muxing and batch conversion.",
        pricing: "Free, open source",
        pros: [
          "Extremely broad codec and subtitle support.",
          "Runs locally and can be automated.",
          "No usage limits.",
        ],
        cons: [
          "Command-line interface with a learning curve.",
          "Not a visual editor.",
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
          "20 min/day",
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
        values: [false, true, false, false, false, false],
      },
      {
        feature: "Auto captions",
        values: [false, true, "Limited", false, false, "Scriptable"],
      },
      {
        feature: "Runs in a browser",
        values: [true, true, true, true, false, false],
      },
      {
        feature: "Watermark-free free export",
        values: [true, "No", "Limited", true, true, true],
      },
    ],
    evaluation:
      "This comparison uses the published free-tier limits and processing model on each vendor's site, checked in November 2026. VEED offers a free plan with limited exports; paid plans unlock more. Kapwing's free plan lists watermark exports, a 4-minute/720p limit and 30 export minutes per month. Clideo's free plan has limits documented in its help center. FreeConvert lists 20 conversion minutes per day. We did not run a controlled quality benchmark.",
    faqs: [
      {
        question: "Is there a free alternative to VEED?",
        answer:
          "Yes. utils.sbs video tools, Kapwing, Clideo, FreeConvert, HandBrake and FFmpeg all have free options. Local tools avoid uploads and watermarks.",
      },
      {
        question: "Which VEED alternative does not upload my video?",
        answer:
          "utils.sbs video tools run in the browser where supported. HandBrake and FFmpeg run locally. Kapwing, Clideo and FreeConvert upload files.",
      },
      {
        question: "Does VEED have a free plan?",
        answer:
          "VEED offers a free plan with limited exports. Check the current pricing page for the exact limits and whether branding applies.",
      },
      {
        question: "Can I add subtitles without VEED?",
        answer:
          "Yes. Use utils.sbs SRT/VTT tools for subtitle files, or Subtitle Edit for desktop editing. Kapwing and Clideo also offer caption workflows.",
      },
      {
        question: "What is the best free option for a private video?",
        answer:
          "utils.sbs Video Trimmer or HandBrake. Both keep the file on your device and avoid cloud processing.",
      },
    ],
    bottomLine:
      "For a private trim or subtitle conversion, use utils.sbs. Kapwing and Clideo are the closest browser editor alternatives to VEED; FreeConvert is better for format conversion, and FFmpeg is best for automation.",
    related: ["kapwing", "clideo", "freeconvert"],
    reviewed: "2026-11-12",
  },
];

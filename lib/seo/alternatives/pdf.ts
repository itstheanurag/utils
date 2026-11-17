import type { AlternativePage } from "../types";
import { requireCompetitor } from "../competitors";
export const pdfAlternatives: AlternativePage[] = [
  {
    slug: "ilovepdf",
    competitor: requireCompetitor("ilovepdf"),
    intro:
      "iLovePDF is one of the most complete online PDF suites, with merge, split, compress, convert, sign, OCR and editing tools in one place. It is polished and fast, and the desktop and mobile apps make it convenient. People usually look for an alternative because the free plan has low daily task limits, because documents are uploaded to iLovePDF servers, or because they need a specific action without a subscription. The options below cover those cases, including free browser tools from utils.sbs.",
    quickPicks: [
      {
        label: "Best for privacy",
        pick: "utils.sbs PDF tools — merge, split, compress and convert locally in the browser.",
      },
      {
        label: "Best self-hosted option",
        pick: "Stirling PDF — open source and can run on your own server.",
      },
      {
        label: "Best broad free toolkit",
        pick: "PDF24 — a large collection of free online and desktop PDF tools.",
      },
      {
        label: "Best for Adobe workflows",
        pick: "Adobe Acrobat online — closest fit if you already use Acrobat.",
      },
    ],
    alternatives: [
      {
        name: "utils.sbs PDF tools",
        href: "/category/pdf",
        ours: true,
        bestFor:
          "Private, one-off PDF jobs that should not leave the browser, with no daily task limits.",
        pricing: "Free",
        pros: [
          "Merge, split, extract, rotate, watermark and convert PDFs locally.",
          "No account, no upload and no daily processing quota.",
          "Every tool has a written guide and a working browser workspace.",
        ],
        cons: [
          "Not a full Acrobat-style editor for changing text inside a PDF.",
          "Some advanced features, such as OCR, are limited by what the browser can do.",
        ],
      },
      {
        name: "Stirling PDF",
        href: "https://www.stirlingpdf.com/",
        bestFor:
          "Teams or individuals willing to run a self-hosted PDF toolkit for maximum control.",
        pricing: "Free, open source",
        pros: [
          "Large PDF toolkit that can be self-hosted.",
          "Documents stay on infrastructure you control when self-hosted.",
          "Open source and actively developed.",
        ],
        cons: [
          "Requires Docker or server administration to self-host.",
          "The hosted demo and self-hosted setup are not the same as a consumer web app.",
        ],
      },
      {
        name: "PDF24",
        href: "https://tools.pdf24.org/en/",
        bestFor:
          "A broad free toolkit with both online tools and a Windows desktop application.",
        pricing: "Free",
        pros: [
          "Very wide range of PDF and document tools.",
          "A desktop Creator app is available for local work.",
          "No account needed for the basic online tools.",
        ],
        cons: [
          "The online tools upload files to PDF24 servers.",
          "The interface is functional rather than polished.",
          "Feature and file-size limits vary by tool.",
        ],
      },
      {
        name: "Sejda PDF",
        href: "https://www.sejda.com/",
        bestFor:
          "A clean web interface with a desktop version for users who want an alternative to iLovePDF.",
        pricing: "Free tier; paid plans for heavier use",
        pros: [
          "Simple, focused PDF tools with a good editor.",
          "A desktop version is available for local processing.",
          "Supports common merge, split, convert and edit tasks.",
        ],
        cons: [
          "The free web tier has task and file-size limits.",
          "The web tools upload documents to Sejda servers.",
        ],
      },
      {
        name: "Adobe Acrobat online",
        href: "https://www.adobe.com/acrobat/online.html",
        bestFor:
          "Users who need Adobe-quality PDF handling or already pay for Acrobat.",
        pricing: "Free tier; paid subscription for full features",
        pros: [
          "Strong PDF fidelity and industry-standard tooling.",
          "Deep integration with Adobe's desktop and mobile apps.",
          "Covers signing, editing and conversion.",
        ],
        cons: [
          "An Adobe account is required for most operations.",
          "Files are processed in the cloud.",
          "The free actions are limited and push toward a subscription.",
        ],
      },
      {
        name: "Smallpdf",
        href: "https://smallpdf.com/",
        bestFor:
          "A polished all-in-one alternative with mobile apps and e-signing.",
        pricing: "Free tier; paid Pro plan for unlimited use",
        pros: [
          "30+ document tools in one place.",
          "Good mobile and desktop app coverage.",
          "Includes OCR, e-signing and AI PDF features on paid plans.",
        ],
        cons: [
          "Documents are uploaded to Smallpdf servers.",
          "The free plan limits daily downloads.",
          "Unlimited use and strong compression require Pro.",
        ],
      },
    ],
    matrix: [
      {
        feature: "Free tier",
        values: [
          "Unlimited",
          "Self-hosted",
          "Free",
          "Limited",
          "Limited",
          "Limited",
        ],
      },
      {
        feature: "Processes locally",
        values: [true, true, false, "Desktop option", false, false],
      },
      {
        feature: "Account required",
        values: [false, false, false, false, true, false],
      },
      {
        feature: "Desktop app",
        values: [false, "Self-hosted", true, true, true, true],
      },
      {
        feature: "Batch actions",
        values: [
          "Varies by tool",
          true,
          "Varies by tool",
          "Limited",
          "Limited",
          true,
        ],
      },
      {
        feature: "API",
        values: [false, true, false, false, true, false],
      },
    ],
    evaluation:
      "This comparison is based on the published free-tier limits, processing model and account requirements on each vendor's site, checked in November 2026. iLovePDF's free plan lists low daily task counts and a 200 MB limit for compressed files; Premium removes the main limits. Sejda and Adobe both have free tiers with restrictions, and PDF24 and Stirling PDF have different hosting models. We did not benchmark output quality or speed for this first version. Re-check the current limits before relying on a free tier for time-sensitive work.",
    faqs: [
      {
        question: "Is there a free alternative to iLovePDF?",
        answer:
          "Yes. utils.sbs PDF tools, PDF24, Stirling PDF, Sejda and Smallpdf all have free options. utils.sbs processes PDFs in the browser, while most of the others use cloud processing or require self-hosting.",
      },
      {
        question: "Which iLovePDF alternative does not upload my documents?",
        answer:
          "utils.sbs PDF tools process files locally in the browser. Stirling PDF can keep files on your own infrastructure when self-hosted. PDF24's desktop Creator and Sejda's desktop app offer local options, but their online tools upload files.",
      },
      {
        question: "Can I merge or split PDFs without an account?",
        answer:
          "Yes. utils.sbs, PDF24 and several other tools let you merge or split without signing up. Check the file-size and daily limits on whichever service you use.",
      },
      {
        question: "Is iLovePDF still worth paying for?",
        answer:
          "If you need a broad, polished suite with desktop and mobile apps, batch processing and an API, the Premium plan can be worth it. If you only need occasional PDF tasks, free local tools cover most cases.",
      },
      {
        question: "What is the catch with free PDF tools?",
        answer:
          "The limits vary: daily tasks, file size, uploads, watermarks or access to advanced features. Check whether processing happens locally and read the current limits before using a free tool for confidential documents.",
      },
    ],
    bottomLine:
      "For a quick merge, split or compression you want to keep private, start with utils.sbs PDF tools. If you need a large self-hosted toolkit, try Stirling PDF; for a broad free online suite, PDF24 is a strong option. Stay with iLovePDF if its desktop and mobile apps, batch workflows and API are worth the subscription.",
    related: ["smallpdf"],
    reviewed: "2026-11-12",
  },
  {
    slug: "smallpdf",
    competitor: requireCompetitor("smallpdf"),
    intro:
      "Smallpdf is a polished document suite with 30+ tools, strong mobile apps and a Swiss privacy story. It is easy to recommend for people who want one place to merge, compress, convert, sign and edit PDFs. The common reasons to look elsewhere are the daily download limits on the free plan, the fact that documents are uploaded for processing, and the subscription required for unlimited use. The alternatives below cover local processing, self-hosting and other free toolkits.",
    quickPicks: [
      {
        label: "Best for privacy",
        pick: "utils.sbs PDF tools — local processing and no daily quota.",
      },
      {
        label: "Best free all-rounder",
        pick: "PDF24 — a large free toolkit with an optional desktop app.",
      },
      {
        label: "Best self-hosted",
        pick: "Stirling PDF — open source and runs on your own server.",
      },
      {
        label: "Best familiar alternative",
        pick: "iLovePDF — a comparable suite with desktop and mobile apps.",
      },
    ],
    alternatives: [
      {
        name: "utils.sbs PDF tools",
        href: "/category/pdf",
        ours: true,
        bestFor:
          "Local, account-free PDF work when you do not want a daily download limit.",
        pricing: "Free",
        pros: [
          "Merge, split, extract, rotate and convert in the browser.",
          "No upload, no account and no daily quota.",
          "Each tool includes a guide and a working workspace.",
        ],
        cons: [
          "Not a full text editor for existing PDF content.",
          "OCR and some advanced document features are limited by browser APIs.",
        ],
      },
      {
        name: "iLovePDF",
        href: "https://www.ilovepdf.com/",
        bestFor: "A broad PDF suite with desktop and mobile apps and an API.",
        pricing: "Free tier; Premium subscription",
        pros: [
          "Very wide PDF toolkit with a polished interface.",
          "Desktop and mobile apps.",
          "Batch processing and an API on paid plans.",
        ],
        cons: [
          "Files are uploaded to iLovePDF servers.",
          "The free plan has low daily task limits.",
          "Unlimited processing requires Premium.",
        ],
      },
      {
        name: "PDF24",
        href: "https://tools.pdf24.org/en/",
        bestFor:
          "A free online and desktop toolkit with a wide range of document tools.",
        pricing: "Free",
        pros: [
          "Large free toolkit with no account required for basics.",
          "A Windows desktop app is available for local work.",
          "Covers many common PDF and conversion tasks.",
        ],
        cons: [
          "Online tools upload files to PDF24 servers.",
          "The interface is less polished than Smallpdf.",
          "Limits vary by tool.",
        ],
      },
      {
        name: "Stirling PDF",
        href: "https://www.stirlingpdf.com/",
        bestFor:
          "Self-hosting a complete PDF toolkit for privacy-sensitive work.",
        pricing: "Free, open source",
        pros: [
          "Self-hosted so documents stay on your infrastructure.",
          "Broad PDF toolkit and active development.",
          "No per-task subscription.",
        ],
        cons: [
          "Requires server administration to self-host.",
          "Not the simplest option for a non-technical user.",
        ],
      },
      {
        name: "Adobe Acrobat online",
        href: "https://www.adobe.com/acrobat/online.html",
        bestFor:
          "Users who need Adobe's PDF fidelity or already have a subscription.",
        pricing: "Free tier; paid subscription",
        pros: [
          "Strong PDF handling and Adobe ecosystem integration.",
          "Covers signing, editing and conversion.",
          "Trusted for document workflows.",
        ],
        cons: [
          "An account is required for most operations.",
          "Cloud processing and limited free actions.",
        ],
      },
      {
        name: "Sejda PDF",
        href: "https://www.sejda.com/",
        bestFor:
          "A clean web and desktop alternative for common PDF editing tasks.",
        pricing: "Free tier; paid plans",
        pros: [
          "Focused PDF tools with a capable editor.",
          "Desktop version available for local work.",
          "No account needed for basic web use.",
        ],
        cons: [
          "Free web usage has task and file-size limits.",
          "Web tools upload documents to Sejda servers.",
        ],
      },
    ],
    matrix: [
      {
        feature: "Free tier",
        values: [
          "Unlimited",
          "Limited",
          "Free",
          "Self-hosted",
          "Limited",
          "Limited",
        ],
      },
      {
        feature: "Processes locally",
        values: [true, false, false, true, false, "Desktop option"],
      },
      {
        feature: "Account required",
        values: [false, false, false, false, true, false],
      },
      {
        feature: "Desktop app",
        values: [false, true, true, "Self-hosted", true, true],
      },
      {
        feature: "Batch actions",
        values: [
          "Varies by tool",
          true,
          "Varies by tool",
          true,
          "Limited",
          "Limited",
        ],
      },
      {
        feature: "E-signing",
        values: [false, false, false, false, true, false],
      },
    ],
    evaluation:
      "This comparison uses the published free-tier limits, processing model and account requirements on each vendor's site, checked in November 2026. Smallpdf's free plan includes 30+ tools but limits daily downloads and mobile access; Pro removes the main limits. iLovePDF's free plan has low daily task counts, and Adobe requires an account for most operations. We did not run a quality or speed benchmark for this first version. Re-check current limits before subscribing or relying on a free tier for urgent work.",
    faqs: [
      {
        question: "Is there a free alternative to Smallpdf?",
        answer:
          "Yes. utils.sbs PDF tools, PDF24, iLovePDF and Sejda all have free tiers. utils.sbs processes PDFs locally without an account or daily quota.",
      },
      {
        question: "Which Smallpdf alternative does not upload my PDFs?",
        answer:
          "utils.sbs PDF tools process files in the browser. Stirling PDF can keep documents on your own server when self-hosted. PDF24 and Sejda offer desktop apps, but their online tools upload files.",
      },
      {
        question: "Can I use Smallpdf for free?",
        answer:
          "Yes, with limits. The free plan includes 30+ tools but restricts daily downloads and mobile access. Unlimited downloads and advanced features require Pro.",
      },
      {
        question: "What is the best free option for occasional PDF work?",
        answer:
          "For occasional merge, split, compress or convert jobs, utils.sbs PDF tools or PDF24 are practical. Use a cloud suite when you need advanced editing, OCR or signing.",
      },
      {
        question: "Are these alternatives safe for confidential documents?",
        answer:
          "Check where processing happens. Local browser tools and self-hosted software avoid uploading the file. Cloud tools should be evaluated against your organisation's data policy.",
      },
    ],
    bottomLine:
      "For private, occasional PDF work, utils.sbs PDF tools are the simplest free option. PDF24 is a broad free suite, Stirling PDF is the best self-hosted choice, and iLovePDF is the closest like-for-like alternative. Smallpdf remains a good fit if you value its mobile apps, signing features and polished workflow enough to pay for Pro.",
    related: ["ilovepdf"],
    reviewed: "2026-11-12",
  },
  {
    slug: "adobe-acrobat-online",
    competitor: requireCompetitor("adobe-acrobat-online"),
    intro:
      "Adobe Acrobat online brings Adobe's PDF engine to the browser, with strong fidelity, signing and conversion tools. It is the natural choice if you already pay for Acrobat or need Adobe-specific workflows. People usually look for an alternative because an Adobe account is required for most operations, because documents are processed in the cloud, or because the free actions are limited. The options below cover free local tools, self-hosting and other cloud suites.",
    quickPicks: [
      {
        label: "Best for privacy",
        pick: "utils.sbs PDF tools — merge, split and convert locally without an account.",
      },
      {
        label: "Best free cloud suite",
        pick: "iLovePDF — a broad PDF toolkit with a usable free tier.",
      },
      {
        label: "Best self-hosted",
        pick: "Stirling PDF — open source and runs on your own server.",
      },
      {
        label: "Best desktop option",
        pick: "PDF24 Creator — a free Windows app for local PDF work.",
      },
    ],
    alternatives: [
      {
        name: "utils.sbs PDF tools",
        href: "/category/pdf",
        ours: true,
        bestFor:
          "Private merges, splits and conversions without an Adobe account.",
        pricing: "Free",
        pros: [
          "Runs locally in the browser with no upload.",
          "No account, daily limit or subscription.",
          "Covers common organise and convert tasks.",
        ],
        cons: [
          "Not a full Acrobat-style text editor.",
          "OCR and some advanced features depend on browser support.",
        ],
      },
      {
        name: "iLovePDF",
        href: "https://www.ilovepdf.com/",
        bestFor: "A broad cloud PDF suite with desktop and mobile apps.",
        pricing: "Free tier; Premium subscription",
        pros: [
          "Very wide PDF toolkit and polished interface.",
          "Desktop and mobile apps.",
          "Batch processing and an API on paid plans.",
        ],
        cons: [
          "Files are uploaded to iLovePDF servers.",
          "Free plan has low daily task limits.",
          "Unlimited processing requires Premium.",
        ],
      },
      {
        name: "Smallpdf",
        href: "https://smallpdf.com/",
        bestFor: "A polished suite with OCR, e-signing and mobile apps.",
        pricing: "Free tier; paid Pro plan",
        pros: [
          "30+ document tools in one place.",
          "Good mobile and desktop app coverage.",
          "Includes OCR and signing features on paid plans.",
        ],
        cons: [
          "Documents are uploaded to Smallpdf servers.",
          "Free plan limits daily downloads.",
          "Unlimited access requires Pro.",
        ],
      },
      {
        name: "PDF24",
        href: "https://tools.pdf24.org/en/",
        bestFor:
          "A broad free toolkit with a Windows desktop app for local work.",
        pricing: "Free",
        pros: [
          "Very wide range of PDF and document tools.",
          "A desktop Creator app is available.",
          "No account needed for basic online tools.",
        ],
        cons: [
          "Online tools upload files to PDF24 servers.",
          "Interface is functional rather than polished.",
          "Limits vary by tool.",
        ],
      },
      {
        name: "Stirling PDF",
        href: "https://www.stirlingpdf.com/",
        bestFor:
          "Self-hosting a complete PDF toolkit for private document work.",
        pricing: "Free, open source",
        pros: [
          "Self-hosted so documents stay on your infrastructure.",
          "Broad PDF toolkit and active development.",
          "No per-task subscription.",
        ],
        cons: [
          "Requires server administration.",
          "Not a drop-in consumer app.",
        ],
      },
      {
        name: "Sejda PDF",
        href: "https://www.sejda.com/",
        bestFor: "A clean web and desktop alternative for common PDF editing.",
        pricing: "Free tier; paid plans",
        pros: [
          "Focused PDF tools with a capable editor.",
          "Desktop version available.",
          "No account needed for basic web use.",
        ],
        cons: [
          "Free web usage has task and file-size limits.",
          "Web tools upload documents to Sejda servers.",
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
          "Free",
          "Self-hosted",
          "Limited",
        ],
      },
      {
        feature: "Processes locally",
        values: [true, false, false, false, true, "Desktop option"],
      },
      {
        feature: "Account required",
        values: [false, false, false, false, false, false],
      },
      {
        feature: "E-signing",
        values: [false, false, true, false, false, false],
      },
      {
        feature: "Desktop app",
        values: [false, true, true, true, "Self-hosted", true],
      },
      {
        feature: "Runs in a browser",
        values: [true, true, true, true, true, true],
      },
    ],
    evaluation:
      "This comparison uses the published free-tier limits, processing model and account requirements on each vendor's site, checked in November 2026. Adobe requires an Adobe account for most Acrobat online operations and limits free actions. iLovePDF and Smallpdf both have free tiers with daily limits. PDF24 and Stirling PDF offer local or self-hosted processing. We did not run a fidelity benchmark for this first version. Re-check current limits before relying on a free tier for urgent documents.",
    faqs: [
      {
        question: "Is there a free alternative to Adobe Acrobat online?",
        answer:
          "Yes. utils.sbs PDF tools, PDF24, Stirling PDF, Sejda, iLovePDF and Smallpdf all have free options. utils.sbs processes files in the browser, while Stirling PDF can be self-hosted.",
      },
      {
        question: "Which Acrobat alternative does not upload my documents?",
        answer:
          "utils.sbs PDF tools process files locally in the browser. Stirling PDF can keep files on your own server. PDF24 and Sejda offer desktop apps, but their online tools upload files.",
      },
      {
        question: "Do I need an Adobe account to use Acrobat online?",
        answer:
          "Yes, most Acrobat online operations require an Adobe account. Free actions are limited and some features push toward a paid subscription.",
      },
      {
        question: "Can I edit text inside a PDF for free?",
        answer:
          "Free tools are best at organising pages, merging, splitting and converting. Editing existing text is where paid suites such as Acrobat, iLovePDF Premium or Smallpdf Pro are stronger.",
      },
      {
        question: "Are free PDF tools safe for confidential documents?",
        answer:
          "Use local browser tools or self-hosted software for confidential files. Cloud services should be checked against your data policy before uploading.",
      },
    ],
    bottomLine:
      "For quick, private PDF jobs, utils.sbs PDF tools are the simplest free alternative to Acrobat online. Use PDF24 for a broad free desktop and web toolkit, Stirling PDF for self-hosting, or iLovePDF and Smallpdf when you need a cloud suite and do not mind the subscription for advanced editing.",
    related: ["ilovepdf", "smallpdf"],
    reviewed: "2026-11-12",
  },
  {
    slug: "pdf24",
    competitor: requireCompetitor("pdf24"),
    intro:
      "PDF24 is one of the broadest free PDF toolkits available, with merge, split, compress, convert, OCR, sign, edit and redact tools. The online tools are free without artificial usage limits, and a Windows desktop Creator covers offline work. People usually look for an alternative because the online tools upload files to PDF24 servers, because the interface is functional rather than polished, or because they need local processing on a non-Windows device.",
    quickPicks: [
      {
        label: "Best for privacy",
        pick: "utils.sbs PDF tools — local browser processing without an account.",
      },
      {
        label: "Best self-hosted",
        pick: "Stirling PDF — open source and runs on your own server.",
      },
      {
        label: "Best polished cloud suite",
        pick: "iLovePDF — a broad toolkit with desktop and mobile apps.",
      },
      {
        label: "Best desktop option",
        pick: "PDF24 Creator — the same toolkit as an offline Windows app.",
      },
    ],
    alternatives: [
      {
        name: "utils.sbs PDF tools",
        href: "/category/pdf",
        ours: true,
        bestFor: "Private merges, splits and conversions in the browser.",
        pricing: "Free",
        pros: [
          "Runs locally with no upload.",
          "No account, daily limit or subscription.",
          "Covers common organise and convert tasks.",
        ],
        cons: [
          "Not a full text editor for existing PDF content.",
          "OCR and some advanced features depend on browser support.",
        ],
      },
      {
        name: "iLovePDF",
        href: "https://www.ilovepdf.com/",
        bestFor: "A broad cloud suite with desktop and mobile apps.",
        pricing: "Free tier; Premium subscription",
        pros: [
          "Very wide PDF toolkit and polished interface.",
          "Desktop and mobile apps.",
          "Batch processing and an API on paid plans.",
        ],
        cons: [
          "Files are uploaded to iLovePDF servers.",
          "Free plan has low daily task limits.",
          "Unlimited processing requires Premium.",
        ],
      },
      {
        name: "Smallpdf",
        href: "https://smallpdf.com/",
        bestFor: "A polished suite with OCR, e-signing and mobile apps.",
        pricing: "Free tier; paid Pro plan",
        pros: [
          "30+ document tools in one place.",
          "Good mobile and desktop app coverage.",
          "Includes OCR and signing on paid plans.",
        ],
        cons: [
          "Documents are uploaded to Smallpdf servers.",
          "Free plan limits daily downloads.",
          "Unlimited access requires Pro.",
        ],
      },
      {
        name: "Stirling PDF",
        href: "https://www.stirlingpdf.com/",
        bestFor: "Self-hosting a complete PDF toolkit for private work.",
        pricing: "Free, open source",
        pros: [
          "Self-hosted so documents stay on your infrastructure.",
          "Broad PDF toolkit and active development.",
          "No per-task subscription.",
        ],
        cons: [
          "Requires server administration.",
          "Not a drop-in consumer app.",
        ],
      },
      {
        name: "Sejda PDF",
        href: "https://www.sejda.com/",
        bestFor: "A clean web and desktop alternative for common PDF editing.",
        pricing: "Free tier; paid plans",
        pros: [
          "Focused PDF tools with a capable editor.",
          "Desktop version available.",
          "No account needed for basic web use.",
        ],
        cons: [
          "Free web usage has task and file-size limits.",
          "Web tools upload documents to Sejda servers.",
        ],
      },
      {
        name: "Adobe Acrobat online",
        href: "https://www.adobe.com/acrobat/online.html",
        bestFor: "Users who need Adobe fidelity or already have Acrobat.",
        pricing: "Free tier; paid subscription",
        pros: [
          "Strong PDF handling and Adobe ecosystem integration.",
          "Covers signing, editing and conversion.",
          "Trusted for document workflows.",
        ],
        cons: [
          "An Adobe account is required for most operations.",
          "Cloud processing and limited free actions.",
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
          "Self-hosted",
          "Limited",
          "Limited",
        ],
      },
      {
        feature: "Processes locally",
        values: [true, false, false, true, "Desktop option", false],
      },
      {
        feature: "Account required",
        values: [false, false, false, false, false, true],
      },
      {
        feature: "Desktop app",
        values: [false, true, true, "Self-hosted", true, true],
      },
      {
        feature: "OCR",
        values: ["Browser-limited", true, true, true, "Limited", true],
      },
      {
        feature: "Runs in a browser",
        values: [true, true, true, true, true, true],
      },
    ],
    evaluation:
      "This comparison uses the published free-tier limits and processing model on each vendor's site, checked in November 2026. PDF24 states that all online tools are free with no artificial limits, that online files are processed on PDF24 servers, and that the desktop Creator keeps files local. iLovePDF and Smallpdf have free tiers with daily limits; Stirling PDF is self-hosted. We did not run a fidelity benchmark for this first version.",
    faqs: [
      {
        question: "Is PDF24 really free?",
        answer:
          "PDF24 states that its online tools are free with no artificial limits and are supported by advertising. The desktop Creator is also free.",
      },
      {
        question: "Does PDF24 upload my files?",
        answer:
          "The online tools process files on PDF24 servers. The Windows desktop Creator processes files locally. For private documents, use the desktop app or a local browser tool.",
      },
      {
        question: "What is the best alternative to PDF24?",
        answer:
          "For local processing, utils.sbs PDF tools or Stirling PDF. For a polished cloud suite, iLovePDF or Smallpdf. For an offline Windows app, PDF24 Creator is already the option.",
      },
      {
        question: "Can I use PDF24 on a Mac?",
        answer:
          "The online tools work in a browser on any platform. The desktop Creator is Windows-focused; Mac users may prefer a browser tool or another desktop app.",
      },
      {
        question: "Does PDF24 have OCR?",
        answer:
          "PDF24 offers OCR tools. Check the current tool page for language support and file limits before using it on a large scan.",
      },
    ],
    bottomLine:
      "Use PDF24 for free breadth and its Windows desktop app. For private one-off jobs, utils.sbs PDF tools are faster. For self-hosting, choose Stirling PDF; for a polished cloud suite, choose iLovePDF or Smallpdf.",
    related: ["ilovepdf", "smallpdf", "adobe-acrobat-online"],
    reviewed: "2026-11-12",
  },
];

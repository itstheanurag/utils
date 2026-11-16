import type { AlternativePage } from "../types";
import { requireCompetitor } from "../competitors";
export const imageAlternatives: AlternativePage[] = [
  {
    slug: "tinypng",
    competitor: requireCompetitor("tinypng"),
    intro:
      "TinyPNG, now branded Tinify, is one of the best-known image compressors on the web. It is fast, produces genuinely small PNG and JPEG files, and its paid plans add modern format conversion and an API. People usually start looking for an alternative for one of three reasons: they do not want to upload client or personal images, the free plan's 5 MB per-image limit is too small, or they need batch compression without a subscription. The options below cover those cases, including a local browser compressor from utils.sbs.",
    quickPicks: [
      {
        label: "Best for privacy",
        pick: "utils.sbs Image Compressor — runs locally, no upload and no account.",
      },
      {
        label: "Best free batch option",
        pick: "imagecompressor.com — browser-based, no registration and no stated daily limit.",
      },
      {
        label: "Best for codec control",
        pick: "Squoosh — compare codecs, quality and size side by side.",
      },
      {
        label: "Best for Mac users",
        pick: "ImageOptim — free, open-source desktop app with batch support.",
      },
    ],
    alternatives: [
      {
        name: "utils.sbs Image Compressor",
        href: "/tools/image-compressor",
        ours: true,
        bestFor:
          "Private, no-upload compression of one image at a time, with a visual quality control.",
        pricing: "Free",
        pros: [
          "The image is processed in your browser, so it is not uploaded to a server.",
          "No account, no per-session count and no 5 MB limit beyond device memory.",
          "Live quality preview makes the size-versus-detail trade-off easy to see.",
        ],
        cons: [
          "Compresses one image at a time rather than a batch.",
          "A focused compressor, not a full image editor or format converter.",
        ],
      },
      {
        name: "imagecompressor.com",
        href: "https://imagecompressor.com/",
        bestFor:
          "Free browser batch compression with JPEG, PNG, WebP, GIF and SVG support.",
        pricing: "Free, no registration",
        pros: [
          "Processes images locally in the browser using WebAssembly.",
          "Accepts multiple files and offers per-image quality adjustment.",
          "No account, watermark or stated daily limit.",
        ],
        cons: [
          "Less established than TinyPNG, with fewer integrations.",
          "PNG optimisation converts to PNG8, which may not suit every photographic PNG.",
        ],
      },
      {
        name: "Squoosh",
        href: "https://squoosh.app/",
        bestFor:
          "Hands-on comparison of codecs, quality settings and output size.",
        pricing: "Free, open source",
        pros: [
          "Runs locally and exposes detailed codec and quality controls.",
          "Side-by-side preview makes quality loss easy to judge.",
          "Open source and widely used by developers.",
        ],
        cons: [
          "One image at a time.",
          "More technical than a one-click compressor, and development has slowed in recent years.",
        ],
      },
      {
        name: "iLoveIMG",
        href: "https://www.iloveimg.com/compress-image",
        bestFor:
          "Batch compression alongside resizing, cropping and format conversion.",
        pricing: "Free tier; paid Premium plan for unlimited use",
        pros: [
          "Free plan includes 30 compression tasks with a 200 MB per-task limit.",
          "Batch processing and a broader image toolkit in one place.",
          "Polished interface and mobile apps through the iLovePDF family.",
        ],
        cons: [
          "Images are uploaded to iLoveIMG servers.",
          "The free tier is limited and ad-supported.",
          "Premium is a recurring subscription.",
        ],
      },
      {
        name: "ImageOptim",
        href: "https://imageoptim.com/mac",
        bestFor:
          "Mac users who want a free, local batch optimiser for a whole folder.",
        pricing: "Free, open source",
        pros: [
          "Runs entirely on your Mac and can process many files at once.",
          "Lossless by default, with optional lossy compression.",
          "Strips EXIF and other metadata that can leak private information.",
        ],
        cons: [
          "macOS only, and requires installing an app.",
          "The interface is minimal and has no in-browser preview.",
        ],
      },
    ],
    matrix: [
      {
        feature: "Free tier",
        values: [
          "Unlimited",
          "Unlimited",
          "Unlimited",
          "30 tasks",
          "Unlimited",
        ],
      },
      {
        feature: "Processes locally",
        values: [true, true, true, false, true],
      },
      {
        feature: "Account required",
        values: [false, false, false, false, false],
      },
      {
        feature: "Batch compression",
        values: [false, true, false, true, true],
      },
      {
        feature: "Runs in a browser",
        values: [true, true, true, true, false],
      },
      {
        feature: "File-size limit",
        values: [
          "Device memory",
          "None stated",
          "Device memory",
          "200 MB per task",
          "None stated",
        ],
      },
      {
        feature: "Output formats",
        values: [
          "JPEG, PNG, WebP",
          "JPEG, PNG, WebP, GIF, SVG",
          "JPEG, PNG, WebP, AVIF",
          "JPEG, PNG, WebP",
          "JPEG, PNG, GIF, SVG",
        ],
      },
    ],
    evaluation:
      "This comparison is based on the published free-tier limits, processing model and account requirements on each vendor's site, checked in November 2026. TinyPNG's free web plan allows 20 compressions per session, 5 MB per image and 3 conversions per session; Web Pro starts at $3.25 per month billed annually and Web Ultra at $12.42 per month billed annually. iLoveIMG's free plan lists 30 compression tasks and a 200 MB per-task limit. We did not run a controlled output-quality benchmark for this first version, so claims about compression quality are attributed to the vendor rather than presented as our own test result. Re-check pricing before subscribing; these limits change.",
    faqs: [
      {
        question: "Is there a free alternative to TinyPNG?",
        answer:
          "Yes. utils.sbs Image Compressor, imagecompressor.com, Squoosh and ImageOptim all have free options. The first three run in a browser, and utils.sbs and Squoosh process images locally rather than uploading them.",
      },
      {
        question: "Which TinyPNG alternative does not upload my images?",
        answer:
          "utils.sbs Image Compressor, Squoosh, imagecompressor.com and the ImageOptim desktop app process images on your device. iLoveIMG uploads images to its servers for processing.",
      },
      {
        question: "Can I compress more than 20 images without paying?",
        answer:
          "Yes. imagecompressor.com, Squoosh and ImageOptim do not impose TinyPNG's 20-per-session free limit. ImageOptim is the best fit for large folders because it handles batches on the desktop.",
      },
      {
        question: "Is TinyPNG still worth paying for?",
        answer:
          "If you need its compression quality, modern format conversion, API and WordPress integration in one package, the paid plans can be worth it. If you only need occasional compression, the free local alternatives cover most cases.",
      },
      {
        question: "What is the catch with free compressors?",
        answer:
          "Limits vary. Some cap file size or daily tasks, some upload your files, and some are focused tools rather than full editors. Check whether processing happens locally and read the current free-tier limits before relying on a tool for client work.",
      },
    ],
    bottomLine:
      "If the reason you are leaving TinyPNG is uploads or the 5 MB free limit, start with utils.sbs Image Compressor for one-off local compression, imagecompressor.com for free batch work in the browser, or ImageOptim if you are on a Mac and want to process a folder. If you need the smallest possible PNGs and do not mind uploading, TinyPNG's paid plans remain a strong, well-supported option.",
    related: ["squoosh"],
    reviewed: "2026-11-12",
  },
  {
    slug: "squoosh",
    competitor: requireCompetitor("squoosh"),
    intro:
      "Squoosh is a developer-friendly image compressor that runs locally in the browser and exposes detailed codec and quality controls. It is excellent for comparing settings and understanding what a format can do. The usual reasons to look for an alternative are its one-image-at-a-time workflow, its slow development in recent years, or the need for batch processing and a simpler interface. The options below cover those cases, including a local compressor from utils.sbs.",
    quickPicks: [
      {
        label: "Best for privacy",
        pick: "utils.sbs Image Compressor — local processing with a simple quality control.",
      },
      {
        label: "Best free batch option",
        pick: "imagecompressor.com — browser-based batch compression with no registration.",
      },
      {
        label: "Best for macOS",
        pick: "ImageOptim — free, local and built for processing folders.",
      },
      {
        label: "Best for editing first",
        pick: "Photopea — edit the image locally, then export an optimised copy.",
      },
    ],
    alternatives: [
      {
        name: "utils.sbs Image Compressor",
        href: "/tools/image-compressor",
        ours: true,
        bestFor:
          "Simple, local compression with a live quality preview and no upload.",
        pricing: "Free",
        pros: [
          "Processes the image in the browser, so it stays on your device.",
          "No account, per-session count or 5 MB limit beyond device memory.",
          "Visual quality control makes the trade-off easy to judge.",
        ],
        cons: [
          "One image at a time.",
          "A focused compressor rather than a codec laboratory.",
        ],
      },
      {
        name: "imagecompressor.com",
        href: "https://imagecompressor.com/",
        bestFor:
          "Free browser batch compression across JPEG, PNG, WebP, GIF and SVG.",
        pricing: "Free, no registration",
        pros: [
          "Local processing with multiple files and per-image quality controls.",
          "No account, watermark or stated daily limit.",
          "Accepts a wider range of input formats than a simple JPEG/PNG tool.",
        ],
        cons: [
          "Less established than the better-known tools.",
          "PNG optimisation converts to PNG8, which may not suit every image.",
        ],
      },
      {
        name: "TinyPNG",
        href: "https://tinypng.com/",
        bestFor:
          "Strong one-click PNG and JPEG compression with modern format conversion.",
        pricing: "Free tier; paid Web Pro and Ultra plans",
        pros: [
          "Excellent compression quality and a very simple workflow.",
          "Batch compression and modern format conversion.",
          "Developer API and WordPress integration.",
        ],
        cons: [
          "Images are uploaded to Tinify servers.",
          "The free web plan caps each image at 5 MB and each session at 20 compressions.",
          "Unlimited use requires a paid plan.",
        ],
      },
      {
        name: "iLoveIMG",
        href: "https://www.iloveimg.com/compress-image",
        bestFor:
          "Batch compression alongside resizing, cropping and conversion.",
        pricing: "Free tier; paid Premium plan",
        pros: [
          "Free plan includes 30 compression tasks and a 200 MB per-task limit.",
          "Batch processing and a broader image toolkit.",
          "Polished interface and mobile apps.",
        ],
        cons: [
          "Images are uploaded to iLoveIMG servers.",
          "The free tier is limited and ad-supported.",
          "Premium is a recurring subscription.",
        ],
      },
      {
        name: "ImageOptim",
        href: "https://imageoptim.com/mac",
        bestFor:
          "Mac users who want a free, local batch optimiser for a folder of images.",
        pricing: "Free, open source",
        pros: [
          "Runs entirely on your Mac and processes many files at once.",
          "Lossless by default, with optional lossy compression.",
          "Strips EXIF and other metadata.",
        ],
        cons: [
          "macOS only, and requires installing an app.",
          "Minimal interface with no in-browser preview.",
        ],
      },
      {
        name: "Photopea",
        href: "https://www.photopea.com/",
        bestFor:
          "Editing the image locally before exporting an optimised copy.",
        pricing: "Free, ad-supported; Pro removes ads",
        pros: [
          "Full image editor in the browser.",
          "Runs locally and can open many formats, including PSD.",
          "Useful when compression is only one step in a larger edit.",
        ],
        cons: [
          "Heavy for a simple compression job.",
          "Ads on the free tier.",
          "Steeper learning curve than a one-click compressor.",
        ],
      },
    ],
    matrix: [
      {
        feature: "Free tier",
        values: [
          "Unlimited",
          "Unlimited",
          "Limited",
          "30 tasks",
          "Unlimited",
          "Ad-supported",
        ],
      },
      {
        feature: "Processes locally",
        values: [true, true, false, false, true, true],
      },
      {
        feature: "Account required",
        values: [false, false, false, false, false, false],
      },
      {
        feature: "Batch compression",
        values: [false, true, true, true, true, false],
      },
      {
        feature: "Codec/quality controls",
        values: [
          "Quality",
          "Quality",
          "Basic",
          "Basic",
          "Advanced",
          "Full editor",
        ],
      },
      {
        feature: "Runs in a browser",
        values: [true, true, true, true, false, true],
      },
    ],
    evaluation:
      "This comparison uses the published free-tier limits, processing model and account requirements on each vendor's site, checked in November 2026. Squoosh's project has seen slower development in recent years, but the app remains available and runs locally. We did not run a controlled output-quality benchmark for this first version, so quality claims are attributed to the vendor or to the format rather than presented as our own test result.",
    faqs: [
      {
        question: "Is Squoosh still available?",
        answer:
          "Yes. The web app remains available and runs locally in the browser. Development has slowed in recent years, so check that the codecs you need are still supported before relying on it for a production pipeline.",
      },
      {
        question: "What is the best Squoosh alternative for batch work?",
        answer:
          "imagecompressor.com, iLoveIMG and ImageOptim can process multiple images. ImageOptim is the best fit for large folders on a Mac, while imagecompressor.com runs in the browser.",
      },
      {
        question: "Which alternative does not upload my images?",
        answer:
          "utils.sbs Image Compressor, imagecompressor.com, ImageOptim and Photopea process images locally. TinyPNG and iLoveIMG upload them to their servers.",
      },
      {
        question: "Do I need codec controls for everyday compression?",
        answer:
          "Usually not. A quality slider and a size comparison are enough for most website images. Detailed codec controls matter when you are optimising a design system or investigating quality differences.",
      },
      {
        question: "Can I compress an image without losing quality?",
        answer:
          "Lossless compression can reduce size without changing pixels, but the savings are usually smaller. Lossy compression reduces size more aggressively by discarding some detail. Use the preview to judge the trade-off.",
      },
    ],
    bottomLine:
      "If you want a simple local compressor, use utils.sbs Image Compressor. For free batch work in the browser, try imagecompressor.com; for large folders on a Mac, use ImageOptim. Squoosh remains a good choice when you actually need to compare codecs and settings.",
    related: ["tinypng"],
    reviewed: "2026-11-12",
  },
  {
    slug: "photopea",
    competitor: requireCompetitor("photopea"),
    intro:
      "Photopea is a remarkably capable image editor that runs in the browser and can open PSD files. It feels close to a desktop editor and is a strong choice when you need layers, masks and precise retouching without installing software. People usually look for an alternative because it is heavier than a single-purpose tool, because the free version is ad-supported, or because they only need a quick resize, crop or compression. The options below cover those narrower jobs as well as full editing.",
    quickPicks: [
      {
        label: "Best for quick edits",
        pick: "utils.sbs image tools — crop, resize, compress or convert without an editor.",
      },
      {
        label: "Best for compression",
        pick: "Squoosh — local codec control and side-by-side quality comparison.",
      },
      {
        label: "Best free desktop editor",
        pick: "GIMP — open source, local and built for layer-based editing.",
      },
      {
        label: "Best for templates",
        pick: "Canva — cloud design templates with a free tier.",
      },
    ],
    alternatives: [
      {
        name: "utils.sbs image tools",
        href: "/category/image",
        ours: true,
        bestFor:
          "Focused edits like crop, resize, rotate, compress and convert without a full editor.",
        pricing: "Free",
        pros: [
          "Runs locally in the browser with no account.",
          "Separate tools for each job, so there is less interface to learn.",
          "Image Compressor, Converter, Cropper and Resizer cover common tasks.",
        ],
        cons: [
          "Not a layered editor for complex compositing or retouching.",
          "No PSD editing or advanced masking.",
        ],
      },
      {
        name: "Squoosh",
        href: "https://squoosh.app/",
        bestFor:
          "Comparing codecs and compression settings before exporting a web image.",
        pricing: "Free, open source",
        pros: [
          "Runs locally in the browser.",
          "Detailed quality and codec controls.",
          "Side-by-side preview of the result.",
        ],
        cons: [
          "One image at a time.",
          "Not an editor for layers, text or retouching.",
        ],
      },
      {
        name: "TinyPNG",
        href: "https://tinypng.com/",
        bestFor:
          "One-click PNG and JPEG compression with modern format conversion.",
        pricing: "Free tier; paid Web Pro and Ultra plans",
        pros: [
          "Excellent compression with a very simple workflow.",
          "Batch compression and format conversion.",
          "Developer API and integrations.",
        ],
        cons: [
          "Images are uploaded to Tinify servers.",
          "Free plan caps images at 5 MB and 20 per session.",
          "No editing features.",
        ],
      },
      {
        name: "GIMP",
        href: "https://www.gimp.org/",
        bestFor:
          "Full layer-based image editing on the desktop without a subscription.",
        pricing: "Free, open source",
        pros: [
          "Runs locally with no account or cloud upload.",
          "Layers, masks, filters and scripting.",
          "Broad format support and an active plugin ecosystem.",
        ],
        cons: [
          "Requires a desktop installation.",
          "Interface and workflow have a learning curve.",
        ],
      },
      {
        name: "Canva",
        href: "https://www.canva.com/",
        bestFor:
          "Design templates and quick social graphics rather than precise pixel editing.",
        pricing: "Free tier; paid Pro plan",
        pros: [
          "Large template library for social and marketing assets.",
          "Easy drag-and-drop editing in the browser.",
          "Collaboration and brand tools on paid plans.",
        ],
        cons: [
          "Not a precision photo editor.",
          "Files are stored and processed in the cloud.",
          "Many useful assets require a paid plan.",
        ],
      },
      {
        name: "iLoveIMG",
        href: "https://www.iloveimg.com/",
        bestFor:
          "Simple image compression, resizing, cropping and conversion in one place.",
        pricing: "Free tier; paid Premium plan",
        pros: [
          "Broad set of focused image tools.",
          "Batch processing and mobile apps.",
          "Free plan includes 30 tasks with a 200 MB per-task limit.",
        ],
        cons: [
          "Images are uploaded to iLoveIMG servers.",
          "Not a layered editor.",
          "Free tier is ad-supported.",
        ],
      },
    ],
    matrix: [
      {
        feature: "Free tier",
        values: [
          "Unlimited",
          "Unlimited",
          "Limited",
          "Unlimited",
          "Free tier",
          "30 tasks",
        ],
      },
      {
        feature: "Processes locally",
        values: [true, true, false, true, false, false],
      },
      {
        feature: "Account required",
        values: [false, false, false, false, true, false],
      },
      {
        feature: "Layer editing",
        values: [false, false, false, true, "Limited", false],
      },
      {
        feature: "Runs in a browser",
        values: [true, true, true, false, true, true],
      },
      {
        feature: "PSD support",
        values: [false, false, false, true, false, false],
      },
    ],
    evaluation:
      "This comparison is based on the published free-tier limits and processing model on each vendor's site, checked in November 2026. Photopea is free and ad-supported, with a paid option to remove ads. GIMP is free and open source. Canva and iLoveIMG use cloud processing, while utils.sbs and Squoosh run in the browser. We did not run a retouching or output-quality benchmark for this first version; choose based on the kind of editing you actually need.",
    faqs: [
      {
        question: "Is there a free alternative to Photopea?",
        answer:
          "For focused edits, utils.sbs image tools are free and local. For full layer-based editing, GIMP is a free desktop alternative. Squoosh and TinyPNG cover compression rather than editing.",
      },
      {
        question: "Does Photopea work offline?",
        answer:
          "Photopea runs in the browser and can work with local files without uploading them, but you still need the app loaded. Check the current product documentation for offline support.",
      },
      {
        question: "Which alternative is best for simple image edits?",
        answer:
          "utils.sbs Image Cropper, Resizer and Compressor cover common jobs without a full editor. Use Photopea or GIMP when you need layers, masks or detailed retouching.",
      },
      {
        question: "Can I edit PSD files without Photoshop?",
        answer:
          "Photopea and GIMP can open PSD files, though some advanced features may not translate perfectly. Test a copy before relying on either for a critical project.",
      },
      {
        question: "Are these alternatives really free?",
        answer:
          "utils.sbs, Squoosh and GIMP are free. TinyPNG, Canva and iLoveIMG have free tiers with limits and paid upgrades. Check current limits before depending on a free plan.",
      },
    ],
    bottomLine:
      "For a quick crop, resize, compression or conversion, use the focused utils.sbs image tools and skip the editor entirely. If you need real layer-based editing, choose Photopea when you want it in the browser or GIMP when you want a local desktop app. Squoosh and TinyPNG are better only when compression is the whole job.",
    related: ["squoosh", "tinypng"],
    reviewed: "2026-11-12",
  },
];

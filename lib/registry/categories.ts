import type { ToolCategory } from "./types";

export const categories: ToolCategory[] = [
  {
    slug: "image",
    name: "Image",
    tagline: "Resize, convert, compress",
    description:
      "Everyday image plumbing that happens instantly in your browser: resize, crop, compress, convert, watermark and more.",
    icon: "Image",
    accent: "#d8f36b",
  },
  {
    slug: "photo",
    name: "Photo",
    tagline: "Filters, retouch, frames",
    description:
      "One-click photo looks, classic edits and print-ready layouts without sending a single pixel to a server.",
    icon: "Camera",
    accent: "#ffb27a",
  },
  {
    slug: "video",
    name: "Video",
    tagline: "Trim, convert, capture",
    description:
      "Practical browser video utilities powered by canvas, MediaRecorder and WebCodecs — frames, GIFs, clips and more.",
    icon: "Video",
    accent: "#ff8f8f",
  },
  {
    slug: "audio",
    name: "Audio",
    tagline: "Cut, boost, convert",
    description:
      "Edit sound with the Web Audio API. Trim, reverse, normalise, change speed and export clean WAV files locally.",
    icon: "AudioLines",
    accent: "#b9a7ff",
  },
  {
    slug: "subtitle",
    name: "Subtitles",
    tagline: "SRT, VTT and timing",
    description:
      "Convert, clean, shift and inspect caption files. Perfect for creators, translators and video editors.",
    icon: "Captions",
    accent: "#8cd8ff",
  },
  {
    slug: "pdf",
    name: "PDF",
    tagline: "Merge, split, sign",
    description:
      "A full local PDF workbench: combine, reorder, stamp, sign and convert documents with pdf-lib.",
    icon: "FileText",
    accent: "#ffd37a",
  },
  {
    slug: "files",
    name: "Files",
    tagline: "Zip, inspect, convert",
    description:
      "Everyday file plumbing in your browser: create and open ZIP archives, inspect bytes, split, join, rename, compare and preview CSV, JSON, Excel, Markdown and font files.",
    icon: "Files",
    accent: "#a5b4fc",
  },
  {
    slug: "docs",
    name: "Documents",
    tagline: "Write, format, export",
    description:
      "Markdown, text cleanup and reading tools for people who work with words all day.",
    icon: "FilePen",
    accent: "#d8f36b",
  },
  {
    slug: "business",
    name: "Business",
    tagline: "Invoices, quotes, receipts",
    description:
      "Client-ready documents and small-business helpers: invoices, quotes, receipts, proposals, hiring and admin.",
    icon: "Briefcase",
    accent: "#ffd37a",
  },
  {
    slug: "text",
    name: "Text",
    tagline: "Transform and count",
    description:
      "The classic text toolbox: case changes, cleaning, sorting, extraction, counting and everything between.",
    icon: "Type",
    accent: "#b9e7d2",
  },
  {
    slug: "developer",
    name: "Coding",
    tagline: "JSON, regex, SQL",
    description:
      "Small coding utilities that save a browser tab: format JSON, inspect tokens, test regex and scaffold types.",
    icon: "Braces",
    accent: "#a8c8ff",
  },
  {
    slug: "data",
    name: "Data",
    tagline: "CSV, TSV, tables",
    description:
      "Clean and reshape tabular data without opening a spreadsheet. Conversion, dedupe, stats and SQL.",
    icon: "Table2",
    accent: "#8ee6c2",
  },
  {
    slug: "json",
    name: "JSON",
    tagline: "Format, query, convert",
    description:
      "A JSON pit stop: prettify, minify, validate, transform to TypeScript, YAML, CSV and more.",
    icon: "Braces",
    accent: "#b7d5ff",
  },
  {
    slug: "color",
    name: "Color & Design",
    tagline: "Palettes and CSS",
    description:
      "Colour conversion, contrast checks and copy-paste CSS for gradients, shadows, glass and more.",
    icon: "Palette",
    accent: "#ffb6d5",
  },
  {
    slug: "seo",
    name: "SEO",
    tagline: "Meta, schema, snippets",
    description:
      "Technical SEO helpers for titles, descriptions, schema markup, sitemaps and search previews.",
    icon: "Search",
    accent: "#f7e68a",
  },
  {
    slug: "social",
    name: "Social",
    tagline: "Captions and character limits",
    description:
      "Platform-aware writing helpers: count characters, build hashtags and format posts that fit.",
    icon: "Share2",
    accent: "#ffb38a",
  },
  {
    slug: "generator",
    name: "Generators",
    tagline: "Names, words, prompts",
    description:
      "Instant, deterministic-on-demand generators for copy, names, prompts and placeholder content.",
    icon: "Sparkles",
    accent: "#e5c7ff",
  },
  {
    slug: "converter",
    name: "Converters",
    tagline: "Units and number systems",
    description:
      "Length, weight, temperature, data, number bases and more — converted as you type.",
    icon: "ArrowLeftRight",
    accent: "#9fe3d0",
  },
  {
    slug: "calculator",
    name: "Calculators",
    tagline: "Everyday maths",
    description:
      "Clear, fast calculators for percentages, geometry, statistics and the maths you Google weekly.",
    icon: "Calculator",
    accent: "#c6e88b",
  },
  {
    slug: "finance",
    name: "Finance",
    tagline: "Loans, pay, savings",
    description:
      "Personal finance calculators for borrowing, saving, investing, pricing and pay.",
    icon: "Landmark",
    accent: "#c1ed8c",
  },
  {
    slug: "health",
    name: "Health",
    tagline: "Body and fitness",
    description:
      "Fitness and wellbeing calculators using standard published formulas. Informational, not medical advice.",
    icon: "HeartPulse",
    accent: "#ffb3b3",
  },
  {
    slug: "time",
    name: "Time & Date",
    tagline: "Dates, clocks, timers",
    description:
      "Work out ages, durations, deadlines and time zones — or just start a reliable timer.",
    icon: "Clock",
    accent: "#a9c8ff",
  },
  {
    slug: "security",
    name: "Security",
    tagline: "Passwords and hashes",
    description:
      "Generate strong secrets, hash text and files, and encrypt notes locally with Web Crypto.",
    icon: "ShieldCheck",
    accent: "#a4e4c5",
  },
  {
    slug: "writing",
    name: "Writing",
    tagline: "Draft, tighten, outline",
    description:
      "Browser-native writing utilities for summarising, outlining, trimming and polishing copy.",
    icon: "PenLine",
    accent: "#ffd4a8",
  },
  {
    slug: "web",
    name: "Web & CSS",
    tagline: "Minify, generate, convert",
    description:
      "Front-end helpers for CSS, HTML, JS and responsive units. Copy, paste, ship.",
    icon: "Code2",
    accent: "#b7d9ff",
  },
  {
    slug: "math",
    name: "Math",
    tagline: "Formulas and geometry",
    description:
      "A pocket maths department: fractions, primes, geometry, statistics and probability.",
    icon: "Sigma",
    accent: "#d4e49f",
  },
  {
    slug: "encoding",
    name: "Encoding",
    tagline: "Base64, hex, ciphers",
    description:
      "Convert between encodings and try classic ciphers. All made and decoded on your device.",
    icon: "Binary",
    accent: "#b8c4ff",
  },
  {
    slug: "random",
    name: "Random",
    tagline: "Pick, roll, shuffle",
    description:
      "Fair random pickers, dice, coins and lists for deciding things without overthinking.",
    icon: "Dices",
    accent: "#ffc49e",
  },
  {
    slug: "qr",
    name: "QR & Barcode",
    tagline: "Scan and generate",
    description:
      "Create QR codes for links, Wi-Fi, contacts and payments — plus classic barcodes.",
    icon: "QrCode",
    accent: "#9bdcc5",
  },
  {
    slug: "mockups",
    name: "Mockups",
    tagline: "Frames, scenes, presentation",
    description:
      "Drop a screenshot or artwork into device, social, print and packaging scenes. Rendered locally with Canvas and ready to download as PNG.",
    icon: "Layers",
    accent: "#d9c8ff",
  },
  {
    slug: "utility",
    name: "Utilities",
    tagline: "Small everyday wins",
    description:
      "Timers, notepads, speech tools and odd jobs that deserve their own tab.",
    icon: "Wrench",
    accent: "#e2d8c8",
  },
];

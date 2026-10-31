import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  LockKeyhole,
  ShieldCheck,
  Zap,
} from "lucide-react";
import {
  categories,
  categoryBySlug,
  relatedTools,
  toolBySlug,
  tools,
  TOOL_COUNT,
  type Tool,
} from "@/lib/registry";
import { CategoryIcon } from "@/components/icon";
import { ToolWorkspace } from "@/components/tool-workspace";
import { ToolCard } from "@/components/tool-card";

type Params = { slug: string };

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = toolBySlug.get(slug);
  if (!tool) return {};
  const category = categoryBySlug.get(tool.category);
  return {
    title: tool.name,
    description: `${tool.description} Free, private and browser-based. No uploads or sign-up.`,
    alternates: { canonical: `/tools/${tool.slug}` },
    openGraph: {
      title: `${tool.name} · Toolhaus`,
      description: tool.description,
    },
    keywords: tool.keywords,
    other: { category: category?.name ?? "Tools" },
  };
}

const categoryNotes: Record<string, string[]> = {
  image: [
    "Processed with Canvas; the original file stays untouched.",
    "Transparency is preserved for PNG and WebP outputs.",
    "Very large images are limited by available browser memory.",
  ],
  photo: [
    "Filters and effects are applied pixel-by-pixel or with canvas filters.",
    "For best results start with a well-lit, reasonably sized image.",
    "Export is PNG unless the tool specifies otherwise.",
  ],
  video: [
    "Video export uses MediaRecorder and re-records in real time.",
    "Long videos take as long as they play; keep the tab visible.",
    "Output is WebM for recorded operations and PNG for frames.",
  ],
  audio: [
    "Decoded with Web Audio and exported as uncompressed WAV.",
    "Your browser must support the source codec.",
    "Nothing is uploaded; audio never leaves the tab.",
  ],
  subtitle: [
    "SRT and WebVTT are parsed locally with millisecond accuracy.",
    "Overlapping or malformed cues may be normalised.",
    "Keep a backup of the original caption file.",
  ],
  pdf: [
    "Built with pdf-lib entirely in the browser.",
    "Encrypted or damaged PDFs may not open.",
    "Large documents can take a moment to process.",
  ],
  docs: [
    "Generated content is assembled locally from your inputs.",
    "Review names, figures and claims before publishing.",
    "Download or copy the result while the tab is open.",
  ],
  developer: [
    "No code ever leaves your browser.",
    "Treat regex and minifier output as a convenience, not a full compiler.",
    "Always test changes in your own environment.",
  ],
  data: [
    "CSV parsing handles quoted fields and multiple delimiters.",
    "Check headers and types after converting.",
    "Large tables are limited by browser memory.",
  ],
  json: [
    "Parsing uses the browser’s native JSON implementation.",
    "Formatting is lossless; key order follows the parser.",
    "Do not paste real secrets into any online tool.",
  ],
  color: [
    "Conversions are mathematical and screen-oriented.",
    "CMYK is approximate; use a colour-managed proof for print.",
    "Contrast results follow the WCAG 2 formula.",
  ],
  seo: [
    "Templates follow current search and social conventions.",
    "Search engines may rewrite titles and descriptions.",
    "This is guidance, not a ranking guarantee.",
  ],
  social: [
    "Character limits can change; verify in the platform before posting.",
    "Templates are starting points — edit for your voice.",
    "Hashtags are generated from your topic, not live trends.",
  ],
  generator: [
    "Generator data is fictional and for mockups or testing.",
    "Use cryptographic randomness for anything security-sensitive.",
    "Avoid using generated identities for real people.",
  ],
  converter: [
    "Conversions use standard factors and are rounded for display.",
    "Currency conversion requires a rate you provide.",
    "Check units in high-stakes contexts.",
  ],
  calculator: [
    "Formulas are standard reference calculations.",
    "Results are estimates and may not suit every edge case.",
    "Not financial, medical or legal advice.",
  ],
  finance: [
    "Calculations assume fixed rates unless stated otherwise.",
    "Fees, taxes and compounding frequency vary by lender.",
    "Talk to a qualified professional before making decisions.",
  ],
  health: [
    "Estimates use published formulas and are informational only.",
    "Individual health needs vary.",
    "Consult a clinician for medical advice.",
  ],
  time: [
    "Dates use your device clock and time zone unless specified.",
    "Daylight-saving transitions can affect exact durations.",
    "Verify important deadlines in your calendar.",
  ],
  security: [
    "Secrets are generated and processed with Web Crypto.",
    "Never share passwords or keys over insecure channels.",
    "AES uses PBKDF2-SHA256 for key derivation.",
  ],
  writing: [
    "Browser-native writing utilities, not a hosted AI model.",
    "Extractive summaries keep the original sentences.",
    "Always review generated copy before publishing.",
  ],
  web: [
    "Output targets modern browsers.",
    "Minification is lightweight and not a substitute for a build step.",
    "Test generated CSS across the browsers you support.",
  ],
  math: [
    "Uses standard formulas and double-precision arithmetic.",
    "Fractions and large factorials may hit numeric limits.",
    "Double-check inputs and units.",
  ],
  encoding: [
    "Encoding and decoding happen locally.",
    "Binary and hex decoders expect complete byte groups.",
    "Do not treat obfuscation as encryption.",
  ],
  random: [
    "Uses Math.random except where crypto randomness is noted.",
    "Every click produces a new result.",
    "For security-sensitive values, use the password generator.",
  ],
  qr: [
    "Generated with the qrcode and JsBarcode libraries.",
    "Test-scan before printing; size and contrast matter.",
    "Do not embed secrets in a public QR code.",
  ],
  mockups: [
    "Stylised canvas scenes, not photographic templates.",
    "Upload a screenshot or artwork; it is placed automatically.",
    "Export is a high-resolution PNG with no watermark.",
  ],
  utility: [
    "Runs entirely in this tab.",
    "Some features depend on browser APIs and permissions.",
    "No data is retained after you close the page.",
  ],
};

export default async function ToolPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const tool = toolBySlug.get(slug);
  if (!tool) notFound();
  const category = categoryBySlug.get(tool.category);
  const notes = categoryNotes[tool.category] ?? [
    "Runs locally in your browser.",
    "No files are uploaded.",
    "No account required.",
  ];
  const related = relatedTools(tool, 4);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    description: tool.description,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    isAccessibleForFree: true,
    featureList: notes,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="relative overflow-hidden border-b border-ink/10">
        <div
          className="absolute inset-0 paper-grid opacity-40"
          aria-hidden="true"
        />
        <div
          className="absolute -right-16 -top-20 h-64 w-64 rounded-full opacity-30 blur-[60px]"
          style={{ background: category?.accent }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1400px] px-4 pb-8 pt-6 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
            <Link
              href="/tools"
              className="inline-flex items-center gap-1 hover:text-ink"
            >
              <ArrowLeft className="h-3 w-3" /> All tools
            </Link>
            <span className="text-line">/</span>
            <Link
              href={`/category/${tool.category}`}
              className="hover:text-ink"
            >
              {category?.name}
            </Link>
            <span className="text-line">/</span>
            <span className="text-ink/70">{tool.name}</span>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink/10"
                  style={{ background: category?.accent }}
                >
                  <CategoryIcon
                    name={category?.icon ?? "Sparkles"}
                    className="h-4 w-4"
                  />
                </span>
                <span className="mono-label text-muted">
                  {category?.name} · Tool{" "}
                  {String(
                    tools.findIndex((item) => item.slug === tool.slug) + 1,
                  ).padStart(3, "0")}{" "}
                  of {TOOL_COUNT}
                </span>
              </div>
              <h1 className="serif mt-4 text-[clamp(2.7rem,5vw,4.6rem)] leading-[0.9] tracking-[-0.04em]">
                {tool.name}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px]">
                {tool.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-card px-3 py-1.5 text-[11px]">
                <LockKeyhole className="h-3 w-3" /> Runs locally
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-card px-3 py-1.5 text-[11px]">
                <Zap className="h-3 w-3" /> No sign-up
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-card px-3 py-1.5 text-[11px]">
                <ShieldCheck className="h-3 w-3" /> Free
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-ink/10 bg-paper/40 p-3 shadow-[0_28px_80px_-48px_rgba(20,21,15,0.4)] sm:p-5">
          <ToolWorkspace tool={tool} />
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.7fr]">
          <div>
            <p className="mono-label text-muted">Good to know</p>
            <h2 className="serif mt-2 text-3xl tracking-[-0.02em]">
              How this tool behaves.
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {notes.map((note, index) => (
                <div
                  key={note}
                  className="rounded-xl border border-line bg-card p-4"
                >
                  <p className="font-mono text-[10px] text-muted">
                    0{index + 1}
                  </p>
                  <p className="mt-4 text-[12px] leading-relaxed text-muted">
                    {note}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-card p-5">
            <p className="mono-label text-muted">Privacy</p>
            <h2 className="mt-2 text-lg font-medium tracking-[-0.01em]">
              Nothing is uploaded.
            </h2>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              {tool.name} uses browser APIs and JavaScript running in this tab.
              There is no file-upload endpoint, no account system and no
              analytics tied to your input.
            </p>
            <Link
              href="/about"
              className="mt-4 inline-flex items-center gap-1 text-[11px] font-medium underline decoration-lime decoration-2 underline-offset-4"
            >
              How local processing works <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="mt-14 border-t border-ink/10 pt-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="mono-label text-muted">Keep going</p>
              <h2 className="serif mt-2 text-3xl tracking-[-0.02em]">
                More in {category?.name}.
              </h2>
            </div>
            <Link
              href={`/category/${tool.category}`}
              className="hidden items-center gap-1.5 text-xs text-muted hover:text-ink sm:inline-flex"
            >
              See all {category?.name} tools{" "}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ToolCard key={item.slug} tool={item} compact />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

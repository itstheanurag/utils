import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, ShieldCheck, Wand2 } from "lucide-react";
import { CATEGORY_COUNT, TOOL_COUNT } from "@/lib/registry";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const metadata: Metadata = {
  title: "Methodology — how utils.sbs builds and reviews tools",
  description:
    "How utils.sbs builds browser-based tools: local processing, supported engines, accuracy, limitations, privacy and the review process behind every tool page.",
  alternates: { canonical: "/methodology" },
  openGraph: {
    type: "article",
    title: "Methodology · utils.sbs",
    description:
      "Local processing, supported engines, accuracy and the review process behind every tool.",
    url: `${BASE}/methodology`,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${BASE}/methodology#page`,
      url: `${BASE}/methodology`,
      name: "Methodology — how utils.sbs builds and reviews tools",
      description:
        "How utils.sbs builds browser-based tools, how processing and calculations work, and how tools are reviewed.",
      inLanguage: "en",
      dateModified: new Date().toISOString(),
      isPartOf: { "@id": `${BASE}#website` },
      about: { "@id": `${BASE}#organization` },
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["#summary"],
      },
    },
    {
      "@type": "Organization",
      "@id": `${BASE}#organization`,
      name: "utils.sbs",
      url: BASE,
      description:
        "A catalogue of local-first browser utilities with no uploads, no accounts and no install.",
    },
  ],
};

export default function MethodologyPage() {
  return (
    <article className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-[11px] text-muted"
      >
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span className="text-muted/30">/</span>
        <span className="text-ink">Methodology</span>
      </nav>

      <div className="mt-6 max-w-3xl">
        <p className="mono-label text-brand">Methodology</p>
        <h1 className="serif mt-3 text-5xl leading-[0.9] tracking-[-0.04em] sm:text-6xl">
          How the tools are built,
          <br />
          and how they are checked.
        </h1>
        <p
          id="summary"
          className="mt-6 max-w-2xl text-[15px] leading-relaxed text-muted"
        >
          utils.sbs is a catalogue of {TOOL_COUNT} browser-based tools across{" "}
          {CATEGORY_COUNT} categories. Processing happens on the device whenever
          the browser platform allows it, and every tool page explains its
          input, output, supported engine, calculation method and limitations.
        </p>
        <p className="mt-3 text-[11px] text-muted/70">
          Reviewed by the utils.sbs team · Updated{" "}
          {new Date().toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>

      <div className="mt-12 grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: "Local-first",
            body: "Files are decoded and processed in the tab with browser APIs. There is no upload step for the tools that support local processing.",
          },
          {
            icon: Wand2,
            title: "One job per page",
            body: "Each tool has a focused workspace. Larger editing workflows live in a separate studio, so a tool page does not grow into a suite.",
          },
          {
            icon: BookOpen,
            title: "Explicit limits",
            body: "Every page states the engine, supported formats and known limitations instead of hiding device or browser constraints behind a spinner.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="depth-card rounded-xl border border-ink/10 bg-card p-5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-lime">
                <Icon className="h-4 w-4" />
              </span>
              <h2 className="mt-4 text-sm font-medium">{item.title}</h2>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                {item.body}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="mono-label text-muted">The architecture</p>
          <h2 className="serif mt-3 text-4xl leading-[0.95] tracking-[-0.03em]">
            The browser is the computer.
          </h2>
        </div>
        <div className="space-y-4 text-[13.5px] leading-relaxed text-muted">
          <p>
            Images are decoded and transformed with the Canvas API. PDFs are
            parsed and rebuilt with pdf-lib. Audio uses the Web Audio API. Video
            uses canvas, MediaRecorder and WebCodecs where available. Text,
            data, JSON and developer tools use JavaScript in the page.
          </p>
          <p>
            A tool page lists the engine it uses under “At a glance”. That
            engine is the same one used by the workspace on the page. When a
            browser does not expose a required API, the tool explains the
            limitation instead of silently uploading the file.
          </p>
          <p>
            Studios are separate full-page workspaces for larger media jobs.
            They use the same local-first approach and are linked from the
            relevant category and tool pages.
          </p>
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="mono-label text-muted">Calculations</p>
          <h2 className="serif mt-3 text-4xl leading-[0.95] tracking-[-0.03em]">
            Reference results, not black boxes.
          </h2>
        </div>
        <div className="space-y-4 text-[13.5px] leading-relaxed text-muted">
          <p>
            Calculator pages show the formula or method used. The result is
            computed from the values entered in the page with standard
            JavaScript arithmetic and displayed with the relevant units. Where
            intermediate values help, they are included in the result panel.
          </p>
          <p>
            Calculations are reference tools. They are not financial, medical,
            legal or safety-critical advice. Important decisions should be
            verified against the source formula or a qualified professional.
          </p>
          <p>
            <Link
              href="/category/calculator"
              className="font-medium text-ink underline decoration-line underline-offset-2 hover:decoration-ink"
            >
              Browse the calculator shelf
            </Link>{" "}
            to see the formula shown on each page.
          </p>
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="mono-label text-muted">Review process</p>
          <h2 className="serif mt-3 text-4xl leading-[0.95] tracking-[-0.03em]">
            Every tool page is checked against the same checklist.
          </h2>
        </div>
        <div className="space-y-4 text-[13.5px] leading-relaxed text-muted">
          <p>
            Each page states what the tool does, its input and output formats,
            the engine it uses and its known limitations. Calculator pages add
            the formula. Media pages add privacy and browser-support notes.
          </p>
          <p>
            Pages are reviewed when a tool changes. The review date is shown on
            the page, and the sitemap is regenerated with each build so search
            engines and agents see the current set of tools.
          </p>
          <p>
            The catalogue is intentionally focused: one tool per job, a
            dedicated page for each tool, and a category index that links every
            page. There are no accounts, no upload endpoints and no per-file
            limits imposed by a server queue.
          </p>
        </div>
      </div>

      <div className="mt-14">
        <p className="mono-label text-muted">References</p>
        <h2 className="serif mt-3 text-4xl leading-[0.95] tracking-[-0.03em]">
          Primary sources for the engines we use.
        </h2>
        <ul className="mt-4 grid gap-2 text-[13px] text-muted sm:grid-cols-2">
          {[
            [
              "MDN — Canvas API",
              "https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API",
            ],
            [
              "MDN — Web Audio API",
              "https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API",
            ],
            [
              "MDN — MediaRecorder",
              "https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder",
            ],
            [
              "MDN — WebCodecs API",
              "https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API",
            ],
            ["pdf-lib documentation", "https://pdf-lib.js.org/"],
          ].map(([label, href]) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink"
              >
                {label}
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-14 rounded-2xl border border-dashed border-ink/20 bg-white p-6 sm:p-8">
        <p className="mono-label text-brand">Machine-readable</p>
        <h2 className="serif mt-2 text-3xl leading-none tracking-[-0.03em]">
          For search engines and agents.
        </h2>
        <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-muted">
          The full catalogue is also available as plain text for AI assistants
          and agents, alongside the sitemap used by search engines.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            href="/llms.txt"
            className="depth-raised rounded-full border border-line bg-card px-3 py-2 text-xs text-muted transition hover:border-ink/30 hover:text-ink"
          >
            llms.txt
          </Link>
          <Link
            href="/llms-full.txt"
            className="depth-raised rounded-full border border-line bg-card px-3 py-2 text-xs text-muted transition hover:border-ink/30 hover:text-ink"
          >
            llms-full.txt
          </Link>
          <Link
            href="/sitemap.xml"
            className="depth-raised rounded-full border border-line bg-card px-3 py-2 text-xs text-muted transition hover:border-ink/30 hover:text-ink"
          >
            sitemap.xml
          </Link>
          <Link
            href="/tools"
            className="depth-ink inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-2 text-xs font-medium text-paper hover:bg-ink-soft"
          >
            All {TOOL_COUNT} tools
            <ArrowUpRight className="h-3.5 w-3.5 text-lime" />
          </Link>
        </div>
      </div>
    </article>
  );
}

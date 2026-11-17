import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, HelpCircle } from "lucide-react";
import { CATEGORY_COUNT, TOOL_COUNT } from "@/lib/registry";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const metadata: Metadata = {
  title: "FAQ — free browser tools, privacy and limits",
  description: `Common questions about utils.sbs: pricing, accounts, file uploads, browser support, accuracy and limits across ${TOOL_COUNT} tools.`,
  alternates: { canonical: "/faq" },
  openGraph: {
    type: "website",
    title: "FAQ · utils.sbs",
    description: "Pricing, privacy, browser support and how the tools work.",
    url: `${BASE}/faq`,
  },
};

const faqs = [
  {
    question: "Are the tools on utils.sbs free?",
    answer: `Yes. All ${TOOL_COUNT} tools are free to use. There is no per-file charge, no paid tier and no account requirement.`,
  },
  {
    question: "Do I need an account to use a tool?",
    answer:
      "No. Open a tool page and use the workspace immediately. There is no sign-in, email capture or subscription step.",
  },
  {
    question: "Are my files uploaded to a server?",
    answer:
      "The tools are designed to process input locally in the browser whenever the platform API allows it. Files are not uploaded to a server for processing. Some tools depend on browser APIs that may not be available in every browser.",
  },
  {
    question: "Is there a file size limit?",
    answer:
      "There is no server-side file limit. Practical limits depend on the device: available memory, CPU and the browser's maximum canvas or media size. Very large videos, PDFs or images may be slow or fail to decode on low-memory devices.",
  },
  {
    question: "Can I use the tools offline?",
    answer:
      "Once a tool page has loaded, its processing runs locally. If the page is already open and the browser keeps it available, the tool can continue without a network connection. Reloading or opening a new page still needs the site.",
  },
  {
    question: "How accurate are the calculators?",
    answer:
      "Calculator pages show the formula or method used. Results are computed from the values you enter with standard JavaScript arithmetic. They are reference calculations, not financial, medical, legal or safety-critical advice.",
  },
  {
    question: "Do the tools work on mobile?",
    answer:
      "Yes. The pages are responsive and work in modern mobile browsers. Very large files may be limited by the device's available memory and by mobile browser API support.",
  },
  {
    question: "How are the tools built and reviewed?",
    answer:
      "Every tool has its own page with its input, output, engine, limitations and, where relevant, the calculation method. The methodology page explains the local-first architecture, accuracy, privacy and review process.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "FAQPage",
      "@id": `${BASE}/faq#faq`,
      url: `${BASE}/faq`,
      name: "utils.sbs frequently asked questions",
      inLanguage: "en",
      isPartOf: { "@id": `${BASE}#website` },
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${BASE}/faq#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE },
        { "@type": "ListItem", position: 2, name: "FAQ", item: `${BASE}/faq` },
      ],
    },
  ],
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-[860px] px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <p className="mono-label text-muted">FAQ</p>
      <h1 className="serif mt-4 text-5xl leading-[0.9] tracking-[-0.04em] sm:text-7xl">
        Questions, answered.
      </h1>
      <p className="mt-6 text-[15px] leading-relaxed text-muted">
        The short answers about pricing, accounts, privacy, limits and how the{" "}
        {TOOL_COUNT} tools across {CATEGORY_COUNT} categories work.
      </p>

      <div
        id="faq"
        className="mt-12 space-y-8 text-sm leading-relaxed text-muted"
      >
        {faqs.map((faq) => (
          <section key={faq.question}>
            <h2 className="text-lg font-medium text-ink">{faq.question}</h2>
            <p className="mt-2">{faq.answer}</p>
          </section>
        ))}
      </div>

      <div className="mt-12 flex items-center gap-3 rounded-2xl border border-ink/10 bg-lime p-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-lime">
          <HelpCircle className="h-4 w-4" />
        </span>
        <p className="text-xs leading-relaxed text-ink/80">
          Still curious? The tools are local-first, free and do not require an
          account.
        </p>
      </div>

      <Link
        href="/tools"
        className="mt-8 inline-flex items-center gap-2 text-xs font-medium underline decoration-lime decoration-2 underline-offset-4"
      >
        Browse all tools <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const metadata: Metadata = {
  title: "Contact — bugs, requests and feedback",
  description:
    "Reach the utils.sbs team about a bug, a feature request, or anything else at support@utils.sbs.",
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    title: "Contact · utils.sbs",
    description:
      "Bugs, feature requests or anything else — email support@utils.sbs.",
    url: `${BASE}/contact`,
  },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[860px] px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <p className="mono-label text-muted">Contact</p>
      <h1 className="serif mt-4 text-5xl leading-[0.9] tracking-[-0.04em] sm:text-7xl">
        Talk to a human.
      </h1>
      <p className="mt-6 max-w-[620px] text-[15px] leading-relaxed text-muted">
        Found a bug, want to request a tool, or have a question about anything
        else? Just send us an email. There is no ticket form and no account
        needed — every message reaches a real inbox.
      </p>

      <a
        href="mailto:support@utils.sbs"
        className="mt-10 inline-flex items-center gap-3 rounded-2xl border border-ink/10 bg-lime px-5 py-4 transition hover:border-ink/30"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-lime">
          <Mail className="h-4 w-4" />
        </span>
        <span>
          <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-ink/60">
            Email us
          </span>
          <span className="mt-0.5 block text-sm font-medium text-ink">
            support@utils.sbs
          </span>
        </span>
        <ArrowUpRight className="ml-2 h-4 w-4 text-ink/60" />
      </a>

      <div className="mt-12 space-y-4 text-sm leading-relaxed text-muted">
        <p>
          <span className="font-medium text-ink">Bugs:</span> tell us what you
          were doing and what went wrong. A screenshot or the file type helps,
          but never send sensitive files.
        </p>
        <p>
          <span className="font-medium text-ink">Requests:</span> describe the
          tool or feature you would like to see. We read every suggestion.
        </p>
        <p>
          <span className="font-medium text-ink">Anything else:</span>{" "}
          questions, feedback or corrections are welcome too.
        </p>
      </div>

      <Link
        href="/tools"
        className="mt-10 inline-flex items-center gap-2 text-xs font-medium underline decoration-lime decoration-2 underline-offset-4"
      >
        Browse all tools <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  LockKeyhole,
  Zap,
  Globe2,
  Cpu,
  ShieldCheck,
} from "lucide-react";
import { categories, TOOL_COUNT } from "@/lib/registry";

export const metadata: Metadata = {
  title: "Why local",
  description:
    "How utils runs {TOOL_COUNT} tools entirely in your browser without uploading files or requiring an account.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <p className="mono-label text-muted">Our approach</p>
      <h1 className="serif mt-4 max-w-3xl text-5xl leading-[0.9] tracking-[-0.04em] sm:text-7xl">
        Tools should be <span className="italic">private by default.</span>
      </h1>
      <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-muted">
        utils is a working shelf of {TOOL_COUNT} utilities across{" "}
        {categories.length} categories. Every one runs in your browser. That is
        not a marketing line — it is the architecture.
      </p>

      <div className="mt-14 grid gap-3 sm:grid-cols-3">
        {[
          [
            LockKeyhole,
            "No uploads",
            "There is no server endpoint for your files. Browser APIs read them directly.",
          ],
          [
            Zap,
            "No waiting",
            "Processing starts immediately because there is no queue, account or round-trip.",
          ],
          [
            Globe2,
            "No lock-in",
            "Use a tool, close the tab. Nothing is retained, nothing follows you around.",
          ],
        ].map(([Icon, title, body]) => {
          const IconComponent = Icon as typeof LockKeyhole;
          return (
            <div
              key={title as string}
              className="rounded-2xl border border-ink/10 bg-card p-5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime">
                <IconComponent className="h-4.5 w-4.5" />
              </span>
              <h2 className="mt-5 text-sm font-medium">{title as string}</h2>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                {body as string}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="mono-label text-muted">Under the hood</p>
          <h2 className="serif mt-3 text-4xl leading-[0.95] tracking-[-0.03em]">
            The browser is the computer.
          </h2>
        </div>
        <div className="space-y-5 text-sm leading-relaxed text-muted">
          <p>
            Images are decoded and transformed with Canvas. PDFs are parsed and
            rebuilt with pdf-lib. Audio runs through Web Audio and is exported
            as WAV. Video uses MediaRecorder, canvas capture streams and gifenc.
            Security tools lean on Web Crypto. Data tools parse CSV in
            JavaScript.
          </p>
          <p>
            That means your files never travel across the internet. It also
            means performance depends on your device — very large videos and
            PDFs can take time, and some features require modern browser APIs.
            We would rather be honest about those limits than hide them behind a
            loading spinner.
          </p>
          <p>
            There are no accounts. No trackers tied to your input. No “upgrade
            to process larger files” wall. If a tool cannot do something
            locally, it does not pretend to.
          </p>
        </div>
      </div>

      <div className="mt-16 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [Cpu, `${TOOL_COUNT}`, "tools across 29 categories"],
          [LockKeyhole, "0", "files uploaded"],
          [ShieldCheck, "100%", "free to use"],
          [Globe2, String(categories.length), "categories"],
        ].map(([Icon, value, label]) => {
          const IconComponent = Icon as typeof Cpu;
          return (
            <div
              key={label as string}
              className="rounded-2xl border border-ink/10 bg-ink p-5 text-paper"
            >
              <IconComponent className="h-4 w-4 text-lime" />
              <p className="serif mt-8 text-4xl">{value as string}</p>
              <p className="mt-1 text-[11px] text-paper/45">
                {label as string}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-16 rounded-3xl border border-ink/10 bg-lime p-8 sm:p-10">
        <p className="mono-label text-ink/50">No catch</p>
        <h2 className="serif mt-3 max-w-2xl text-4xl leading-[0.95] tracking-[-0.03em] sm:text-5xl">
          Go find the tool you needed five minutes ago.
        </h2>
        <Link
          href="/categories"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-xs font-medium text-paper"
        >
          Browse {categories.length} categories{" "}
          <ArrowUpRight className="h-3.5 w-3.5 text-lime" />
        </Link>
      </div>
    </div>
  );
}

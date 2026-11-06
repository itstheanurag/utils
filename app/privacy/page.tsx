import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { TOOL_COUNT } from "@/lib/registry";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "utils is built around local browser processing. Read what that means for your files and data.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[860px] px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <p className="mono-label text-muted">Privacy</p>
      <h1 className="serif mt-4 text-5xl leading-[0.9] tracking-[-0.04em] sm:text-7xl">
        Your files stay yours.
      </h1>
      <p className="mt-6 text-[15px] leading-relaxed text-muted">
        The short version: utils does not upload your files, create profiles
        from your inputs, or require an account. {TOOL_COUNT} tools run using
        browser APIs on your device.
      </p>

      <div className="mt-12 space-y-8 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="text-lg font-medium text-ink">
            What happens to files?
          </h2>
          <p className="mt-2">
            Images, PDFs, audio, video and data are read by JavaScript in your
            browser. If a tool needs to process a file, it does so in memory.
            There is no file-upload endpoint. When you close or refresh the tab,
            the in-memory copy is released.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-medium text-ink">What is stored?</h2>
          <p className="mt-2">
            The notepad uses local storage so it can survive a refresh; that
            data remains in your browser and can be cleared from the notepad
            itself. We do not set advertising cookies or build cross-site
            profiles. Hosting providers may keep standard server logs (IP
            address, user agent, requested URL) for security and reliability;
            those logs do not include file contents because files are never
            sent.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-medium text-ink">Third parties</h2>
          <p className="mt-2">
            The site loads its own fonts and scripts. If you use browser
            features such as speech recognition, your browser or operating
            system may process audio according to its own policies. Tools that
            rely on those features include an in-page note.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-medium text-ink">Your choices</h2>
          <p className="mt-2">
            You can use the site without an account. You can block third-party
            requests, clear local storage, or work offline after loading a tool.
            For maximum privacy on shared devices, close the tab when you are
            finished.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-medium text-ink">Sensitive material</h2>
          <p className="mt-2">
            Local processing reduces exposure, but the page still executes in
            your browser. Keep your browser updated, avoid pasting real secrets
            into demo fields, and do not treat this site as a secure vault.
          </p>
        </section>
      </div>

      <div className="mt-12 flex items-center gap-3 rounded-2xl border border-ink/10 bg-lime p-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-lime">
          <LockKeyhole className="h-4 w-4" />
        </span>
        <p className="text-xs leading-relaxed text-ink/80">
          Have a privacy question? The architecture is simple: the tools are the
          product, not your data.
        </p>
      </div>

      <Link
        href="/categories"
        className="mt-8 inline-flex items-center gap-2 text-xs font-medium underline decoration-lime decoration-2 underline-offset-4"
      >
        Browse the categories <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export function NotFoundContent() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
      <div className="depth-raised inline-flex items-center gap-2 rounded-lg border border-dashed border-ink/25 bg-white px-3 py-1.5 text-[11px] font-medium text-muted">
        <Sparkles className="h-3.5 w-3.5 text-brand" />
        404 · off the shelf
      </div>
      <h1 className="serif mt-5 text-5xl leading-[0.95] tracking-[-0.04em] sm:text-6xl">
        That tool is not on the shelf.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        The link may be outdated, or the tool may have moved. There are still
        plenty of useful things one click away.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/tools"
          className="depth-ink rounded-full bg-ink px-5 py-3 text-xs font-medium text-paper hover:bg-ink-soft"
        >
          Browse all tools
        </Link>
        <Link
          href="/categories"
          className="depth-raised rounded-full border border-ink/20 bg-white px-5 py-3 text-xs font-medium transition hover:border-ink/40"
        >
          Browse categories
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full px-3 py-3 text-xs font-medium text-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </Link>
      </div>
    </div>
  );
}

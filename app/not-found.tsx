import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
      <p className="mono-label text-muted">404</p>
      <h1 className="serif mt-4 text-6xl tracking-[-0.04em]">
        That tool is not on the shelf.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        The link may be outdated, or the tool may have moved. There are still
        plenty of useful things one click away.
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          href="/categories"
          className="rounded-full bg-ink px-5 py-3 text-xs font-medium text-paper"
        >
          Browse categories
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-3 text-xs font-medium"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </Link>
      </div>
    </div>
  );
}

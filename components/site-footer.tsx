import Link from "next/link";
import { categories, TOOL_COUNT } from "@/lib/registry";
import { ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  const columns = [
    categories.slice(0, 7),
    categories.slice(7, 14),
    categories.slice(14, 21),
    categories.slice(21),
  ];
  return (
    <footer className="relative overflow-hidden border-t border-ink/15 bg-ink text-paper">
      <div
        className="absolute inset-0 opacity-[0.16] paper-grid"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-[1400px] px-4 pb-8 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-lime text-ink">
                <svg
                  viewBox="0 0 32 32"
                  className="h-5 w-5"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M16 3v26M3 16h26M6.8 6.8l18.4 18.4M25.2 6.8 6.8 25.2"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="text-xl font-semibold tracking-[-0.03em]">
                toolhaus.
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-paper/55">
              {TOOL_COUNT} useful tools across {categories.length} categories.
              No uploads, no accounts, no nonsense — just the work, done in your
              browser.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-paper/70">
                100% client-side
              </span>
              <span className="rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-paper/70">
                No tracking
              </span>
              <span className="rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-paper/70">
                Free forever
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-4">
            {columns.map((column, index) => (
              <div key={index}>
                <p className="mono-label mb-4 text-paper/35">
                  {index === 0
                    ? "Make"
                    : index === 1
                      ? "Work"
                      : index === 2
                        ? "Decide"
                        : "Everyday"}
                </p>
                <ul className="space-y-2.5">
                  {column.map((category) => (
                    <li key={category.slug}>
                      <Link
                        href={`/category/${category.slug}`}
                        className="text-[13px] text-paper/65 transition hover:text-lime"
                      >
                        {category.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 border-t border-white/12 pt-6">
          <div className="flex flex-col items-start justify-between gap-4 text-xs text-paper/40 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} Toolhaus. Built for the browser.</p>
            <div className="flex items-center gap-5">
              <Link href="/about" className="hover:text-paper">
                About
              </Link>
              <Link href="/privacy" className="hover:text-paper">
                Privacy
              </Link>
              <Link href="/sitemap.xml" className="hover:text-paper">
                Sitemap
              </Link>
              <Link
                href="/tools"
                className="inline-flex items-center gap-1 text-lime hover:text-lime/80"
              >
                Start exploring <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

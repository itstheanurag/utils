import Link from "next/link";
import Image from "next/image";
import mascot from "@/public/mascot.png";
import { categories, TOOL_COUNT } from "@/lib/registry";
import {
  alternativePages,
  bestPages,
  formatComparisons,
} from "@/lib/seo/seo-pages";
import { ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  const columns = [
    categories.slice(0, 8),
    categories.slice(8, 16),
    categories.slice(16, 23),
    categories.slice(23),
  ];
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_2fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <Image
                src={mascot}
                alt=""
                width={44}
                height={44}
                className="h-10 w-10 object-contain"
              />
              <span className="text-xl font-bold tracking-[-0.045em]">
                utils<span className="text-brand">.sbs</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              {TOOL_COUNT} browser-native tools across {categories.length}{" "}
              categories. No uploads, no accounts, no server round-trip.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full border border-line bg-paper px-3 py-1.5 text-[11px] text-muted">
                100% client-side
              </span>
              <span className="rounded-full border border-line bg-paper px-3 py-1.5 text-[11px] text-muted">
                No tracking
              </span>
              <span className="rounded-full border border-line bg-paper px-3 py-1.5 text-[11px] text-muted">
                Free to use
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-4">
            {columns.map((column, index) => (
              <div key={index}>
                <p className="mono-label mb-4 text-muted/60">
                  {["Make", "Work", "Decide", "Everyday"][index]}
                </p>
                <ul className="space-y-2.5">
                  {column.map((category) => (
                    <li key={category.slug}>
                      <Link
                        href={`/category/${category.slug}`}
                        className="text-[13px] text-muted transition hover:text-brand"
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

        <div className="mt-14 border-t border-line pt-6">
          <div className="flex flex-col items-start justify-between gap-4 text-xs text-muted sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} utils.sbs. Built for the browser.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link href="/tools" className="transition hover:text-ink">
                All tools
              </Link>
              {formatComparisons.length > 0 && (
                <Link href="/compare" className="transition hover:text-ink">
                  Compare formats
                </Link>
              )}
              {alternativePages.length > 0 && (
                <Link
                  href="/alternatives"
                  className="transition hover:text-ink"
                >
                  Alternatives
                </Link>
              )}
              {bestPages.length > 0 && (
                <Link href="/best" className="transition hover:text-ink">
                  Best tools
                </Link>
              )}
              <Link href="/methodology" className="transition hover:text-ink">
                Methodology
              </Link>
              <Link href="/faq" className="transition hover:text-ink">
                FAQ
              </Link>
              <Link href="/contact" className="transition hover:text-ink">
                Contact
              </Link>
              <Link href="/privacy" className="transition hover:text-ink">
                Privacy
              </Link>
              <Link href="/sitemap.xml" className="transition hover:text-ink">
                Sitemap
              </Link>
              <Link
                href="/tools"
                className="inline-flex items-center gap-1 font-medium text-brand hover:text-brand-deep"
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

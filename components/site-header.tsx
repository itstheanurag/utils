"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { SearchButton } from "./search";
import { TOOL_COUNT } from "@/lib/registry";

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-lime">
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
          <span className="text-[19px] font-semibold tracking-[-0.03em]">
            toolhaus<span className="text-lime-deep">.</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {[
            ["/tools", "All tools"],
            ["/categories", "Categories"],
            ["/about", "Why local"],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="rounded-full px-3 py-1.5 text-sm text-muted transition hover:bg-paper-2 hover:text-ink"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <SearchButton />
          <Link
            href="/tools"
            className="hidden items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-medium text-paper transition hover:bg-ink-soft sm:flex"
          >
            Browse {TOOL_COUNT} tools
            <ArrowUpRight className="h-3.5 w-3.5 text-lime" />
          </Link>
          <button
            onClick={() => setMobileOpen((value) => !value)}
            className="rounded-full border border-ink/15 bg-card p-2 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="border-t border-line bg-paper px-4 pb-5 pt-3 md:hidden">
          <div className="flex flex-col gap-1">
            {[
              ["/tools", `All ${TOOL_COUNT} tools`],
              ["/categories", "Categories"],
              ["/about", "Why local"],
              ["/privacy", "Privacy"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm hover:bg-paper-2"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

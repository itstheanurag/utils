"use client";

import Link from "next/link";
import Image from "next/image";
import mascot from "@/public/mascot.png";
import { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { SearchButton } from "./search";

const links = [
  ["/categories", "Categories"],
  ["/tools", "All tools"],
  ["/methodology", "Methodology"],
  ["/faq", "FAQ"],
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center gap-8 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <Image
            src={mascot}
            alt=""
            width={44}
            height={44}
            priority
            className="h-10 w-10 object-contain transition duration-200 group-hover:-rotate-3"
          />
          <span className="text-[20px] font-bold tracking-[-0.045em]">
            utils<span className="text-brand">.sbs</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="text-[13.5px] font-medium text-muted transition hover:text-ink"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          <SearchButton />
          <Link
            href="/categories"
            className="hidden items-center gap-1.5 rounded-full bg-brand px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-deep sm:flex"
          >
            Browse categories
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            onClick={() => setMobileOpen((value) => !value)}
            className="rounded-full border border-line bg-white p-2 md:hidden"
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
        <div className="border-t border-line bg-white px-4 pb-5 pt-3 md:hidden">
          <div className="flex flex-col gap-1">
            {[
              ["/categories", "Categories"],
              ["/tools", "All tools"],
              ["/methodology", "Methodology"],
              ["/faq", "FAQ"],
              ["/privacy", "Privacy"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-paper-2"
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

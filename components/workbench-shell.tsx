"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, LayoutGrid, Search } from "lucide-react";
import mascot from "@/public/mascot.png";
import {
  CATEGORY_COUNT,
  TOOL_COUNT,
  categories,
  categoryBySlug,
  toolBySlug,
  toolsInCategory,
} from "@/lib/registry";
import { categoryTheme } from "@/lib/site/category-theme";
import {
  alternativePages,
  bestPages,
  formatComparisons,
} from "@/lib/seo/seo-pages";
import type { StudioKind } from "@/lib/site/studio-router";
import { recordRecentTool } from "@/lib/site/recent-tools";
import { ToolsSidebar } from "./tools-sidebar";
import { CategoryIcon } from "./icon";
import { MobileWorkbenchNav, type MobilePanel } from "./workbench-mobile-nav";
import { openSearch } from "./search";
import type { CatalogItem } from "./landing-catalog";

const catalog: CatalogItem[] = categories.map((category) => ({
  slug: category.slug,
  name: category.name,
  tagline: category.tagline,
  description: category.description,
  icon: category.icon,
  count: toolsInCategory(category.slug).length,
  theme: categoryTheme(category.slug),
}));

const STUDIO_CATEGORY: Record<StudioKind, string> = {
  images: "image",
  screenshots: "photo",
  audio: "audio",
  video: "video",
  pdf: "pdf",
  presentations: "docs",
  social: "social",
  data: "data",
  code: "json",
  subtitles: "subtitle",
  mockups: "mockup",
  batch: "image",
  design: "color",
  api: "developer",
  seo: "seo",
  documents: "docs",
  print: "image",
  ebooks: "docs",
  whiteboard: "docs",
  capture: "video",
};

export function WorkbenchShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const mainRef = useRef<HTMLElement>(null);
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>(null);
  const closeMobilePanel = useCallback(() => setMobilePanel(null), []);
  const segments = pathname.split("/");
  // The home page is a full-bleed index: its own wheel replaces the rail.
  const isHome = pathname === "/";

  let activeCategorySlug: string | null = null;
  let activeToolSlug: string | null = null;

  if (segments[1] === "category" && segments[2]) {
    activeCategorySlug = categoryBySlug.has(segments[2]) ? segments[2] : null;
  } else if (segments[1] === "tools" && segments[2]) {
    const tool = toolBySlug.get(segments[2]);
    if (tool) {
      activeCategorySlug = tool.category;
      activeToolSlug = tool.slug;
    }
  } else if (segments[1] === "studio" && segments[2]) {
    activeCategorySlug = STUDIO_CATEGORY[segments[2] as StudioKind] ?? null;
  }

  const activeCategory = activeCategorySlug
    ? (categoryBySlug.get(activeCategorySlug) ?? null)
    : null;
  const activeTools = activeCategorySlug
    ? toolsInCategory(activeCategorySlug)
    : [];
  const activeTheme = activeCategorySlug
    ? categoryTheme(activeCategorySlug)
    : null;
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
    setMobilePanel(null);
  }, [pathname]);

  useEffect(() => {
    if (activeToolSlug) recordRecentTool(activeToolSlug);
  }, [activeToolSlug]);

  useEffect(() => {
    const stopMedia = () => {
      document
        .querySelectorAll<HTMLMediaElement>("video, audio")
        .forEach((media) => media.pause());
    };
    window.addEventListener("pagehide", stopMedia);
    window.addEventListener("beforeunload", stopMedia);
    return () => {
      window.removeEventListener("pagehide", stopMedia);
      window.removeEventListener("beforeunload", stopMedia);
    };
  }, []);

  return (
    <div className="min-h-screen bg-paper">
      <div className="relative mx-auto flex w-full max-w-7xl flex-col border-x border-solid border-ink/25 bg-paper lg:h-screen">
        {/* Top bar */}
        <header className="shrink-0 border-b border-solid border-ink/25">
          <div className="flex w-full items-center gap-4 px-4 py-3 sm:px-6">
            <Link
              href="/"
              className="group flex shrink-0 items-center gap-2.5"
              aria-label="utils.sbs home"
            >
              <Image
                src={mascot}
                alt=""
                width={40}
                height={40}
                priority
                className="h-9 w-9 object-contain transition duration-200 group-hover:-rotate-3"
              />
              <span className="text-[18px] font-bold tracking-[-0.045em]">
                utils<span className="text-brand">.sbs</span>
              </span>
            </Link>
            <div className="ml-auto flex items-center gap-3">
              <Link
                href="/tools"
                className="hidden text-[11px] text-muted transition hover:text-ink sm:inline"
              >
                All {TOOL_COUNT} tools
              </Link>
              <button
                type="button"
                onClick={openSearch}
                aria-label="Search tools"
                title="Search tools (⌘K)"
                className="depth-raised flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-dashed border-ink/25 bg-white text-muted transition hover:border-ink/40 hover:text-ink"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <div
          className={`relative grid min-h-0 flex-1 ${
            activeCategory && activeTheme
              ? "lg:grid-cols-[284px_minmax(0,1fr)]"
              : "lg:grid-cols-[minmax(0,1fr)]"
          }`}
        >
          {activeCategory && activeTheme && (
            <>
              {/* Rail divider — contained between the header and footer. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-[284px] hidden w-px border-l border-solid border-ink/25 lg:block"
              />

              {/* The selected shelf's tools. Categories are chosen on the
                  landing wheel, so this rail is always a tool index. */}
              <aside className="hidden lg:flex lg:min-h-0 lg:flex-col">
                <ToolsSidebar
                  category={activeCategory}
                  theme={activeTheme}
                  tools={activeTools}
                  activeToolSlug={activeToolSlug}
                />
              </aside>
            </>
          )}

          {/* Main column */}
          <main
            id="main"
            ref={mainRef}
            className="hide-scrollbar min-w-0 lg:min-h-0 lg:overflow-y-auto"
          >
            {children}
            <div className="mt-auto">
              <footer className="bg-paper">
                <div className="mx-auto w-full max-w-[1440px] px-4 pb-7 pt-4 sm:px-6 sm:pb-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start justify-between gap-4 sm:block">
                      <div>
                        <p className="text-[13.5px] font-semibold tracking-[-0.03em]">
                          utils<span className="text-brand">.sbs</span>
                        </p>
                        <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                          {TOOL_COUNT} tools · {CATEGORY_COUNT} shelves · zero
                          uploads, no account
                        </p>
                      </div>
                      <span className="mt-0.5 shrink-0 rounded-full border border-dashed border-ink/20 px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted/60 sm:hidden">
                        Local-first
                      </span>
                    </div>

                    <nav
                      aria-label="Footer"
                      className="grid grid-cols-3 gap-x-4 gap-y-2 border-t border-dashed border-ink/15 pt-3.5 text-[11px] text-muted sm:flex sm:flex-wrap sm:items-center sm:gap-4 sm:border-0 sm:pt-0"
                    >
                      <Link href="/tools" className="hover:text-ink">
                        All tools
                      </Link>
                      {formatComparisons.length > 0 && (
                        <Link href="/compare" className="hover:text-ink">
                          Compare
                        </Link>
                      )}
                      {alternativePages.length > 0 && (
                        <Link href="/alternatives" className="hover:text-ink">
                          Alternatives
                        </Link>
                      )}
                      {bestPages.length > 0 && (
                        <Link href="/best" className="hover:text-ink">
                          Best tools
                        </Link>
                      )}
                      <Link href="/recent" className="hover:text-ink">
                        Recent
                      </Link>
                      <Link href="/methodology" className="hover:text-ink">
                        Methodology
                      </Link>
                      <Link href="/faq" className="hover:text-ink">
                        FAQ
                      </Link>
                      <Link href="/contact" className="hover:text-ink">
                        Contact
                      </Link>
                      <Link href="/privacy" className="hover:text-ink">
                        Privacy
                      </Link>
                      <Link href="/sitemap.xml" className="hover:text-ink">
                        Sitemap
                      </Link>
                      <Link href="/llms.txt" className="hover:text-ink">
                        llms.txt
                      </Link>
                    </nav>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-ink/15 pt-2.5 text-[10px] text-muted/60">
                    <p>
                      © {new Date().getFullYear()} utils.sbs — every file stays
                      on your device
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.1em]">
                      Runs in your browser
                    </p>
                  </div>
                </div>
              </footer>
            </div>
          </main>
        </div>

        {/* Footer */}
      </div>

      <MobileWorkbenchNav
        panel={mobilePanel}
        onClose={closeMobilePanel}
        catalog={catalog}
        activeCategorySlug={activeCategorySlug}
        activeCategory={activeCategory}
        activeTheme={activeTheme}
        activeTools={activeTools}
        activeToolSlug={activeToolSlug}
      />
    </div>
  );
}

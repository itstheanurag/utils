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
import type { StudioKind } from "@/lib/site/studio-router";
import { recordRecentTool } from "@/lib/site/recent-tools";
import { ToolsSidebar } from "./tools-sidebar";
import { SiteFooter } from "./site-footer";
import { CategoryIcon } from "./icon";
import { MobileWorkbenchNav, type MobilePanel } from "./workbench-mobile-nav";
import { NavbarSponsors } from "./navbar-sponsors";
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
    <div className="min-h-[100dvh] bg-paper">
      <div className="relative mx-auto flex w-full max-w-7xl flex-col bg-paper lg:h-[100dvh] xl:border-x xl:border-solid xl:border-ink/25">
        {/* Top bar */}
        <header className="sticky top-0 z-40 shrink-0 border-b border-solid border-ink/25 bg-paper/95 pt-[env(safe-area-inset-top)] backdrop-blur-sm lg:static lg:bg-paper lg:backdrop-blur-none">
          <div className="flex w-full items-center gap-3 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
            <Link
              href="/"
              className="group flex shrink-0 items-center gap-2.5 rounded-lg"
              aria-label="utils.sbs home"
            >
              <Image
                src={mascot}
                alt=""
                width={40}
                height={40}
                priority
                className="h-9 w-9 object-contain transition-transform duration-200 group-hover:-rotate-3"
              />
              <span className="text-[18px] font-bold tracking-[-0.045em]">
                utils<span className="text-brand">.sbs</span>
              </span>
            </Link>
            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              {activeCategory && activeTheme && (
                <button
                  type="button"
                  onClick={() => setMobilePanel("tools")}
                  aria-label={`Browse ${activeCategory.name} tools`}
                  className="depth-raised inline-flex h-10 max-w-[168px] items-center gap-1.5 rounded-lg border border-dashed border-ink/25 bg-white px-2.5 text-[12px] font-medium text-ink transition-transform duration-150 active:scale-[0.97] lg:hidden"
                >
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-white"
                    style={{ background: activeTheme.tile }}
                  >
                    <CategoryIcon name={activeCategory.icon} className="h-3 w-3" />
                  </span>
                  <span className="truncate">{activeCategory.name}</span>
                  <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted">
                    {activeTools.length}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobilePanel("categories")}
                aria-label="Browse tool shelves"
                className="depth-raised inline-flex h-10 items-center gap-1.5 rounded-lg border border-dashed border-ink/25 bg-white px-2.5 text-[12px] font-medium text-ink transition-transform duration-150 active:scale-[0.97] lg:hidden"
              >
                <LayoutGrid className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                <span className={activeCategory ? "hidden sm:inline" : undefined}>
                  Shelves
                </span>
              </button>
              <NavbarSponsors />
              <Link
                href="/tools"
                className="hidden text-[12px] font-medium text-muted transition-colors hover:text-ink sm:inline"
              >
                All {TOOL_COUNT} tools
              </Link>
              <button
                type="button"
                onClick={openSearch}
                aria-label="Search tools"
                title="Search tools (⌘K)"
                className="depth-raised flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-ink/25 bg-white text-muted transition-[border-color,color,transform] duration-150 hover:border-ink/40 hover:text-ink active:scale-[0.96] sm:h-8 sm:w-8"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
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
                className="pointer-events-none absolute inset-y-0 left-[284px] z-20 hidden w-px border-l border-solid border-ink/25 lg:block"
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
              <SiteFooter />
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

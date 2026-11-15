"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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
import { STUDIOS_ENABLED } from "@/lib/site/studio-access";
import {
  studioKindForCategory,
  type StudioKind,
} from "@/lib/site/studio-router";
import { recordRecentTool } from "@/lib/site/recent-tools";
import { SidebarCategories } from "./sidebar-categories";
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
  const reduce = useReducedMotion();
  const mainRef = useRef<HTMLElement>(null);
  const [railDismissed, setRailDismissed] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>(null);
  const closeMobilePanel = useCallback(() => setMobilePanel(null), []);
  const segments = pathname.split("/");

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
  const studioKind = activeCategorySlug
    ? studioKindForCategory(activeCategorySlug)
    : null;
  const categoryIndex = activeCategorySlug
    ? categories.findIndex((category) => category.slug === activeCategorySlug)
    : -1;
  const previousCategoryIndex = useRef(-1);
  const categoryDirection =
    previousCategoryIndex.current === -1 ||
    categoryIndex < previousCategoryIndex.current
      ? -1
      : 1;

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
    setRailDismissed(false);
    setMobilePanel(null);
  }, [pathname]);

  useEffect(() => {
    previousCategoryIndex.current = categoryIndex;
  }, [categoryIndex]);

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

  const showToolsRail = Boolean(activeCategory) && !railDismissed;

  const spring = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 42, mass: 0.9 };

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

          {/* Mobile access to the shelves and the active shelf's tools. */}
          <div className="flex items-center gap-2 border-t border-dashed border-ink/20 px-4 py-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobilePanel("categories")}
              className="depth-raised flex shrink-0 items-center gap-2 rounded-lg border border-dashed border-ink/25 bg-white px-3 py-2 text-[11.5px] font-medium text-muted transition hover:border-ink/40 hover:text-ink"
              aria-label="Browse tool shelves"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Shelves
            </button>

            {activeCategory && activeTheme ? (
              <button
                type="button"
                onClick={() => setMobilePanel("tools")}
                className="depth-raised flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-ink/15 bg-white px-2.5 py-1.5 text-left transition hover:border-ink/35"
                aria-label={`Open ${activeCategory.name} tools`}
              >
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white"
                  style={{
                    background: `linear-gradient(145deg, color-mix(in srgb, white 16%, ${activeTheme.tile}) 0%, ${activeTheme.tile} 55%, color-mix(in srgb, black 7%, ${activeTheme.tile}) 100%)`,
                  }}
                >
                  <CategoryIcon
                    name={activeCategory.icon}
                    className="h-3.5 w-3.5"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-medium text-ink">
                    {activeCategory.name}
                  </span>
                  <span className="block font-mono text-[9px] text-muted/70">
                    {activeTools.length} tools
                  </span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted/60" />
              </button>
            ) : (
              <Link
                href="/tools"
                className="depth-raised flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border border-ink/15 bg-white px-3 py-2 text-[11.5px] font-medium text-muted transition hover:border-ink/35 hover:text-ink"
              >
                <span className="truncate">All {TOOL_COUNT} tools</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            )}
          </div>
        </header>

        <div className="relative grid min-h-0 flex-1 lg:grid-cols-[208px_auto_minmax(0,1fr)]">
          {/* Rail divider — contained between the header and footer. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[208px] hidden w-px border-l border-solid border-ink/25 lg:block"
          />

          {/* Divider for the tools rail — contained to the working area. */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{
              x: showToolsRail ? 284 : 0,
              opacity: showToolsRail ? 1 : 0,
            }}
            transition={spring}
            className="pointer-events-none absolute inset-y-0 left-[208px] hidden w-px border-l border-dashed border-ink/25 lg:block"
          />

          {/* Left index rail */}
          <aside className="hidden lg:flex lg:min-h-0 lg:flex-col">
            <SidebarCategories
              items={catalog}
              activeSlug={activeCategorySlug}
              activeHref={
                activeCategorySlug
                  ? segments[1] === "category"
                    ? "/"
                    : `/category/${activeCategorySlug}`
                  : undefined
              }
            />
          </aside>

          {/* Tools rail, revealed by a category. Skip the mount animation so a
              hard reload renders the final width immediately instead of sliding
              the main column in from under the category rail. */}
          <motion.aside
            initial={false}
            animate={{ width: showToolsRail ? 284 : 0 }}
            transition={spring}
            aria-hidden={!showToolsRail}
            className="hidden min-h-0 overflow-hidden lg:flex lg:flex-col"
          >
            <div className="relative min-h-0 w-[284px] flex-1">
              <AnimatePresence initial={false} mode="popLayout">
                {showToolsRail && activeCategory && activeTheme && (
                  <motion.div
                    key={activeCategory.slug}
                    initial={
                      reduce ? false : { opacity: 0, x: categoryDirection * 20 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduce ? undefined : { opacity: 0, x: -14 }}
                    transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                    className="absolute inset-0 flex min-h-0 flex-col"
                  >
                    <ToolsSidebar
                      category={activeCategory}
                      theme={activeTheme}
                      tools={activeTools}
                      activeToolSlug={activeToolSlug}
                      onClose={() => {
                        setRailDismissed(true);
                      }}
                      studioHref={
                        STUDIOS_ENABLED && studioKind
                          ? `/studio/${studioKind}`
                          : null
                      }
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.aside>

          {/* Main column */}
          <main
            id="main"
            ref={mainRef}
            className="hide-scrollbar min-w-0 lg:min-h-0 lg:overflow-y-auto"
          >
            {children}
          </main>
        </div>

        {/* Footer */}
        <footer className="shrink-0 border-t border-solid border-ink/25">
          <div className="flex max-w-[1440px] flex-col items-start justify-between gap-3 px-4 py-4 text-[11px] text-muted sm:flex-row sm:items-center sm:px-6">
            <p>
              © {new Date().getFullYear()} utils.sbs — {TOOL_COUNT} tools,{" "}
              {CATEGORY_COUNT} shelves, zero uploads.
            </p>
            <div className="flex flex-wrap items-center gap-4">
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
            </div>
          </div>
        </footer>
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
        studioHref={
          STUDIOS_ENABLED && studioKind ? `/studio/${studioKind}` : null
        }
      />
    </div>
  );
}

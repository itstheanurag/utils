"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import mascot from "@/public/mascot.png";
import {
  CATEGORY_COUNT,
  TOOL_COUNT,
  categories,
  categoryBySlug,
  toolBySlug,
  toolsInCategory,
} from "@/lib/registry";
import { categoryTheme } from "@/lib/category-theme";
import { STUDIOS_ENABLED } from "@/lib/studio-access";
import { studioKindForCategory, type StudioKind } from "@/lib/studio-router";
import { SidebarCategories } from "./sidebar-categories";
import { ToolsSidebar } from "./tools-sidebar";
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
  }, [pathname]);

  useEffect(() => {
    previousCategoryIndex.current = categoryIndex;
  }, [categoryIndex]);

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
            <div className="ml-auto flex items-center gap-4">
              <Link
                href="/tools"
                className="text-[11px] text-muted transition hover:text-ink"
              >
                All {TOOL_COUNT} tools
              </Link>
            </div>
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

          {/* Tools rail, revealed by a category */}
          <motion.aside
            initial={reduce ? false : { width: 0 }}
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
              <Link href="/methodology" className="hover:text-ink">
                Methodology
              </Link>
              <Link href="/faq" className="hover:text-ink">
                FAQ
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
    </div>
  );
}

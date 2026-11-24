"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { SidebarCategories } from "./sidebar-categories";
import { ToolsSidebar } from "./tools-sidebar";
import { TOOL_COUNT, type Tool, type ToolCategory } from "@/lib/registry";
import type { CategoryTheme } from "@/lib/site/category-theme";
import type { CatalogItem } from "./landing-catalog";

export type MobilePanel = "categories" | "tools" | null;

export function MobileWorkbenchNav({
  panel,
  onClose,
  catalog,
  activeCategorySlug,
  activeCategory,
  activeTheme,
  activeTools,
  activeToolSlug,
}: {
  panel: MobilePanel;
  onClose: () => void;
  catalog: CatalogItem[];
  activeCategorySlug: string | null;
  activeCategory: ToolCategory | null;
  activeTheme: CategoryTheme | null;
  activeTools: Tool[];
  activeToolSlug: string | null;
}) {
  const reduce = useReducedMotion();
  const asideRef = useRef<HTMLElement>(null);
  const open = panel !== null;

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    asideRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="mobile-workbench-nav"
          className="fixed inset-0 z-[90] lg:hidden"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
        >
          <motion.button
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            className="absolute inset-0 bg-ink/40 backdrop-blur-[3px]"
          />

          <motion.aside
            ref={asideRef}
            role="dialog"
            aria-modal="true"
            aria-label={
              panel === "tools"
                ? `${activeCategory?.name ?? "Shelf"} tools`
                : "Browse tool shelves"
            }
            tabIndex={-1}
            initial={reduce ? false : { x: "-100%" }}
            animate={{ x: 0 }}
            exit={reduce ? undefined : { x: "-100%" }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 380, damping: 40, mass: 0.9 }
            }
            className="absolute inset-y-0 left-0 flex w-[min(88vw,340px)] flex-col border-r border-ink/25 bg-paper pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] shadow-[24px_0_70px_-40px_rgba(20,21,15,0.55)] outline-none"
          >
            {panel === "categories" ? (
              <>
                <div className="flex shrink-0 items-center justify-between border-b border-dashed border-ink/20 px-4 py-3.5">
                  <div>
                    <p className="mono-label text-[9.5px] tracking-[0.16em] text-muted">
                      Browse
                    </p>
                    <p className="serif mt-1 text-[24px] leading-none tracking-[-0.02em]">
                      Shelves
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-paper-2 hover:text-ink active:scale-[0.95]"
                    aria-label="Close shelves"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Close on tap so the drawer never lingers over the next page. */}
                <div
                  className="flex min-h-0 flex-1 flex-col overscroll-contain"
                  onClick={onClose}
                >
                  <SidebarCategories
                    items={catalog}
                    activeSlug={activeCategorySlug}
                  />
                </div>

                <div className="shrink-0 border-t border-dashed border-ink/20 p-2.5">
                  <Link
                    href="/tools"
                    onClick={onClose}
                    className="flex items-center justify-between rounded-lg border border-dashed border-ink/25 bg-white px-3 py-2.5 text-[12px] font-medium text-muted transition hover:border-ink/40 hover:text-ink"
                  >
                    All {TOOL_COUNT} tools
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </>
            ) : activeCategory && activeTheme ? (
              <ToolsSidebar
                category={activeCategory}
                theme={activeTheme}
                tools={activeTools}
                activeToolSlug={activeToolSlug}
                onClose={onClose}
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
                <Sparkles className="h-5 w-5 text-muted/50" />
                <p className="text-[12px] text-muted">
                  This shelf isn&apos;t available.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-1 text-[11px] font-medium text-brand hover:text-brand-deep"
                >
                  Close
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

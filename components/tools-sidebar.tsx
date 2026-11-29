"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  Search,
  X,
} from "lucide-react";
import { CategoryIcon } from "./icon";
import { cn } from "@/lib/utils";
import {
  categories,
  toolsInCategory,
  type ToolCategory,
  type Tool,
} from "@/lib/registry";
import { categoryTheme, type CategoryTheme } from "@/lib/site/category-theme";

const tileGradient = (tile: string) =>
  `linear-gradient(145deg, color-mix(in srgb, white 18%, ${tile}) 0%, ${tile} 55%, color-mix(in srgb, black 8%, ${tile}) 100%)`;

const tileShadow = (shadow: string) =>
  `0 8px 16px -9px ${shadow}, inset 0 1px 0 rgba(255,255,255,0.5)`;

const MotionLink = motion.create(Link);

export function ToolsSidebar({
  category,
  theme,
  tools,
  activeToolSlug,
  onClose,
}: {
  category: ToolCategory;
  theme: CategoryTheme;
  tools: Tool[];
  activeToolSlug: string | null;
  onClose?: () => void;
}) {
  const activeItemRef = useRef<HTMLLIElement>(null);
  const shelfMenuRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [shelfMenuOpen, setShelfMenuOpen] = useState(false);
  const [filter, setFilter] = useState("");

  const visibleTools = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return tools;
    return tools.filter(
      (tool) =>
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q),
    );
  }, [filter, tools]);

  useEffect(() => {
    if (!shelfMenuOpen) return;
    const closeOnPointer = (event: PointerEvent) => {
      if (!shelfMenuRef.current?.contains(event.target as Node))
        setShelfMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShelfMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnPointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnPointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [shelfMenuOpen]);

  useEffect(() => {
    activeItemRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeToolSlug]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Category header */}
      <div className="relative shrink-0 border-b border-dashed border-ink/20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{
            background: `linear-gradient(155deg, ${theme.card} 0%, transparent 70%)`,
          }}
        />
        <div className="relative p-3.5">
          <div className="flex items-start gap-2.5">
            <span
              className="icon-bezel flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
              style={{
                background: tileGradient(theme.tile),
                boxShadow: tileShadow(theme.shadow),
              }}
            >
              <CategoryIcon name={category.icon} className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="mono-label text-[9px] tracking-[0.16em] text-muted/60">
                Shelf
              </p>
              <p className="serif mt-1 truncate text-[27px] leading-none tracking-[-0.02em]">
                <Link
                  href={`/category/${category.slug}`}
                  className="hover:text-brand"
                >
                  {category.name}
                </Link>
              </p>
            </div>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="rounded-md p-1.5 text-muted transition hover:bg-paper-2 hover:text-ink"
                aria-label={`Close ${category.name} tools`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <div ref={shelfMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setShelfMenuOpen((value) => !value)}
                  className="flex items-center gap-0.5 rounded-md p-1.5 text-muted transition hover:bg-paper-2 hover:text-ink"
                  aria-label="Switch shelf"
                  aria-haspopup="menu"
                  aria-expanded={shelfMenuOpen}
                  title="Switch shelf"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <ChevronDown
                    className={
                      "h-2.5 w-2.5 transition-transform " +
                      (shelfMenuOpen ? "rotate-180" : "")
                    }
                  />
                </button>

                {shelfMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Switch shelf"
                    className="absolute right-0 top-[calc(100%+8px)] z-[80] w-[252px] overflow-hidden rounded-xl border border-ink/10 bg-white p-1.5 shadow-[0_24px_60px_-24px_rgba(28,24,19,0.45)]"
                  >
                    <p className="px-2 pb-1.5 pt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
                      Switch shelf
                    </p>
                    <div className="max-h-[420px] overscroll-contain overflow-y-auto">
                      {categories.map((item) => {
                        const itemTheme = categoryTheme(item.slug);
                        const active = item.slug === category.slug;
                        return (
                          <Link
                            key={item.slug}
                            href={`/category/${item.slug}`}
                            prefetch={false}
                            role="menuitem"
                            onClick={() => setShelfMenuOpen(false)}
                            className={
                              "flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] transition " +
                              (active
                                ? "bg-paper-2 font-medium text-ink"
                                : "text-muted hover:bg-paper hover:text-ink")
                            }
                          >
                            <span
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white"
                              style={{
                                background: tileGradient(itemTheme.tile),
                                boxShadow: tileShadow(itemTheme.shadow),
                              }}
                            >
                              <CategoryIcon
                                name={item.icon}
                                className="h-3 w-3"
                              />
                            </span>
                            <span className="min-w-0 flex-1 truncate">
                              {item.name}
                            </span>
                            <span className="font-mono text-[9px] text-muted/50">
                              {toolsInCategory(item.slug).length}
                            </span>
                            {active && (
                              <Check className="h-3 w-3 shrink-0 text-brand" />
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-muted/70">
            <span className="font-mono">{tools.length} tools</span>
            <span className="h-1 w-1 rounded-full bg-muted/30" />
            <span>Runs on-device</span>
          </div>
        </div>
      </div>

      {/* Tool list */}
      <nav
        aria-label={`${category.name} tools`}
        className="hide-scrollbar min-h-0 flex-1 overscroll-contain overflow-y-auto px-2.5 pb-2.5 pt-1.5"
      >
        {tools.length > 8 && (
          <div className="mb-2 px-1 pt-1">
            <div className="flex items-center gap-2 rounded-lg border border-line bg-white px-2.5 py-1.5">
              <Search
                className="h-3.5 w-3.5 shrink-0 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                placeholder={`Filter ${category.name.toLowerCase()}…`}
                aria-label={`Filter ${category.name} tools`}
                className="w-full bg-transparent text-[13px] placeholder:text-muted/60 sm:text-[11.5px]"
              />
              {filter && (
                <button
                  type="button"
                  onClick={() => setFilter("")}
                  aria-label="Clear filter"
                  className="rounded p-0.5 text-muted hover:text-ink"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between px-1.5 pb-1 pt-1">
          <span className="mono-label text-[9px] text-muted">Tools</span>
          <span className="font-mono text-[9.5px] tabular-nums text-muted">
            {visibleTools.length}
          </span>
        </div>

        <ul className="mt-1 space-y-0.5">
          {visibleTools.map((tool, index) => {
            const active = tool.slug === activeToolSlug;

            return (
              <li key={tool.slug} ref={active ? activeItemRef : undefined}>
                <MotionLink
                  href={`/tools/${tool.slug}`}
                  prefetch={false}
                  onClick={() => onClose?.()}
                  aria-current={active ? "page" : undefined}
                  initial={false}
                  whileHover={reduce ? undefined : { x: 2 }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : {
                          type: "spring",
                          stiffness: 300,
                          damping: 30,
                          mass: 0.7,
                        }
                  }
                  className={cn(
                    "group relative flex w-full items-center gap-2.5 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-paper-2/60 sm:py-2",
                    active ? "text-ink" : "text-muted hover:text-ink",
                  )}
                >
                  {active && (
                    <>
                      <motion.span
                        layoutId="tool-active"
                        aria-hidden="true"
                        className="depth-selected absolute inset-0 rounded-lg border border-ink/10"
                        style={{ backgroundColor: theme.card }}
                        transition={
                          reduce
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 36 }
                        }
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2 left-0 top-2 w-[2px] rounded-full"
                        style={{ backgroundColor: theme.tile }}
                      />
                    </>
                  )}

                  <span
                    className={cn(
                      "relative flex h-5 w-5 shrink-0 items-center justify-center rounded-md border font-mono text-[9px] tabular-nums transition-colors",
                      active
                        ? "icon-bezel border-transparent text-white"
                        : "border-ink/10 bg-white/50 text-muted/65 group-hover:border-ink/20 group-hover:text-muted",
                    )}
                    style={
                      active
                        ? {
                            background: tileGradient(theme.tile),
                            boxShadow: tileShadow(theme.shadow),
                          }
                        : undefined
                    }
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="relative min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-[12.5px] font-medium">
                        {tool.name}
                      </span>
                      {tool.badge && (
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-1.5 py-px font-mono text-[8px] uppercase tracking-[0.1em]",
                            active
                              ? "bg-ink text-paper"
                              : "bg-paper-2 text-muted",
                          )}
                        >
                          {tool.badge}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 line-clamp-1 text-[10px] leading-snug text-muted/75">
                      {tool.description}
                    </span>
                  </span>

                  <ChevronRight
                    className={cn(
                      "relative h-3 w-3 shrink-0 transition",
                      active
                        ? "text-ink"
                        : "text-muted/25 group-hover:text-muted/70",
                    )}
                  />
                </MotionLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="flex shrink-0 items-center gap-1.5 border-t border-dashed border-ink/20 px-3 py-2.5 text-[9.5px] text-muted/70">
        <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
        Runs on-device · nothing uploaded
      </div>
    </div>
  );
}

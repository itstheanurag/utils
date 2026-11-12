"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronRight, Search, Sparkles, X } from "lucide-react";
import { CategoryIcon } from "./icon";
import { cn } from "@/lib/utils";
import type { ToolCategory, Tool } from "@/lib/registry";
import type { CategoryTheme } from "@/lib/site/category-theme";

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
  studioHref,
}: {
  category: ToolCategory;
  theme: CategoryTheme;
  tools: Tool[];
  activeToolSlug: string | null;
  onClose: () => void;
  studioHref: string | null;
}) {
  const [studioNotice, setStudioNotice] = useState(false);
  const [query, setQuery] = useState("");
  const activeItemRef = useRef<HTMLLIElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    activeItemRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeToolSlug]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tools;
    return tools.filter((tool) =>
      `${tool.name} ${tool.description} ${tool.keywords.join(" ")}`
        .toLowerCase()
        .includes(q),
    );
  }, [query, tools]);

  const studioContent = (
    <>
      <Sparkles
        className={cn(
          "h-3.5 w-3.5 shrink-0",
          studioHref ? "text-lime" : "text-brand",
        )}
      />
      <span className="flex-1">Open studio</span>
      {studioHref ? (
        <ArrowUpRight className="h-3.5 w-3.5 text-paper/60 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-paper" />
      ) : (
        <span className="rounded-full border border-ink/10 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em]">
          Soon
        </span>
      )}
    </>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Category header */}
      <div className="relative shrink-0 overflow-hidden border-b border-dashed border-ink/20">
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
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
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
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 text-muted transition hover:bg-paper-2 hover:text-ink"
              aria-label={`Close ${category.name} tools`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-muted/70">
            <span className="font-mono">{tools.length} tools</span>
            <span className="h-1 w-1 rounded-full bg-muted/30" />
            <span>Runs on-device</span>
          </div>

          {studioHref ? (
            <Link
              href={studioHref}
              className="depth-ink group mt-3 flex w-full items-center gap-2 rounded-lg bg-ink px-3 py-2.5 text-left text-[12px] font-medium text-paper hover:bg-ink-soft"
            >
              {studioContent}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setStudioNotice((value) => !value)}
              aria-expanded={studioNotice}
              className="depth-raised mt-3 flex w-full items-center gap-2 rounded-lg border border-dashed border-ink/25 bg-white/70 px-3 py-2.5 text-left text-[12px] font-medium text-muted transition hover:border-ink/40 hover:text-ink"
            >
              {studioContent}
            </button>
          )}
          {!studioHref && studioNotice && (
            <p
              className="mt-2 text-[10.5px] leading-relaxed text-muted"
              role="status"
            >
              The {category.name.toLowerCase()} studio is being built. Tools
              still run right here, on-device.
            </p>
          )}
        </div>
      </div>

      {/* Filter */}
      <div className="shrink-0 px-2.5 pt-2.5">
        <label className="depth-inset flex h-8 items-center gap-2 rounded-lg border border-dashed border-ink/20 bg-white px-2.5 transition focus-within:border-ink/40">
          <Search className="h-3 w-3 shrink-0 text-muted/60" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter tools…"
            className="w-full bg-transparent text-[11px] text-ink outline-none placeholder:text-muted/50"
            aria-label={`Filter ${category.name} tools`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded p-0.5 text-muted/60 transition hover:text-ink"
              aria-label="Clear filter"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </label>
      </div>

      {/* Tool list */}
      <nav
        aria-label={`${category.name} tools`}
        className="hide-scrollbar min-h-0 flex-1 overflow-y-auto px-2.5 pb-2.5 pt-1.5"
      >
        <div className="flex items-center justify-between px-1.5 pb-1 pt-1">
          <span className="mono-label text-[9px] text-muted/60">Tools</span>
          <span className="font-mono text-[9px] text-muted/50">
            {filtered.length}
            {query ? ` / ${tools.length}` : ""}
          </span>
        </div>

        <ul className="mt-1 space-y-0.5">
          {filtered.map((tool, index) => {
            const active = tool.slug === activeToolSlug;
            const href = active
              ? `/category/${category.slug}`
              : `/tools/${tool.slug}`;

            return (
              <li key={tool.slug} ref={active ? activeItemRef : undefined}>
                <MotionLink
                  href={href}
                  aria-current={active ? "true" : undefined}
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
                    "group relative flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-paper-2/60",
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
                      "relative flex h-5 w-5 shrink-0 items-center justify-center rounded-md border font-mono text-[9px] transition-colors",
                      active
                        ? "border-transparent text-white"
                        : "border-ink/10 bg-white/50 text-muted/55 group-hover:border-ink/20 group-hover:text-muted",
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

        {filtered.length === 0 && (
          <div className="mt-8 px-4 text-center">
            <p className="text-[11px] text-muted">No tools match “{query}”.</p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-2 text-[10px] font-medium text-brand hover:text-brand-deep"
            >
              Clear filter
            </button>
          </div>
        )}
      </nav>

      {/* Footer */}
      <div className="flex shrink-0 items-center gap-1.5 border-t border-dashed border-ink/20 px-3 py-2.5 text-[9.5px] text-muted/70">
        <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
        Runs on-device · nothing uploaded
      </div>
    </div>
  );
}

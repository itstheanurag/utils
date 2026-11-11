"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { CategoryIcon } from "./icon";
import type { CatalogItem } from "./landing-catalog";
import { categoryBySlug, toolBySlug } from "@/lib/registry";
import { categoryTheme } from "@/lib/category-theme";
import { useRecentTools, formatRecentTime } from "@/lib/recent-tools";
import { cn } from "@/lib/utils";

const tileGradient = (tile: string) =>
  `linear-gradient(145deg, color-mix(in srgb, white 16%, ${tile}) 0%, ${tile} 55%, color-mix(in srgb, black 7%, ${tile}) 100%)`;

const tileShadow = (shadow: string) =>
  `0 7px 14px -8px ${shadow}, inset 0 1px 0 rgba(255,255,255,0.5)`;

const MotionLink = motion.create(Link);

function RecentToolsSidebar() {
  const recent = useRecentTools(4);
  if (!recent.length) return null;

  return (
    <div className="mb-2 border-b border-dashed border-ink/20 pb-2">
      <div className="flex items-center justify-between px-1.5 pb-1">
        <span className="mono-label text-[9px] text-muted/60">Recent</span>
        <Link
          href="/recent"
          className="font-mono text-[9px] text-muted/50 transition hover:text-ink"
        >
          view all
        </Link>
      </div>
      <ul className="space-y-0.5">
        {recent.map((entry) => {
          const tool = toolBySlug.get(entry.slug);
          if (!tool) return null;
          const category = categoryBySlug.get(tool.category);
          const theme = categoryTheme(tool.category);
          return (
            <li key={entry.slug}>
              <Link
                href={`/tools/${tool.slug}`}
                className="group flex items-center gap-2 rounded-lg px-1.5 py-1 text-[11.5px] text-muted transition hover:bg-paper-2 hover:text-ink"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: theme.tile }}
                />
                <span className="min-w-0 flex-1 truncate">{tool.name}</span>
                <span className="shrink-0 font-mono text-[8px] text-muted/50">
                  {formatRecentTime(entry.usedAt).replace(" ago", "")}
                </span>
                <span className="sr-only">{category?.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function SidebarCategories({
  items,
  activeSlug,
  activeHref,
}: {
  items: CatalogItem[];
  activeSlug: string | null;
  activeHref?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <nav
      aria-label="Tool categories"
      className="hide-scrollbar min-h-0 flex-1 overflow-y-auto px-3 pb-3 pt-4"
    >
      <RecentToolsSidebar />
      <ul>
        {items.map((item) => {
          const active = item.slug === activeSlug;

          return (
            <li key={item.slug}>
              <MotionLink
                href={
                  active
                    ? (activeHref ?? `/category/${item.slug}`)
                    : `/category/${item.slug}`
                }
                aria-current={active ? "true" : undefined}
                initial="rest"
                animate="rest"
                whileHover={reduce ? undefined : "hover"}
                whileTap={reduce ? undefined : { scale: 0.985 }}
                variants={{ rest: { x: 0 }, hover: { x: 3 } }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : {
                        type: "spring",
                        stiffness: 280,
                        damping: 30,
                        mass: 0.7,
                      }
                }
                className={cn(
                  "group relative flex w-full items-center gap-2.5 rounded-lg px-2 py-1 text-left text-[13px] transition-colors",
                  active
                    ? "text-ink"
                    : "depth-raised-hover text-muted hover:bg-paper-2 hover:text-ink",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="category-active"
                    aria-hidden="true"
                    className="depth-selected absolute inset-0 rounded-lg bg-white ring-1 ring-ink/15"
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 38 }
                    }
                  />
                )}
                <motion.span
                  className="relative flex h-6 w-6 items-center justify-center rounded-[9px] text-white"
                  style={{
                    background: tileGradient(item.theme.tile),
                    boxShadow: tileShadow(item.theme.shadow),
                  }}
                  variants={{
                    rest: { scale: 1, rotate: 0 },
                    hover: { scale: 1.08, rotate: -4 },
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                >
                  <CategoryIcon name={item.icon} className="h-3.5 w-3.5" />
                </motion.span>
                <span className="relative flex-1">{item.name}</span>
                <span
                  className={cn(
                    "relative font-mono text-[10px]",
                    active ? "text-brand" : "text-muted/50",
                  )}
                >
                  {item.count}
                </span>
              </MotionLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

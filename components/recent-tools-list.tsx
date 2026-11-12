"use client";

import Link from "next/link";
import { ArrowUpRight, Clock3, Trash2 } from "lucide-react";
import { CategoryIcon } from "./icon";
import { categoryBySlug, toolBySlug } from "@/lib/registry";
import { categoryTheme } from "@/lib/site/category-theme";
import {
  clearRecentTools,
  formatRecentTime,
  useRecentTools,
} from "@/lib/site/recent-tools";
import { cn } from "@/lib/utils";

const tileGradient = (tile: string) =>
  `linear-gradient(145deg, color-mix(in srgb, white 20%, ${tile}) 0%, ${tile} 55%, color-mix(in srgb, black 8%, ${tile}) 100%)`;

export function RecentToolsList() {
  const recent = useRecentTools();
  const rows = recent.flatMap((entry) => {
    const tool = toolBySlug.get(entry.slug);
    if (!tool) return [];
    const category = categoryBySlug.get(tool.category);
    return [{ entry, tool, category }];
  });

  if (!recent.length) {
    return (
      <div className="mt-10 flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-ink/20 bg-paper/50 p-6 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/10 bg-card">
          <Clock3 className="h-5 w-5 text-muted" />
        </span>
        <p className="mt-3 text-sm font-medium">No recent tools yet</p>
        <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-muted">
          Open any tool and it will appear here. Recent activity stays in this
          browser.
        </p>
        <Link
          href="/tools"
          className="mt-4 rounded-lg bg-ink px-4 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
        >
          Browse all tools
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] text-muted">
          {rows.length} recently used tool{rows.length === 1 ? "" : "s"} ·
          stored only in this browser
        </p>
        <button
          type="button"
          onClick={() => clearRecentTools()}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-[10px] font-medium text-muted transition hover:border-coral/40 hover:text-ink"
        >
          <Trash2 className="h-3 w-3" /> Clear history
        </button>
      </div>

      <ul className="mt-4 grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map(({ entry, tool, category }, index) => {
          const theme = categoryTheme(tool.category);
          const featured = index === 0;

          return (
            <li
              key={tool.slug}
              className={cn("min-w-0", featured && "sm:col-span-2")}
            >
              <Link
                href={`/tools/${tool.slug}`}
                className={cn(
                  "depth-card group flex h-full flex-col rounded-2xl border border-ink/10 bg-card p-4 transition hover:border-ink/25",
                  featured && "sm:p-5",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{
                      background: tileGradient(theme.tile),
                      boxShadow: `0 8px 16px -12px ${theme.shadow}`,
                    }}
                  >
                    <CategoryIcon
                      name={category?.icon ?? "Sparkles"}
                      className="h-4 w-4"
                    />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2 py-1 font-mono text-[9px] text-muted">
                    <Clock3 className="h-2.5 w-2.5" />
                    {formatRecentTime(entry.usedAt)}
                  </span>
                </div>

                <div className={featured ? "mt-6" : "mt-4"}>
                  <p className="mono-label text-[9px] text-muted/60">
                    {featured ? "Continue where you left off" : category?.name}
                  </p>
                  <h2
                    className={cn(
                      "mt-1 tracking-[-0.02em]",
                      featured
                        ? "serif text-3xl leading-none"
                        : "text-[13.5px] font-medium",
                    )}
                  >
                    {tool.name}
                  </h2>
                  <p
                    className={cn(
                      "mt-1.5 text-[11.5px] leading-relaxed text-muted",
                      featured ? "line-clamp-3 max-w-xl" : "line-clamp-2",
                    )}
                  >
                    {tool.description}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                  <span className="text-[11px] font-medium text-ink">
                    {featured ? "Continue" : "Open tool"}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

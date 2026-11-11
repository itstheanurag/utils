"use client";

import Link from "next/link";
import { ArrowUpRight, Clock3, Trash2 } from "lucide-react";
import { CategoryIcon } from "./icon";
import { categoryBySlug, toolBySlug } from "@/lib/registry";
import { categoryTheme } from "@/lib/category-theme";
import {
  clearRecentTools,
  formatRecentTime,
  useRecentTools,
} from "@/lib/recent-tools";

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
    <div className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] text-muted">
          {rows.length} recently used tool{rows.length === 1 ? "" : "s"} · stored
          only in this browser
        </p>
        <button
          type="button"
          onClick={() => clearRecentTools()}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-[10px] font-medium text-muted transition hover:border-coral/40 hover:text-ink"
        >
          <Trash2 className="h-3 w-3" /> Clear history
        </button>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-ink/10 bg-card">
        <div className="hidden grid-cols-[minmax(0,1fr)_170px_130px_28px] gap-3 border-b border-line bg-paper/60 px-4 py-2.5 sm:grid">
          <span className="mono-label text-muted">Tool</span>
          <span className="mono-label text-muted">Shelf</span>
          <span className="mono-label text-muted">Last used</span>
          <span />
        </div>

        {rows.map(({ entry, tool, category }) => {
          const theme = categoryTheme(tool.category);
          return (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="group grid gap-3 border-t border-line px-4 py-3 transition first:border-t-0 hover:bg-paper-2/50 sm:grid-cols-[minmax(0,1fr)_170px_130px_28px] sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                  style={{ backgroundColor: theme.tile }}
                >
                  <CategoryIcon
                    name={category?.icon ?? "Sparkles"}
                    className="h-4 w-4"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[12px] font-medium">
                    {tool.name}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-muted">
                    {tool.description}
                  </span>
                </span>
              </div>

              <span className="w-fit rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] text-muted">
                {category?.name ?? tool.category}
              </span>

              <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
                <Clock3 className="h-3 w-3" />
                {formatRecentTime(entry.usedAt)}
              </span>

              <ArrowUpRight className="hidden h-3.5 w-3.5 text-muted/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink sm:block" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

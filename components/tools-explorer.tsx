"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { ToolCard } from "./tool-card";
import { categories, searchTools, type Tool } from "@/lib/registry";
import { cn } from "@/lib/utils";

const PAGE = 48;

export function ToolsExplorer({
  tools,
  initialQuery = "",
  initialCategory = "",
}: {
  tools: Tool[];
  initialQuery?: string;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [visible, setVisible] = useState(PAGE);

  const filtered = useMemo(() => {
    const base = query.trim() ? searchTools(query, tools.length) : tools;
    return category ? base.filter((tool) => tool.category === category) : base;
  }, [query, category, tools]);

  const shown = filtered.slice(0, visible);
  const activeCategory = categories.find((item) => item.slug === category);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-6 border-b border-ink/10 pb-8 lg:flex-row lg:items-end">
        <div>
          <p className="mono-label text-muted">Index / {tools.length} tools</p>
          <h1 className="serif mt-3 text-5xl leading-[0.9] tracking-[-0.04em] sm:text-6xl">
            The whole shelf.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
            Search by task, browse by category, or just wander. Every entry is a
            working tool.
          </p>
        </div>
        <div className="flex w-full max-w-md items-center gap-2 rounded-xl border border-ink/15 bg-card px-3">
          <Search className="h-4 w-4 shrink-0 text-muted" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisible(PAGE);
            }}
            placeholder="Search tools…"
            className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-muted/65"
            aria-label="Search tools"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="rounded p-1 text-muted hover:text-ink"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="sticky top-16 z-30 -mx-4 mt-5 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar">
          <span className="mono-label mr-1 hidden shrink-0 text-muted sm:block">
            Filter
          </span>
          <button
            onClick={() => {
              setCategory("");
              setVisible(PAGE);
            }}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs transition",
              !category
                ? "border-ink bg-ink text-paper"
                : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink",
            )}
          >
            All <span className="opacity-60">{tools.length}</span>
          </button>
          {categories.map((item) => {
            const count = tools.filter(
              (tool) => tool.category === item.slug,
            ).length;
            return (
              <button
                key={item.slug}
                onClick={() => {
                  setCategory(category === item.slug ? "" : item.slug);
                  setVisible(PAGE);
                }}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-xs transition",
                  category === item.slug
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink",
                )}
              >
                {item.name} <span className="opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-7 flex items-center justify-between gap-4">
        <p className="text-xs text-muted">
          {activeCategory ? (
            <span>
              Showing{" "}
              <strong className="font-medium text-ink">
                {activeCategory.name}
              </strong>{" "}
              ·{" "}
            </span>
          ) : null}
          {filtered.length} {filtered.length === 1 ? "tool" : "tools"}
          {query ? ` for “${query}”` : ""}
        </p>
        <span className="hidden items-center gap-1.5 text-[11px] text-muted sm:flex">
          <SlidersHorizontal className="h-3 w-3" /> Every tool runs locally
        </span>
      </div>

      {shown.length ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="mt-16 rounded-2xl border border-dashed border-ink/20 bg-card px-6 py-16 text-center">
          <p className="serif text-3xl">Nothing matches that.</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            Try a simpler word, clear the category filter, or search for the
            file type instead of the task.
          </p>
          <button
            onClick={() => {
              setQuery("");
              setCategory("");
            }}
            className="mt-6 rounded-full bg-ink px-4 py-2 text-xs font-medium text-paper"
          >
            Reset filters
          </button>
        </div>
      )}

      {visible < filtered.length && (
        <div className="mt-10 flex justify-center">
          <button
            onClick={() => setVisible((value) => value + PAGE)}
            className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-card px-5 py-3 text-sm font-medium transition hover:border-ink/40"
          >
            Load {Math.min(PAGE, filtered.length - visible)} more{" "}
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

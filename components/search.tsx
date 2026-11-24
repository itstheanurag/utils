"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CategoryIcon } from "./icon";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import {
  CATEGORY_COUNT,
  TOOL_COUNT,
  searchTools,
  categoryBySlug,
  type Tool,
} from "@/lib/registry";
import { cn } from "@/lib/utils";

const QUICK = [
  "image resize",
  "pdf merge",
  "json format",
  "color contrast",
  "compress image",
  "srt to vtt",
];

export function SearchCommand() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchTools(query, query ? 18 : 10), [query]);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("open-search", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("open-search", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => setActive(0), [query]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, results.length - 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    }
    if (event.key === "Enter" && results[active]) {
      setOpen(false);
      router.push(`/tools/${results[active].slug}`);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center px-3 pt-[max(env(safe-area-inset-top),1rem)] sm:px-4 sm:pt-[14vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Search all tools"
    >
      <button
        type="button"
        className="absolute inset-0 bg-ink/35 backdrop-blur-[3px]"
        onClick={() => setOpen(false)}
        aria-label="Close search"
      />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-ink/15 bg-card shadow-[0_40px_100px_-20px_rgba(20,21,15,0.45)]">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            name="tool-search"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Search ${TOOL_COUNT} tools…`}
            className="w-full bg-transparent text-base outline-none placeholder:text-muted/70 focus-visible:outline-none sm:text-[15px]"
            aria-label="Search tools"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-paper-2 hover:text-ink active:scale-[0.96]"
            aria-label="Close search"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {!query && (
          <div className="flex flex-wrap items-center gap-2 border-b border-line bg-paper/60 px-4 py-3">
            <span className="mono-label py-1 text-muted">Try</span>
            {QUICK.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setQuery(item)}
                className="rounded-full border border-line bg-card px-3 py-1.5 text-xs text-muted transition-[border-color,color,transform] duration-150 hover:border-ink/30 hover:text-ink active:scale-[0.97]"
              >
                {item}
              </button>
            ))}
          </div>
        )}
        <div className="max-h-[min(52dvh,420px)] overscroll-contain overflow-y-auto p-2">
          {results.length ? (
            results.map((tool, index) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                onClick={() => setOpen(false)}
                onMouseEnter={() => setActive(index)}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 active:bg-paper-2",
                  active === index ? "bg-paper-2" : "hover:bg-paper-2/60",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150",
                    active === index
                      ? "border-ink/15 bg-white"
                      : "border-line bg-paper",
                  )}
                >
                  <CategoryIcon
                    name={categoryBySlug.get(tool.category)?.icon ?? "Sparkles"}
                    className="h-4 w-4"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">
                    {tool.name}
                  </span>
                  <span
                    className={cn(
                      "block truncate text-xs transition-colors duration-150",
                      active === index ? "text-ink/70" : "text-muted",
                    )}
                  >
                    {categoryBySlug.get(tool.category)?.name} ·{" "}
                    {tool.description}
                  </span>
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors duration-150",
                    active === index ? "text-brand" : "text-muted",
                  )}
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-y-2 left-0 w-[2px] rounded-full bg-brand transition-opacity duration-150",
                    active === index ? "opacity-100" : "opacity-0",
                  )}
                />
              </Link>
            ))
          ) : (
            <div className="px-4 py-10 text-center text-sm text-muted">
              No tools match “{query}”. Try a broader word, or{" "}
              <Link
                href="/tools"
                className="underline decoration-lime decoration-2 underline-offset-4"
                onClick={() => setOpen(false)}
              >
                browse all tools
              </Link>
              .
            </div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-line bg-paper/60 px-4 py-2.5 text-[11px] text-muted">
          <span className="hidden sm:inline">↑↓ to navigate · ↵ to open</span>
          <span>{CATEGORY_COUNT} categories · runs in your browser</span>
        </div>
      </div>
    </div>
  );
}

export function openSearch() {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event("open-search"));
}

export function SearchButton({
  variant = "header",
  square = false,
}: {
  variant?: "header" | "hero";
  /** Dashed, softly rounded variant used in the workbench. */
  square?: boolean;
}) {
  if (variant === "hero") {
    return (
      <button
        onClick={openSearch}
        className={`depth-raised group flex w-full items-center gap-1.5 border bg-white p-1.5 text-left transition hover:border-brand/40 ${
          square
            ? "rounded-xl border-dashed border-ink/25"
            : "rounded-full border-line shadow-[0_18px_45px_-30px_rgba(28,24,19,0.5)]"
        }`}
      >
        <Search className="ml-3.5 h-5 w-5 shrink-0 text-muted" />
        <span className="h-11 min-w-0 flex-1 truncate px-1 py-3 text-sm text-muted/65">
          Search for tools… (e.g. image compressor)
        </span>
        <span
          className={`depth-brand flex h-11 shrink-0 items-center gap-2 bg-brand px-5 text-sm font-semibold text-white transition group-hover:bg-brand-deep ${
            square ? "rounded-lg" : "rounded-full"
          }`}
        >
          Search
          <ArrowRight className="h-4 w-4" />
        </span>
      </button>
    );
  }
  return (
    <button
      onClick={openSearch}
      className={`depth-raised flex items-center gap-2 border bg-card px-3 py-1.5 text-xs text-muted transition hover:border-ink/35 hover:text-ink ${
        square
          ? "rounded-lg border-dashed border-ink/25"
          : "rounded-full border-ink/15"
      }`}
      aria-label="Search tools"
    >
      <Search className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">Search tools</span>
      <kbd
        className={`hidden border border-line bg-paper px-1 font-mono text-[10px] md:inline ${
          square ? "rounded-sm border-dashed" : "rounded"
        }`}
      >
        ⌘K
      </kbd>
    </button>
  );
}

export function ToolSearchInline({ tools }: { tools: Tool[] }) {
  const [query, setQuery] = useState("");
  const results = useMemo(
    () =>
      searchTools(query, 8).filter((tool) =>
        tools.some((item) => item.slug === tool.slug),
      ),
    [query, tools],
  );
  return (
    <div className="relative w-full max-w-xl">
      <div className="flex items-center gap-3 rounded-xl border border-ink/15 bg-card px-4 py-3.5 shadow-sm focus-within:border-ink/40">
        <Search className="h-5 w-5 text-muted" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={`Search ${TOOL_COUNT} tools…`}
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted/70"
        />
        <kbd className="hidden rounded-md border border-line bg-paper px-1.5 py-0.5 font-mono text-[10px] text-muted sm:block">
          ⌘ K
        </kbd>
      </div>
      {query && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-line bg-card p-1.5 shadow-xl">
          {results.length ? (
            results.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-paper-2"
              >
                <span className="text-muted">
                  {categoryBySlug.get(tool.category)?.name}
                </span>
                <span className="font-medium">{tool.name}</span>
              </Link>
            ))
          ) : (
            <p className="px-3 py-4 text-sm text-muted">
              No match. Try another word.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

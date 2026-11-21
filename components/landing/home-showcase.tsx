"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { cn, hexToRgba } from "@/lib/utils";

export type ShowcaseTheme = {
  card: string;
  tile: string;
  shadow: string;
};

export type ShowcaseTool = {
  slug: string;
  name: string;
  description: string;
  categoryName: string;
  icon: string;
  theme: ShowcaseTheme;
};

export type ShowcaseShelf = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  count: number;
  theme: ShowcaseTheme;
};

type Mode = "tools" | "shelves";

const ROTATE_MS = 6500;

export function HomeShowcase({
  tools,
  shelves,
  totalTools,
}: {
  tools: ShowcaseTool[];
  shelves: ShowcaseShelf[];
  totalTools: number;
}) {
  const [mode, setMode] = useState<Mode>("tools");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setMode((current) => (current === "tools" ? "shelves" : "tools"));
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [paused, mode]);

  function changeMode(next: Mode) {
    setMode(next);
  }

  return (
    <section
      id="popular"
      aria-labelledby="popular-heading"
      className="scroll-mt-4"
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex flex-col justify-between gap-4 px-5 py-6 sm:flex-row sm:items-end sm:px-8 lg:px-10">
        <div>
          <p className="mono-label text-brand">Popular right now</p>
          <h2
            id="popular-heading"
            className="serif mt-2 text-3xl leading-none tracking-[-0.03em] sm:text-4xl"
          >
            The top shelf
          </h2>
          <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-muted">
            Tools and shelves from across the catalogue. It rotates on its own,
            or pick a view.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Top shelf view"
            className="depth-inset inline-flex items-center rounded-lg border border-dashed border-ink/25 bg-white p-0.5"
          >
            {(
              [
                ["tools", "Tools"],
                ["shelves", "Shelves"],
              ] as const
            ).map(([value, label]) => {
              const active = mode === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="home-showcase-panel"
                  onClick={() => changeMode(value)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-[11px] font-medium transition-colors",
                    active ? "bg-ink text-paper" : "text-muted hover:text-ink",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? "Resume rotation" : "Pause rotation"}
            title={paused ? "Resume rotation" : "Pause rotation"}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-dashed border-ink/25 bg-white text-muted transition hover:border-ink/40 hover:text-ink"
          >
            {paused ? (
              <Play className="h-3.5 w-3.5" />
            ) : (
              <Pause className="h-3.5 w-3.5" />
            )}
          </button>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink transition hover:text-brand"
          >
            See all {totalTools} tools
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div
        key={mode}
        id="home-showcase-panel"
        role="tabpanel"
        className="collapsed-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      >
        {mode === "tools"
          ? tools.map((tool) => (
              <ShowcaseToolCard key={tool.slug} tool={tool} />
            ))
          : shelves.map((shelf) => (
              <ShowcaseShelfCard key={shelf.slug} shelf={shelf} />
            ))}
      </div>
    </section>
  );
}

function cardShell(theme: ShowcaseTheme) {
  return {
    icon: {
      background: `linear-gradient(145deg, color-mix(in srgb, white 20%, ${theme.tile}) 0%, ${theme.tile} 55%, color-mix(in srgb, black 8%, ${theme.tile}) 100%)`,
      boxShadow: `0 12px 24px -14px ${theme.shadow}, inset 0 1px 0 rgba(255,255,255,0.4)`,
    } as React.CSSProperties,
    chip: {
      borderColor: hexToRgba(theme.tile, 0.25),
      backgroundColor: hexToRgba(theme.tile, 0.08),
      color: theme.tile,
    } as React.CSSProperties,
  };
}

function ShowcaseToolCard({ tool }: { tool: ShowcaseTool }) {
  const styles = cardShell(tool.theme);
  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group relative flex h-full min-h-[210px] flex-col justify-between overflow-hidden bg-white p-4 transition-colors duration-200 hover:bg-paper-2/40"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white transition duration-200 group-hover:-rotate-3 group-hover:scale-105"
          style={styles.icon}
        >
          <CategoryIcon name={tool.icon} className="h-5 w-5" />
        </span>
        <span
          className="rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em]"
          style={styles.chip}
        >
          {tool.categoryName}
        </span>
      </div>

      <div className="mt-5">
        <h3 className="text-[14px] font-semibold tracking-[-0.015em]">
          {tool.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted">
          {tool.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-dashed border-ink/15 pt-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
          Open tool
        </span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-ink/25 bg-paper text-ink transition group-hover:border-ink/50">
          <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

function ShowcaseShelfCard({ shelf }: { shelf: ShowcaseShelf }) {
  const styles = cardShell(shelf.theme);
  return (
    <Link
      href={`/category/${shelf.slug}`}
      className="group relative flex h-full min-h-[210px] flex-col justify-between overflow-hidden bg-white p-4 transition-colors duration-200 hover:bg-paper-2/40"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white transition duration-200 group-hover:-rotate-3 group-hover:scale-105"
          style={styles.icon}
        >
          <CategoryIcon name={shelf.icon} className="h-5 w-5" />
        </span>
        <span
          className="rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em]"
          style={styles.chip}
        >
          {shelf.count} tools
        </span>
      </div>

      <div className="mt-5">
        <h3 className="text-[14px] font-semibold tracking-[-0.015em]">
          {shelf.name}
        </h3>
        <p className="mt-1 text-[11px] font-medium text-muted">
          {shelf.tagline}
        </p>
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted/80">
          {shelf.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-dashed border-ink/15 pt-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
          Open shelf
        </span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-ink/25 bg-paper text-ink transition group-hover:border-ink/50">
          <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

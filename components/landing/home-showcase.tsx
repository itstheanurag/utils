"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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

const tileGradient = (tile: string) =>
  `linear-gradient(145deg, color-mix(in srgb, white 20%, ${tile}) 0%, ${tile} 55%, color-mix(in srgb, black 8%, ${tile}) 100%)`;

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

  return (
    <section
      id="popular"
      aria-labelledby="popular-heading"
      className="scroll-mt-16 border-b border-dashed border-ink/20 px-5 py-9 sm:px-8 lg:scroll-mt-4 lg:px-10 lg:py-12"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mono-label text-brand">Popular right now</p>
          <h2
            id="popular-heading"
            className="serif mt-2 text-balance text-3xl leading-none tracking-[-0.03em] sm:text-4xl"
          >
            The top shelf
          </h2>
          <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-muted sm:text-[13px]">
            Most-used tools and shelves across the catalogue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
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
                  onClick={() => setMode(value)}
                  className={cn(
                    "min-h-[36px] rounded-md px-3.5 py-1.5 text-[12px] font-medium transition-colors sm:min-h-0 sm:px-3 sm:text-[11.5px]",
                    active ? "bg-ink text-paper" : "text-muted hover:text-ink",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <Link
            href="/tools"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-[12.5px] font-semibold text-ink transition-colors hover:text-brand sm:min-h-0 sm:text-[12px]"
          >
            See all {totalTools} tools
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div id="home-showcase-panel" role="tabpanel" className="mt-7">
        {mode === "tools" ? (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-3">
            {tools.map((tool) => (
              <ShowcaseToolRow key={tool.slug} tool={tool} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-3">
            {shelves.map((shelf) => (
              <ShowcaseShelfCard key={shelf.slug} shelf={shelf} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ShowcaseToolRow({ tool }: { tool: ShowcaseTool }) {
  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="depth-card depth-card-hover group flex items-start gap-3.5 rounded-xl border border-ink/10 bg-white p-3.5 transition-[border-color,background-color,transform] duration-150 hover:border-ink/25 active:scale-[0.99] sm:p-4"
    >
      <span
        className="icon-bezel flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition-transform duration-150 group-hover:-rotate-3"
        style={{
          background: tileGradient(tool.theme.tile),
          boxShadow: `0 10px 20px -14px ${tool.theme.shadow}, inset 0 1px 0 rgba(255,255,255,0.4)`,
        }}
      >
        <CategoryIcon name={tool.icon} className="h-[18px] w-[18px]" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-[14px] font-semibold tracking-[-0.015em] text-ink group-hover:text-brand">
            {tool.name}
          </h3>
          <ArrowUpRight
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-muted/60 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand"
          />
        </div>
        <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-muted sm:text-[12px]">
          {tool.description}
        </p>
        <p
          className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.11em]"
          style={{ color: tool.theme.tile }}
        >
          {tool.categoryName}
        </p>
      </div>
    </Link>
  );
}

function ShowcaseShelfCard({ shelf }: { shelf: ShowcaseShelf }) {
  return (
    <Link
      href={`/category/${shelf.slug}`}
      className="depth-card depth-card-hover group flex items-start gap-3.5 rounded-xl border border-ink/10 bg-white p-3.5 transition-[border-color,background-color,transform] duration-150 hover:border-ink/25 active:scale-[0.99] sm:p-4"
    >
      <span
        className="icon-bezel flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition-transform duration-150 group-hover:-rotate-3"
        style={{
          background: tileGradient(shelf.theme.tile),
          boxShadow: `0 10px 20px -14px ${shelf.theme.shadow}, inset 0 1px 0 rgba(255,255,255,0.4)`,
        }}
      >
        <CategoryIcon name={shelf.icon} className="h-[18px] w-[18px]" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate text-[14px] font-semibold tracking-[-0.015em] text-ink group-hover:text-brand">
            {shelf.name}
          </h3>
          <span
            className="shrink-0 rounded-full px-2 py-0.5 font-mono text-[9.5px] tabular-nums"
            style={{
              backgroundColor: hexToRgba(shelf.theme.tile, 0.1),
              color: shelf.theme.tile,
            }}
          >
            {shelf.count}
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-muted sm:text-[12px]">
          {shelf.tagline}
        </p>
      </div>
    </Link>
  );
}

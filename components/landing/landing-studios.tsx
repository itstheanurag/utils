"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { categoryTheme } from "@/lib/site/category-theme";
import { ALL_STUDIOS } from "@/lib/site/studios-catalog";
import {
  featuredStudios,
  type StudioPreview,
} from "@/lib/site/featured-studios";
import { cn, hexToRgba } from "@/lib/utils";

const tileGradient = (tile: string) =>
  `linear-gradient(145deg, color-mix(in srgb, white 20%, ${tile}) 0%, ${tile} 55%, color-mix(in srgb, black 8%, ${tile}) 100%)`;

function StageWindow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-[320px] overflow-hidden rounded-xl border border-ink/10 bg-white shadow-[0_24px_48px_-28px_rgba(28,24,19,0.45)]">
      <div className="flex h-7 items-center gap-1.5 border-b border-line/80 bg-paper/80 px-3">
        <span className="h-2 w-2 rounded-full bg-ink/15" />
        <span className="h-2 w-2 rounded-full bg-ink/10" />
        <span className="h-2 w-2 rounded-full bg-ink/10" />
        <span className="mx-auto font-mono text-[9px] tracking-[0.08em] text-muted">
          {label}
        </span>
      </div>
      <div className="p-3">{children}</div>
    </div>
  );
}

function PreviewScene({
  kind,
  tile,
  name,
}: {
  kind: StudioPreview;
  tile: string;
  name: string;
}) {
  if (kind === "image") {
    return (
      <StageWindow label={name}>
        <div
          className="relative h-[150px] overflow-hidden rounded-lg"
          style={{
            background: `linear-gradient(135deg, ${hexToRgba(tile, 0.55)}, ${hexToRgba(tile, 0.14)})`,
          }}
        >
          <span className="absolute left-3 top-3 h-5 w-10 rounded bg-white/65" />
          <span className="absolute bottom-3 right-3 h-6 w-14 rounded bg-white/45" />
          <span className="absolute left-4 top-4 h-3 w-3 border-l-2 border-t-2 border-white/95" />
          <span className="absolute right-4 top-4 h-3 w-3 border-r-2 border-t-2 border-white/95" />
          <span className="absolute bottom-4 left-4 h-3 w-3 border-b-2 border-l-2 border-white/95" />
          <span className="absolute bottom-4 right-4 h-3 w-3 border-b-2 border-r-2 border-white/95" />
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <span className="h-2 w-10 rounded-full bg-ink/15" />
            <span className="h-2 w-7 rounded-full bg-ink/10" />
          </div>
          <span
            className="h-2 w-12 rounded-full"
            style={{ background: hexToRgba(tile, 0.6) }}
          />
        </div>
      </StageWindow>
    );
  }

  if (kind === "pdf") {
    return (
      <StageWindow label={name}>
        <div className="relative flex h-[150px] items-center justify-center">
          <span className="absolute left-8 top-6 h-[112px] w-[72px] -rotate-6 rounded-md border border-line bg-paper" />
          <span className="absolute left-20 top-4 h-[120px] w-[76px] rotate-2 rounded-md border border-line bg-white shadow-xs" />
          <span className="relative z-10 ml-12 h-[128px] w-[84px] rounded-md border border-line bg-white p-3 shadow-sm">
            <span className="block h-2 w-10 rounded-full bg-ink/20" />
            <span className="mt-2.5 block h-1.5 w-full rounded-full bg-ink/10" />
            <span className="mt-1.5 block h-1.5 w-full rounded-full bg-ink/10" />
            <span className="mt-1.5 block h-1.5 w-11 rounded-full bg-ink/10" />
            <span
              className="mt-3 block h-6 w-full rounded"
              style={{ background: hexToRgba(tile, 0.2) }}
            />
          </span>
        </div>
      </StageWindow>
    );
  }

  if (kind === "video") {
    return (
      <StageWindow label={name}>
        <div className="relative h-[114px] overflow-hidden rounded-lg bg-ink">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_55%)]" />
          <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-ink shadow-md">
            <Play className="ml-0.5 h-4 w-4 fill-current" />
          </span>
          <span className="absolute bottom-2.5 left-3 right-3 h-1.5 rounded-full bg-white/20">
            <span
              className="block h-1.5 w-1/2 rounded-full"
              style={{ background: tile }}
            />
          </span>
        </div>
        <div className="mt-2.5 flex gap-1.5">
          <span
            className="h-3 flex-1 rounded"
            style={{ background: hexToRgba(tile, 0.55) }}
          />
          <span className="h-3 w-14 rounded bg-ink/15" />
          <span className="h-3 w-8 rounded bg-ink/10" />
        </div>
      </StageWindow>
    );
  }

  if (kind === "audio") {
    return (
      <StageWindow label={name}>
        <div className="flex h-[150px] items-center justify-center gap-[3px] rounded-lg bg-paper/60 px-4">
          {Array.from({ length: 36 }).map((_, index) => {
            const height =
              14 + Math.round(Math.abs(Math.sin(index * 1.45)) * 78);
            return (
              <span
                key={index}
                className="w-[3.5px] rounded-full"
                style={{
                  height,
                  background: index < 20 ? tile : hexToRgba(tile, 0.28),
                }}
              />
            );
          })}
        </div>
      </StageWindow>
    );
  }

  if (kind === "social") {
    return (
      <StageWindow label={name}>
        <div className="grid h-[126px] grid-cols-3 gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <span
              key={index}
              className="rounded-md"
              style={{
                background:
                  index === 0
                    ? tile
                    : hexToRgba(tile, 0.14 + (index % 3) * 0.1),
              }}
            />
          ))}
        </div>
        <div className="mt-2.5 flex items-center justify-between">
          <span className="h-2 w-16 rounded-full bg-ink/15" />
          <span className="h-2 w-8 rounded-full bg-ink/10" />
        </div>
      </StageWindow>
    );
  }

  return (
    <StageWindow label={name}>
      <div className="relative h-[150px] overflow-hidden rounded-lg border border-line bg-paper/50 p-3">
        <div className="h-full overflow-hidden rounded-md border border-line bg-white">
          <div className="flex h-5 items-center gap-1 border-b border-line bg-paper px-2">
            <span className="h-1.5 w-1.5 rounded-full bg-ink/15" />
            <span className="h-1.5 w-1.5 rounded-full bg-ink/10" />
            <span className="mx-auto h-1.5 w-16 rounded-full bg-white" />
          </div>
          <div className="p-3">
            <span className="block h-2.5 w-20 rounded-full bg-ink/15" />
            <span className="mt-2 block h-1.5 w-36 rounded-full bg-ink/10" />
            <span className="mt-1.5 block h-1.5 w-28 rounded-full bg-ink/10" />
          </div>
        </div>
        <span
          className="absolute bottom-5 right-5 h-10 w-16 rounded-md border-2 border-dashed bg-white/70"
          style={{ borderColor: tile }}
        />
      </div>
    </StageWindow>
  );
}

export function LandingStudios() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const active = featuredStudios[selectedIndex] ?? featuredStudios[0];
  const activeTheme = categoryTheme(active.category);

  return (
    <section
      id="studios"
      aria-labelledby="studios-heading"
      className="scroll-mt-16 border-b border-dashed border-ink/20 px-5 py-9 sm:px-8 lg:scroll-mt-4 lg:px-10 lg:py-12"
    >
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="mono-label text-brand">Workbenches</p>
          <h2
            id="studios-heading"
            className="serif mt-2 text-balance text-3xl leading-none tracking-[-0.03em] sm:text-4xl"
          >
            Studios for bigger jobs
          </h2>
          <p className="mt-2.5 max-w-xl text-[13.5px] leading-relaxed text-muted sm:text-[13px]">
            Single tools are quick. Studios are the full desk: open a workspace,
            edit across panels and export when it looks right. Every edit still
            stays in this tab.
          </p>
        </div>
        <Link
          href="/studios"
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-ink transition-colors hover:text-brand sm:min-h-0 sm:text-[12px]"
        >
          View all {ALL_STUDIOS.length} studios
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Desktop: index on left + single live workbench preview stage on right.
          Mobile: compact, scannable tappable rows without clipped mini-windows. */}
      <div className="mt-7 grid gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-stretch lg:gap-8">
        <div className="flex flex-col divide-y divide-dashed divide-ink/15 border-y border-dashed border-ink/20">
          {featuredStudios.map((studio, index) => {
            const theme = categoryTheme(studio.category);
            const isSelected = index === selectedIndex;
            return (
              <Link
                key={studio.name}
                href={studio.href}
                onMouseEnter={() => setSelectedIndex(index)}
                onFocus={() => setSelectedIndex(index)}
                className={cn(
                  "group relative flex min-h-[68px] items-center gap-3.5 px-2 py-3.5 transition-colors duration-150 active:bg-paper-2/70 sm:px-3",
                  isSelected ? "lg:bg-white" : "hover:bg-paper-2/40",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-y-2.5 left-0 hidden w-[2.5px] rounded-full transition-opacity duration-150 lg:block",
                    isSelected ? "opacity-100" : "opacity-0",
                  )}
                  style={{ background: theme.tile }}
                />
                <span
                  className="icon-bezel flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition-transform duration-150 group-hover:-rotate-3"
                  style={{
                    background: tileGradient(theme.tile),
                    boxShadow: `0 10px 20px -14px ${theme.shadow}, inset 0 1px 0 rgba(255,255,255,0.45)`,
                  }}
                >
                  <CategoryIcon name={studio.icon} className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[14.5px] font-semibold tracking-[-0.015em] text-ink">
                      {studio.name}
                    </h3>
                    <span className="shrink-0 whitespace-nowrap rounded-full border border-emerald-600/25 bg-emerald-50 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-emerald-800">
                      Being perfected...
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[12.5px] text-muted sm:text-[12px]">
                    {studio.tagline}
                  </p>
                </div>
                <ArrowUpRight
                  aria-hidden="true"
                  className={cn(
                    "h-4 w-4 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
                    isSelected
                      ? "text-ink"
                      : "text-muted/60 group-hover:text-ink",
                  )}
                />
              </Link>
            );
          })}
        </div>

        {/* Desktop live preview stage */}
        <Link
          href={active.href}
          className="depth-card group relative hidden flex-col justify-between overflow-hidden rounded-2xl border border-ink/10 bg-white lg:flex"
        >
          <div
            aria-hidden="true"
            className="flex flex-1 items-center justify-center border-b border-dashed border-ink/15 p-8 transition-colors duration-200"
            style={{
              background: `linear-gradient(135deg, ${hexToRgba(activeTheme.tile, 0.16)}, ${hexToRgba(activeTheme.tile, 0.04)} 60%, transparent)`,
            }}
          >
            <div className="w-full max-w-[320px] transition-transform duration-300 group-hover:-translate-y-1">
              <PreviewScene
                kind={active.preview}
                tile={activeTheme.tile}
                name={active.name}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 px-6 py-5">
            <div className="min-w-0">
              <p className="text-[16px] font-semibold tracking-[-0.02em] text-ink">
                {active.name}
              </p>
              <p className="mt-0.5 text-[12.5px] text-muted">
                {active.tagline}
              </p>
            </div>
            <span className="depth-ink inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-[12px] font-semibold text-paper transition-[background-color,transform] duration-150 group-hover:bg-ink-soft">
              Open studio
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}

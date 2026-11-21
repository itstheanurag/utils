import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { categoryTheme } from "@/lib/site/category-theme";
import {
  featuredStudios,
  type StudioPreview,
} from "@/lib/site/featured-studios";
import { hexToRgba } from "@/lib/utils";

const tileGradient = (tile: string) =>
  `linear-gradient(145deg, color-mix(in srgb, white 20%, ${tile}) 0%, ${tile} 55%, color-mix(in srgb, black 8%, ${tile}) 100%)`;

function MiniWindow({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-[176px] overflow-hidden rounded-lg border border-white/80 bg-white shadow-[0_18px_32px_-24px_rgba(28,24,19,0.55)]">
      <div className="flex h-5 items-center gap-1 border-b border-line/70 bg-paper/70 px-2">
        <span className="h-1.5 w-1.5 rounded-full bg-ink/15" />
        <span className="h-1.5 w-1.5 rounded-full bg-ink/10" />
        <span className="h-1.5 w-1.5 rounded-full bg-ink/10" />
        <span className="mx-auto h-2 w-14 rounded-full bg-white" />
      </div>
      <div className="p-2">{children}</div>
    </div>
  );
}

function PreviewScene({ kind, tile }: { kind: StudioPreview; tile: string }) {
  if (kind === "image") {
    return (
      <MiniWindow>
        <div
          className="relative h-[84px] overflow-hidden rounded-sm"
          style={{
            background: `linear-gradient(135deg, ${hexToRgba(tile, 0.55)}, ${hexToRgba(tile, 0.12)})`,
          }}
        >
          <span className="absolute left-1.5 top-1.5 h-3.5 w-6 rounded-[2px] bg-white/60" />
          <span className="absolute bottom-1.5 right-1.5 h-4 w-8 rounded-[2px] bg-white/40" />
          <span className="absolute left-2 top-2 h-2 w-2 border-l border-t border-white/90" />
          <span className="absolute right-2 top-2 h-2 w-2 border-r border-t border-white/90" />
          <span className="absolute bottom-2 left-2 h-2 w-2 border-b border-l border-white/90" />
          <span className="absolute bottom-2 right-2 h-2 w-2 border-b border-r border-white/90" />
        </div>
      </MiniWindow>
    );
  }

  if (kind === "pdf") {
    return (
      <MiniWindow>
        <div className="relative h-[84px]">
          <span className="absolute left-2 top-4 h-[68px] w-[42px] -rotate-6 rounded-sm border border-line bg-paper" />
          <span className="absolute left-8 top-2 h-[74px] w-[44px] rotate-3 rounded-sm border border-line bg-white" />
          <span className="absolute left-16 top-0 h-[82px] w-[48px] rounded-sm border border-line bg-white p-2 shadow-sm">
            <span className="block h-1.5 w-7 rounded-full bg-ink/20" />
            <span className="mt-2 block h-1 w-full rounded-full bg-ink/10" />
            <span className="mt-1 block h-1 w-full rounded-full bg-ink/10" />
            <span className="mt-1 block h-1 w-8 rounded-full bg-ink/10" />
            <span
              className="mt-2 block h-3 w-full rounded-sm"
              style={{ background: hexToRgba(tile, 0.18) }}
            />
          </span>
        </div>
      </MiniWindow>
    );
  }

  if (kind === "video") {
    return (
      <MiniWindow>
        <div className="relative h-[56px] overflow-hidden rounded-sm bg-ink">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.16),transparent_52%)]" />
          <span className="absolute left-1/2 top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink">
            <Play className="ml-0.5 h-3 w-3 fill-current" />
          </span>
          <span className="absolute bottom-1.5 left-2 right-2 h-1 rounded-full bg-white/20">
            <span
              className="block h-1 w-1/2 rounded-full"
              style={{ background: tile }}
            />
          </span>
        </div>
        <div className="mt-1.5 flex gap-1">
          <span
            className="h-2 flex-1 rounded-sm"
            style={{ background: hexToRgba(tile, 0.55) }}
          />
          <span className="h-2 w-8 rounded-sm bg-ink/15" />
          <span className="h-2 w-5 rounded-sm bg-ink/10" />
        </div>
      </MiniWindow>
    );
  }

  if (kind === "audio") {
    return (
      <MiniWindow>
        <div className="flex h-[84px] items-center justify-center gap-[2px] rounded-sm bg-paper/50 px-2">
          {Array.from({ length: 32 }).map((_, index) => {
            const height = 8 + Math.round(Math.abs(Math.sin(index * 1.7)) * 44);
            return (
              <span
                key={index}
                className="w-[3px] rounded-full"
                style={{
                  height,
                  background: index < 17 ? tile : hexToRgba(tile, 0.28),
                }}
              />
            );
          })}
        </div>
      </MiniWindow>
    );
  }

  if (kind === "social") {
    return (
      <MiniWindow>
        <div className="grid grid-cols-3 gap-1">
          {Array.from({ length: 9 }).map((_, index) => (
            <span
              key={index}
              className="aspect-square rounded-[3px]"
              style={{
                background:
                  index === 0
                    ? tile
                    : hexToRgba(tile, 0.12 + (index % 3) * 0.08),
              }}
            />
          ))}
        </div>
        <div className="mt-1.5 flex items-center justify-between">
          <span className="h-1.5 w-10 rounded-full bg-ink/15" />
          <span className="h-1.5 w-4 rounded-full bg-ink/10" />
        </div>
      </MiniWindow>
    );
  }

  return (
    <MiniWindow>
      <div className="relative h-[84px] overflow-hidden rounded-sm border border-line bg-white">
        <div className="flex h-5 items-center gap-1 border-b border-line bg-paper px-2">
          <span className="h-1.5 w-1.5 rounded-full bg-ink/15" />
          <span className="h-1.5 w-1.5 rounded-full bg-ink/10" />
          <span className="mx-auto h-2 w-16 rounded-full bg-white" />
        </div>
        <div className="p-2">
          <span className="block h-2 w-14 rounded-full bg-ink/15" />
          <span className="mt-1.5 block h-1.5 w-24 rounded-full bg-ink/10" />
          <span className="mt-1.5 block h-1.5 w-20 rounded-full bg-ink/10" />
        </div>
        <span
          className="absolute bottom-2 right-2 h-8 w-12 rounded border-2 border-dashed"
          style={{ borderColor: tile }}
        />
      </div>
    </MiniWindow>
  );
}

export function LandingStudios() {
  return (
    <section
      id="studios"
      aria-labelledby="studios-heading"
      className="scroll-mt-4"
    >
      <div className="flex flex-col justify-between gap-4 px-5 py-8 sm:px-8 lg:flex-row lg:items-end lg:px-10">
        <div>
          <p className="mono-label text-brand">Workbenches</p>
          <h2
            id="studios-heading"
            className="serif mt-2 text-3xl leading-none tracking-[-0.03em] sm:text-4xl"
          >
            Studios for bigger jobs
          </h2>
          <p className="mt-3 max-w-xl text-[12.5px] leading-relaxed text-muted">
            Single tools are quick. Studios are the full desk: open a workspace,
            edit across panels and export when it looks right. Every edit still
            stays in this tab.
          </p>
        </div>
        <Link
          href="/tools"
          className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-ink transition hover:text-brand"
        >
          Prefer single tools? Browse all
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="collapsed-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {featuredStudios.map((studio) => {
          const theme = categoryTheme(studio.category);
          return (
            <Link
              key={studio.name}
              href={studio.href}
              className="group flex h-full flex-col overflow-hidden bg-white transition-colors duration-200 hover:bg-paper-2/30"
            >
              <div
                className="relative flex h-[158px] items-center justify-center overflow-hidden border-b border-dashed border-ink/15"
                style={{
                  background: `linear-gradient(135deg, ${hexToRgba(theme.tile, 0.16)}, ${hexToRgba(theme.tile, 0.04)} 58%, transparent)`,
                }}
              >
                <span className="absolute right-3 top-3 rounded-full border border-dashed border-ink/15 bg-white/60 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-muted/70">
                  Studio
                </span>
                <div className="transition duration-300 group-hover:scale-[1.04] group-hover:-rotate-1">
                  <PreviewScene kind={studio.preview} tile={theme.tile} />
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{
                      background: tileGradient(theme.tile),
                      boxShadow: `0 12px 22px -16px ${theme.shadow}, inset 0 1px 0 rgba(255,255,255,0.45)`,
                    }}
                  >
                    <CategoryIcon name={studio.icon} className="h-4 w-4" />
                  </span>
                  <h3 className="text-[15.5px] font-semibold tracking-[-0.02em]">
                    {studio.name}
                  </h3>
                </div>
                <p className="mt-2 max-w-[26rem] text-[11.5px] leading-relaxed text-muted">
                  {studio.tagline}
                </p>
                <div className="mt-auto flex items-center justify-between border-t border-dashed border-ink/15 pt-3">
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
                    Open workspace
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-ink/25 bg-paper text-ink transition group-hover:border-ink/50">
                    <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

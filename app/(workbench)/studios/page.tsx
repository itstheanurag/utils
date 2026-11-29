import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { categoryTheme } from "@/lib/site/category-theme";
import { ALL_STUDIOS } from "@/lib/site/studios-catalog";
import { hexToRgba } from "@/lib/utils";

const tileGradient = (tile: string) =>
  `linear-gradient(145deg, color-mix(in srgb, white 20%, ${tile}) 0%, ${tile} 55%, color-mix(in srgb, black 8%, ${tile}) 100%)`;

const tileShadow = (shadow: string) =>
  `0 10px 20px -12px ${shadow}, inset 0 1px 0 rgba(255,255,255,0.45)`;

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const metadata: Metadata = {
  title: "All Studios — focused browser workspaces",
  description: `Explore all ${ALL_STUDIOS.length} local-first studios on utils.sbs for video, images, PDFs, audio, data, design, and documents.`,
  alternates: { canonical: "/studios" },
  openGraph: {
    type: "website",
    title: "All Studios · utils.sbs",
    description: `${ALL_STUDIOS.length} browser-native studios for bigger creative and technical jobs.`,
    url: `${BASE}/studios`,
  },
};

export default function StudiosIndexPage() {
  return (
    <div className="min-h-full bg-paper">
      <div className="border-b border-dashed border-ink/20 bg-paper px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
        <p className="mono-label text-brand">Workbenches</p>
        <div className="mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="serif text-balance text-3xl leading-none tracking-[-0.03em] sm:text-4xl">
              All {ALL_STUDIOS.length} Studios
            </h1>
            <p className="mt-2.5 max-w-2xl text-[13.5px] leading-relaxed text-muted sm:text-[13px]">
              Full-screen browser workspaces for bigger jobs. Open a studio,
              edit across panels in real time, and export locally — zero
              uploads, no accounts.
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-ink transition-colors hover:text-brand"
          >
            Prefer single tools? Browse all
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="px-5 py-8 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_STUDIOS.map((studio) => {
            const theme = categoryTheme(studio.category);
            return (
              <Link
                key={studio.href}
                href={studio.href}
                prefetch={false}
                className="group flex h-full items-start gap-3.5 rounded-2xl border border-ink/10 bg-white p-5 transition-[border-color,background-color] duration-150 hover:border-ink/25 hover:bg-paper-2/50"
                style={{
                  backgroundImage: `linear-gradient(135deg, ${hexToRgba(theme.tile, 0.1)} 0%, rgba(255,255,255,0) 56%, ${hexToRgba(theme.tile, 0.04)} 100%)`,
                }}
              >
                <span
                  className="icon-bezel flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition-transform duration-150 group-hover:-rotate-3"
                  style={{
                    background: tileGradient(theme.tile),
                    boxShadow: tileShadow(theme.shadow),
                  }}
                >
                  <CategoryIcon name={studio.icon} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <h2 className="truncate text-[14px] font-semibold tracking-[-0.02em] text-ink group-hover:text-brand">
                        {studio.name}
                      </h2>
                      {studio.status === "building" ? (
                        <span className="shrink-0 whitespace-nowrap rounded-full border border-amber-500/30 bg-amber-50 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-amber-800">
                          Being built
                        </span>
                      ) : (
                        <span className="shrink-0 whitespace-nowrap rounded-full border border-emerald-600/25 bg-emerald-50 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-emerald-800">
                          Being perfected...
                        </span>
                      )}
                    </div>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-muted/60 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand"
                    />
                  </div>
                  <p className="mt-0.5 truncate text-[11.5px] font-medium text-muted">
                    {studio.tagline}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-ink/55">
                    {studio.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

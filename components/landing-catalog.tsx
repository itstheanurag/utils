"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { CategoryIcon } from "./icon";
import { GridFillers } from "./grid-fillers";
import { cn, hexToRgba } from "@/lib/utils";

const tileGradient = (tile: string) =>
  `linear-gradient(145deg, color-mix(in srgb, white 20%, ${tile}) 0%, ${tile} 55%, color-mix(in srgb, black 8%, ${tile}) 100%)`;

const tileShadow = (shadow: string) =>
  `0 10px 20px -12px ${shadow}, inset 0 1px 0 rgba(255,255,255,0.5)`;

export type CatalogItem = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  count: number;
  theme: { card: string; tile: string; shadow: string };
};

const CHIP_LIMIT = 7;

export function LandingCatalog({
  items,
  totalTools,
  categoryCount,
}: {
  items: CatalogItem[];
  totalTools: number;
  categoryCount: number;
}) {
  const [active, setActive] = useState<string>("all");
  const [showAllChips, setShowAllChips] = useState(false);
  const reduce = useReducedMotion();

  const visible = useMemo(
    () =>
      active === "all" ? items : items.filter((item) => item.slug === active),
    [active, items],
  );

  const chips = showAllChips ? items : items.slice(0, CHIP_LIMIT);

  return (
    <div>
      <div className="px-5 py-4 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-label mr-1 text-muted">Filter</span>
          <FilterChip
            active={active === "all"}
            onClick={() => setActive("all")}
          >
            All
            <span className="ml-1.5 text-[10px] opacity-60">
              {categoryCount}
            </span>
          </FilterChip>

          {chips.map((item) => (
            <FilterChip
              key={item.slug}
              active={active === item.slug}
              onClick={() =>
                setActive((current) =>
                  current === item.slug ? "all" : item.slug,
                )
              }
            >
              <CategoryIcon name={item.icon} className="mr-1.5 h-3.5 w-3.5" />
              {item.name}
            </FilterChip>
          ))}

          <button
            type="button"
            onClick={() => setShowAllChips((value) => !value)}
            className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-dashed border-ink/25 px-3 py-1.5 text-[11px] font-medium text-muted transition hover:border-ink/45 hover:text-ink"
            aria-expanded={showAllChips}
          >
            <SlidersHorizontal className="h-3 w-3" />
            {showAllChips
              ? "Fewer"
              : `+${Math.max(0, items.length - CHIP_LIMIT)} more`}
          </button>

          <span className="ml-auto hidden text-[11px] text-muted sm:inline">
            {active === "all"
              ? `${items.length} shelves · ${totalTools} tools`
              : `${visible[0]?.count ?? 0} tools in ${visible[0]?.name ?? ""}`}
          </span>
        </div>
      </div>

      <div className="collapsed-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <motion.div
              key={item.slug}
              initial="rest"
              animate="rest"
              whileHover={reduce ? undefined : "hover"}
              whileTap={reduce ? undefined : { scale: 0.995 }}
              variants={{ rest: { y: 0 }, hover: { y: 0 } }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="h-full"
            >
              <Link
                href={`/category/${item.slug}`}
                className="group flex h-full w-full items-start gap-3 bg-white p-4 transition-colors duration-200 hover:bg-paper-2/50"
                style={{
                  backgroundImage: `linear-gradient(135deg, ${hexToRgba(item.theme.tile, 0.11)} 0%, rgba(255,255,255,0) 54%, ${hexToRgba(item.theme.tile, 0.05)} 100%)`,
                }}
              >
                <motion.span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                  style={{
                    background: tileGradient(item.theme.tile),
                    boxShadow: tileShadow(item.theme.shadow),
                  }}
                  variants={{
                    rest: { rotate: 0, scale: 1 },
                    hover: { rotate: -6, scale: 1.07 },
                  }}
                  transition={{ type: "spring", stiffness: 380, damping: 18 }}
                >
                  <CategoryIcon name={item.icon} className="h-5 w-5" />
                </motion.span>

                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="text-[13.5px] font-semibold tracking-[-0.02em]">
                      {item.name}
                    </span>
                    <span className="mono-label text-[8px] text-muted/60">
                      {item.count} tools
                    </span>
                  </span>
                  <span className="mt-0.5 block truncate text-[11.5px] text-muted">
                    {item.tagline}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-[10.5px] leading-relaxed text-ink/45">
                    {item.description}
                  </span>
                </span>

                <motion.span
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-dashed border-ink/30 bg-paper text-ink"
                  variants={{
                    rest: { rotate: 0, borderColor: "rgba(28,24,19,0.3)" },
                    hover: { rotate: 45, borderColor: "rgba(28,24,19,0.6)" },
                  }}
                  transition={{ type: "spring", stiffness: 380, damping: 20 }}
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </motion.span>
              </Link>
            </motion.div>
          ))}
          <GridFillers count={visible.length} />
        </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      whileHover={reduce ? undefined : { scale: 1.04 }}
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 420, damping: 26 }}
      className={cn(
        "inline-flex items-center rounded-lg border px-3 py-1.5 text-[11px] font-medium transition-colors",
        active
          ? "depth-ink border-ink bg-ink text-paper"
          : "depth-raised border-dashed border-ink/25 bg-white text-muted hover:border-ink/50 hover:text-ink",
      )}
    >
      {children}
    </motion.button>
  );
}

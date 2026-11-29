"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pause,
  Play,
} from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { cn } from "@/lib/utils";

export type WheelShelf = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  count: number;
  theme: { card: string; tile: string; shadow: string };
  tools: { slug: string; name: string }[];
};

/** Degrees between two neighbouring shelves on the arc. */
const STEP = 7;
/** Index distance where a shelf starts to fade out of the arc. */
const FADE_FROM = 5;
const FADE_TO = 8.4;

const tileGradient = (tile: string) =>
  `linear-gradient(145deg, color-mix(in srgb, white 20%, ${tile}) 0%, ${tile} 55%, color-mix(in srgb, black 8%, ${tile}) 100%)`;

const tileShadow = (shadow: string) =>
  `0 10px 20px -12px ${shadow}, inset 0 1px 0 rgba(255,255,255,0.5)`;

const pad = (value: number) => String(value).padStart(2, "0");

export function CategoryWheel({ shelves }: { shelves: WheelShelf[] }) {
  const reduce = useReducedMotion();
  const initial = Math.max(
    0,
    shelves.findIndex((shelf) => shelf.slug === "image"),
  );
  const [active, setActive] = useState(initial);
  // The shelf actually under the ticket, derived from the animated angle.
  const [shown, setShown] = useState(initial);
  const [paused, setPaused] = useState(false);
  const interactionPaused = useRef(false);

  const total = shelves.length;
  const wrap = (value: number) => ((value % total) + total) % total;
  const shelf = shelves[wrap(shown)] ?? shelves[0];
  const lastManual = useRef(0);
  const markManual = () => {
    lastManual.current = Date.now();
  };
  const step = (direction: number) => {
    markManual();
    setActive((value) => value + direction);
  };

  // A single visible-tab clock drives the drift. While the page is hidden the
  // interval is throttled, so the clock is re-anchored on every visibility
  // change; returning to the tab never fast-forwards or stops the wheel.
  useEffect(() => {
    if (reduce || paused) return;
    let last = Date.now();
    const reanchor = () => {
      last = Date.now();
    };
    document.addEventListener("visibilitychange", reanchor);
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (interactionPaused.current) return;
      const now = Date.now();
      if (now - last < 1350) return;
      if (now - lastManual.current < 5000) return;
      last = now;
      setActive((value) => value - 1);
    }, 250);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", reanchor);
    };
  }, [reduce, paused]);

  const drag = useRef<{
    axis: "x" | "y";
    position: number;
    accumulated: number;
  } | null>(null);

  // One shared rotation drives the whole wheel. Because every tile lives on
  // this single rotating group, shelves travel along the arc instead of
  // cutting across it when their individual positions change.
  const wheel = useMotionValue(-initial * STEP);

  // Move the ticket and the panel in step with the wheel: the shown shelf
  // changes when the arc actually carries it under the ticket, not before.
  useMotionValueEvent(wheel, "change", (value) => {
    const next = Math.round(-value / STEP);
    setShown((current) => (current === next ? current : next));
  });

  useEffect(() => {
    const controls = animate(
      wheel,
      -active * STEP,
      reduce
        ? { duration: 0 }
        : { type: "spring", stiffness: 70, damping: 20, mass: 1 },
    );
    return () => controls.stop();
  }, [active, reduce, wheel]);

  const nodes = Array.from({ length: 19 }, (_, index) => shown - 9 + index);

  return (
    <section
      className="relative overflow-hidden border-b border-dashed border-ink/20"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") interactionPaused.current = true;
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") interactionPaused.current = false;
      }}
      onFocusCapture={() => {
        interactionPaused.current = true;
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          interactionPaused.current = false;
        }
      }}
    >
      <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,42%)_minmax(0,58%)]">
        {/* ── The wheel ─────────────────────────────────────────────── */}
        <div
          role="group"
          aria-label="Tool shelf wheel"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
              event.preventDefault();
              step(-1);
            }
            if (event.key === "ArrowDown" || event.key === "ArrowRight") {
              event.preventDefault();
              step(1);
            }
          }}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            if ((event.target as HTMLElement).closest("button, a")) return;
            const touch = event.pointerType === "touch";
            drag.current = {
              axis: touch ? "x" : "y",
              position: touch ? event.clientX : event.clientY,
              accumulated: 0,
            };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const state = drag.current;
            if (!state) return;
            const position = state.axis === "x" ? event.clientX : event.clientY;
            state.accumulated += position - state.position;
            state.position = position;
            const moved = Math.trunc(state.accumulated / 34);
            if (moved) {
              state.accumulated -= moved * 34;
              markManual();
              setActive((value) => value - moved);
            }
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
          className="relative order-1 h-[176px] cursor-grab touch-pan-y select-none border-b border-dashed border-ink/15 [--wheel-radius:420px] [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)] active:cursor-grabbing lg:order-1 lg:h-[660px] lg:border-b-0 lg:[--wheel-radius:409px] lg:[mask-image:linear-gradient(to_bottom,transparent,#000_7%,#000_93%,transparent)]"
        >
          {/* Dashed guide rings */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full text-ink/25"
          >
            <circle
              className="wheel-ring wheel-ring--main"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="2 7"
            />
            <circle
              className="wheel-ring wheel-ring--outer"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="1 6"
              opacity="0.7"
            />
            <circle
              className="wheel-ring wheel-ring--inner"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="1 8"
              opacity="0.5"
            />
          </svg>

          <div className="absolute left-1/2 top-[calc(100%-56px-var(--wheel-radius))] z-10 h-0 w-0 lg:left-[60%] lg:top-1/2 lg:[transform:translateX(calc(-1*var(--wheel-radius)))]">
            <div className="h-0 w-0 rotate-90 lg:rotate-0">
              <motion.div
                className="h-0 w-0"
                style={{ rotate: wheel, transformOrigin: "0 0" }}
                suppressHydrationWarning
              >
                {nodes.map((g) => {
                  const item = shelves[wrap(g)];
                  if (!item) return null;
                  return (
                    <WheelNode
                      key={g}
                      g={g}
                      wheel={wheel}
                      shelf={item}
                      total={total}
                      isActive={g === shown}
                      reduce={Boolean(reduce)}
                      onSelect={() => {
                        markManual();
                        setActive(g);
                      }}
                    />
                  );
                })}
              </motion.div>
            </div>
          </div>

          {/* Tutorial block, tucked inside the arc */}
          <div className="absolute left-5 top-1/2 z-20 hidden w-[188px] -translate-y-1/2 lg:block xl:left-8">
            <h2 className="serif text-[26px] leading-[1.05] tracking-[-0.03em]">
              Spin to browse
            </h2>
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
              Drag, use the arrows, or tap a shelf.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <SpinButton
                label="Previous shelf"
                onClick={() => step(-1)}
                reduce={Boolean(reduce)}
              >
                <ChevronUp className="h-4 w-4" />
              </SpinButton>
              <SpinButton
                label="Next shelf"
                onClick={() => step(1)}
                reduce={Boolean(reduce)}
              >
                <ChevronDown className="h-4 w-4" />
              </SpinButton>
            </div>
          </div>

          {/* Active shelf: a raised ticket sitting on the arc */}
          <Link
            href={`/category/${shelf.slug}`}
            aria-label={`Open all ${shelf.count} ${shelf.name} tools`}
            className="depth-raised group absolute left-[calc(60%-18px)] top-1/2 z-30 hidden h-11 -translate-y-1/2 items-center gap-2 rounded-full border border-ink/10 bg-white pl-1.5 pr-3 transition hover:border-ink/25 lg:flex"
          >
            <span
              className="icon-bezel flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white"
              style={{
                background: tileGradient(shelf.theme.tile),
                boxShadow: tileShadow(shelf.theme.shadow),
              }}
            >
              <CategoryIcon name={shelf.icon} className="h-3.5 w-3.5" />
            </span>
            <span className="min-w-0">
              <span className="block max-w-[96px] truncate text-[13px] font-semibold tracking-[-0.02em] sm:max-w-[124px]">
                {shelf.name}
              </span>
            </span>
            <span className="ml-1 font-mono text-[9px] text-muted">
              {shelf.count}
            </span>
            <span
              aria-hidden="true"
              className="h-[2px] w-3 shrink-0 rounded-full transition group-hover:w-5"
              style={{ background: shelf.theme.tile }}
            />
          </Link>

          {/* Selected shelf + prev/next controls on phones, written into the top of the arc. */}
          <div className="absolute inset-x-0 top-3 z-20 flex items-center justify-between px-4 lg:hidden">
            <button
              type="button"
              aria-label="Previous shelf"
              onClick={() => step(-1)}
              onPointerDown={(event) => event.stopPropagation()}
              className="depth-raised flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/20 bg-white text-ink transition-transform duration-150 active:scale-[0.94]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="pointer-events-none min-w-0 flex-1 px-3 text-center">
              <p className="serif truncate text-[22px] leading-none tracking-[-0.03em]">
                {shelf.name}
              </p>
              <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums text-muted">
                {shelf.count} tools · swipe or tap
              </p>
            </div>
            <button
              type="button"
              aria-label="Next shelf"
              onClick={() => step(1)}
              onPointerDown={(event) => event.stopPropagation()}
              className="depth-raised flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/20 bg-white text-ink transition-transform duration-150 active:scale-[0.94]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* On phones the arc is the selector: one upright tile marks the
              slot instead of the wide ticket covering its neighbours. */}
          <Link
            href={`/category/${shelf.slug}`}
            aria-label={`Open all ${shelf.count} ${shelf.name} tools`}
            className="depth-raised absolute left-1/2 top-[calc(100%-56px)] z-30 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[16px] text-white ring-4 ring-paper transition-transform duration-150 active:scale-[0.95] lg:hidden"
            style={{
              background: tileGradient(shelf.theme.tile),
              boxShadow: tileShadow(shelf.theme.shadow),
            }}
          >
            <CategoryIcon name={shelf.icon} className="h-5 w-5" />
          </Link>
        </div>

        {/* ── Details ───────────────────────────────────────────────── */}
        <div className="relative order-2 flex flex-col px-5 pb-9 pt-6 sm:px-8 lg:order-2 lg:px-10 lg:py-12 xl:px-14">
          <div className="mb-5 flex items-center justify-between gap-4 sm:mb-6">
            <p className="mono-label text-muted">The catalogue</p>
            <div className="flex items-center gap-2">
              <p className="font-mono text-[10.5px] tabular-nums text-muted">
                {pad(wrap(shown) + 1)} / {total} shelves
              </p>
              {!reduce && (
                <button
                  type="button"
                  onClick={() => setPaused((value) => !value)}
                  aria-label={paused ? "Resume wheel" : "Pause wheel"}
                  title={paused ? "Resume wheel" : "Pause wheel"}
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-dashed border-ink/25 bg-white text-muted transition-[border-color,color,transform] duration-150 hover:border-ink/40 hover:text-ink active:scale-[0.95]"
                >
                  {paused ? (
                    <Play className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-4 sm:gap-5">
              <span
                className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-[16px] text-white sm:h-[76px] sm:w-[76px] sm:rounded-[22px]"
                style={{
                  background: tileGradient(shelf.theme.tile),
                  boxShadow: `0 18px 34px -18px ${shelf.theme.shadow}, inset 0 1px 0 rgba(255,255,255,0.5)`,
                }}
              >
                <CategoryIcon
                  name={shelf.icon}
                  className="h-7 w-7 sm:h-9 sm:w-9"
                />
              </span>
              <div className="min-w-0">
                <h2 className="serif truncate text-[clamp(2rem,5vw,3.3rem)] leading-[0.95] tracking-[-0.04em]">
                  {shelf.name}
                </h2>
                <p className="mt-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] tabular-nums text-muted">
                  {shelf.count} tools
                </p>
              </div>
            </div>

            <p className="mt-4 line-clamp-2 min-h-[2.8rem] max-w-md text-[13.5px] leading-relaxed text-muted sm:text-[13px]">
              {shelf.tagline} — {shelf.description}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-x-9 sm:mt-6 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-4">
              {shelf.tools.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  className="group flex min-h-[44px] items-center justify-between gap-3 border-b border-ink/15 py-2.5 text-[13.5px] transition-colors hover:border-ink/40 hover:text-brand active:bg-paper-2/60 sm:min-h-0 sm:py-3 sm:text-[12.5px]"
                >
                  <span className="truncate">{tool.name}</span>
                  <ChevronRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-muted/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand"
                  />
                </Link>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-7">
              <Link
                href={`/category/${shelf.slug}`}
                className="depth-raised inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-ink/25 bg-white py-2.5 pl-4 pr-5 text-[13px] font-medium transition-[border-color,transform] duration-150 hover:border-ink/45 active:scale-[0.97] sm:min-h-0 sm:text-[12.5px]"
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ background: shelf.theme.tile }}
                />
                View all {shelf.count} {shelf.name} tools
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-muted"
                />
              </Link>
              <Link
                href="/tools"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-[12.5px] font-medium text-muted transition-colors hover:text-ink sm:min-h-0 sm:text-[11.5px]"
              >
                Every tool
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>

            <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.14em] text-muted lg:mt-auto lg:pt-8">
              No sign-in · no uploads · nothing leaves your device
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function WheelNode({
  g,
  wheel,
  shelf,
  total,
  isActive,
  reduce,
  onSelect,
}: {
  g: number;
  wheel: MotionValue<number>;
  shelf: WheelShelf;
  total: number;
  isActive: boolean;
  reduce: boolean;
  onSelect: () => void;
}) {
  const counter = useTransform(wheel, (rotation) => -(g * STEP + rotation));
  // Fade out as a tile reaches the ticket and back in as it leaves, so no
  // shelf ever pops in or out mid-arc. The same curve scales it down slightly.
  const opacity = useTransform(wheel, (rotation) => {
    const angle = g * STEP + rotation;
    const distance = Math.abs(angle) / STEP;
    const edge =
      distance <= FADE_FROM
        ? 1
        : Math.max(0, 1 - (distance - FADE_FROM) / (FADE_TO - FADE_FROM));
    const slot = Math.min(1, Math.abs(angle) / (STEP * 0.9));
    return edge * slot;
  });
  const scale = useTransform(opacity, (value) => 0.94 + value * 0.06);
  const wrapped = ((g % total) + total) % total;

  return (
    <div
      className="absolute left-0 top-0"
      style={{
        transform: `rotate(${g * STEP}deg) translateX(var(--wheel-radius))`,
      }}
    >
      <div className="absolute left-0 top-0 -ml-[22px] -mt-[22px] h-11 w-11">
        <motion.div
          className="h-full w-full"
          style={{ rotate: counter, opacity, scale }}
          suppressHydrationWarning
        >
          <div className="h-full w-full rotate-[-90deg] lg:rotate-0">
            <motion.button
              type="button"
              aria-pressed={isActive}
              aria-label={`${shelf.name}, ${shelf.count} tools`}
              tabIndex={isActive ? -1 : 0}
              onClick={onSelect}
              whileHover={reduce ? undefined : { scale: 1.1 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-[14px] text-white outline-offset-4",
                isActive && "pointer-events-none",
              )}
              style={{
                background: tileGradient(shelf.theme.tile),
                boxShadow: tileShadow(shelf.theme.shadow),
              }}
            >
              <CategoryIcon name={shelf.icon} className="h-5 w-5" />
            </motion.button>
          </div>
        </motion.div>
      </div>

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 hidden h-0 w-0 lg:block"
        style={{ left: -34, opacity }}
        suppressHydrationWarning
      >
        <span className="block w-max -translate-x-full -translate-y-1/2 whitespace-nowrap text-[11px] font-medium tracking-[-0.01em] text-ink/70">
          {shelf.name}
        </span>
      </motion.div>

      {wrapped % 2 === 0 && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 hidden h-0 w-0 lg:block"
          style={{ left: 58, opacity, rotate: counter }}
          suppressHydrationWarning
        >
          <span className="block w-max -translate-x-1/2 -translate-y-1/2 font-mono text-[9.5px] text-muted/60">
            {shelf.count}
          </span>
        </motion.div>
      )}
    </div>
  );
}

function SpinButton({
  label,
  onClick,
  reduce,
  children,
}: {
  label: string;
  onClick: () => void;
  reduce: boolean;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={onClick}
      onPointerDown={(event) => event.stopPropagation()}
      whileHover={reduce ? undefined : { scale: 1.06 }}
      whileTap={reduce ? undefined : { scale: 0.94 }}
      transition={{ type: "spring", stiffness: 420, damping: 26 }}
      className="depth-raised flex h-9 w-9 items-center justify-center rounded-full border border-ink/20 bg-white text-ink transition hover:border-ink/40"
    >
      {children}
    </motion.button>
  );
}

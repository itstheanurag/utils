"use client";

import { useEffect, useRef, useState } from "react";
import { clamp, cn } from "@/lib/utils";

const QUICK_SWATCHES = [
  "#1c1813",
  "#475569",
  "#ffffff",
  "#dc2626",
  "#ea580c",
  "#ca8a04",
  "#15803d",
  "#0284c7",
  "#2563eb",
  "#7c3aed",
  "#db2777",
  "#facc15",
];

function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const clean = hex.replace(/^#/, "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0");
  const r = parseInt(full.slice(0, 2), 16) / 255 || 0;
  const g = parseInt(full.slice(2, 4), 16) / 255 || 0;
  const b = parseInt(full.slice(4, 6), 16) / 255 || 0;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

function hsvToHex(h: number, s: number, v: number): string {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (n: number) =>
    clamp(Math.round((n + m) * 255), 0, 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function StudioColorPicker({
  value,
  onChange,
  label,
  className,
}: {
  value: string;
  onChange: (hex: string) => void;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [hsv, setHsv] = useState(() => hexToHsv(value));
  const [hexDraft, setHexDraft] = useState(value);
  const rootRef = useRef<HTMLDivElement>(null);
  const satRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    setHsv(hexToHsv(value));
    setHexDraft(value);
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function updateFromSatEvent(e: React.PointerEvent<HTMLDivElement>) {
    const el = satRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const s = clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    const v = clamp(1 - (e.clientY - rect.top) / Math.max(1, rect.height), 0, 1);
    const next = { ...hsv, s, v };
    setHsv(next);
    const hex = hsvToHex(next.h, next.s, next.v);
    setHexDraft(hex);
    onChange(hex);
  }

  return (
    <div ref={rootRef} className={cn("relative inline-flex", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={label ?? "Choose colour"}
        aria-expanded={open}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-card p-1 transition hover:border-ink/40"
      >
        <span
          className="h-full w-full rounded-[4px] border border-black/10"
          style={{ backgroundColor: value }}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={label ?? "Colour picker"}
          className="absolute right-0 top-full z-50 mt-1.5 w-[228px] max-w-[calc(100vw-2rem)] space-y-2.5 rounded-xl border border-line bg-paper p-3 shadow-2xl"
        >
          {/* 2D Saturation / Value area */}
          <div
            ref={satRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              draggingRef.current = true;
              updateFromSatEvent(e);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current) updateFromSatEvent(e);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            className="relative h-[120px] w-full cursor-crosshair touch-none overflow-hidden rounded-lg border border-line"
            style={{
              backgroundColor: `hsl(${hsv.h}, 100%, 50%)`,
              backgroundImage:
                "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
            }}
          >
            <span
              className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
              style={{
                left: `${hsv.s * 100}%`,
                top: `${(1 - hsv.v) * 100}%`,
                backgroundColor: value,
              }}
            />
          </div>

          {/* Hue slider */}
          <input
            type="range"
            min={0}
            max={359}
            value={Math.round(hsv.h)}
            aria-label="Hue"
            onChange={(e) => {
              const h = Number(e.target.value);
              const next = { ...hsv, h };
              setHsv(next);
              const hex = hsvToHex(next.h, next.s, next.v);
              setHexDraft(hex);
              onChange(hex);
            }}
            className="h-2.5 w-full cursor-pointer appearance-none rounded-full"
            style={{
              background:
                "linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)",
            }}
          />

          {/* Quick swatches */}
          <div className="grid grid-cols-6 gap-1.5">
            {QUICK_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                aria-label={`Select ${swatch}`}
                onClick={() => {
                  onChange(swatch);
                  setHexDraft(swatch);
                  setHsv(hexToHsv(swatch));
                }}
                className={cn(
                  "h-5 w-full rounded-md border transition",
                  value.toLowerCase() === swatch.toLowerCase()
                    ? "scale-105 border-ink ring-2 ring-brand/40"
                    : "border-line hover:scale-105",
                )}
                style={{ backgroundColor: swatch }}
              />
            ))}
          </div>

          {/* Hex input */}
          <div className="flex items-center gap-2">
            <span
              className="h-6 w-6 shrink-0 rounded-md border border-line"
              style={{ backgroundColor: value }}
            />
            <input
              type="text"
              value={hexDraft}
              onChange={(e) => {
                const raw = e.target.value;
                setHexDraft(raw);
                if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(raw.trim())) {
                  onChange(raw.trim());
                }
              }}
              aria-label="Hex colour"
              className="min-w-0 flex-1 rounded-md border border-line bg-card px-2 py-1 font-mono text-[11px] uppercase text-ink outline-none focus:border-ink/40"
            />
          </div>
        </div>
      )}
    </div>
  );
}

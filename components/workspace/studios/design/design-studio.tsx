"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Palette,
  SlidersHorizontal,
  Type as TypeIcon,
} from "lucide-react";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import { copyText, downloadBlob } from "@/lib/utils";
import type { StudioExportSelection } from "@/lib/ops/export-options";

type PaletteMode =
  "analogous" | "complementary" | "monochrome" | "pastel" | "dark";

type Pairing = {
  id: string;
  name: string;
  heading: string;
  body: string;
  note: string;
};

const PALETTE_MODES: Array<{ id: PaletteMode; name: string }> = [
  { id: "analogous", name: "Analogous" },
  { id: "complementary", name: "Complement" },
  { id: "monochrome", name: "Monochrome" },
  { id: "pastel", name: "Pastel" },
  { id: "dark", name: "Dark" },
];

const PAIRINGS: Pairing[] = [
  {
    id: "editorial",
    name: "Editorial",
    heading: '"Instrument Serif", Georgia, serif',
    body: '"Instrument Sans", system-ui, sans-serif',
    note: "Serif display with a clean sans body.",
  },
  {
    id: "technical",
    name: "Technical",
    heading: 'ui-monospace, "SFMono-Regular", monospace',
    body: '"Instrument Sans", system-ui, sans-serif',
    note: "Monospace headings for developer tools.",
  },
  {
    id: "modern",
    name: "Modern",
    heading: '"Instrument Sans", system-ui, sans-serif',
    body: '"Instrument Sans", system-ui, sans-serif',
    note: "One family, tight tracking, strong hierarchy.",
  },
  {
    id: "classic",
    name: "Classic",
    heading: "Georgia, serif",
    body: "system-ui, sans-serif",
    note: "System serif and sans for documents.",
  },
  {
    id: "bold",
    name: "Bold",
    heading: '"Instrument Sans", system-ui, sans-serif',
    body: '"Instrument Sans", system-ui, sans-serif',
    note: "Heavy display type for posters and covers.",
  },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "").padEnd(6, "0").slice(0, 6);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number) {
  const to = (value: number) =>
    clamp(Math.round(value), 0, 255).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

function rgbToHsl(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === red) h = (green - blue) / d + (green < blue ? 6 : 0);
    else if (max === green) h = (blue - red) / d + 2;
    else h = (red - green) / d + 4;
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToHex(h: number, s: number, l: number) {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp(s, 0, 100) / 100;
  const light = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const channel = (value: number) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(a: string, b: string) {
  const la = luminance(a);
  const lb = luminance(b);
  const light = Math.max(la, lb);
  const dark = Math.min(la, lb);
  return (light + 0.05) / (dark + 0.05);
}

function buildPalette(base: string, mode: PaletteMode): string[] {
  const { h, s, l } = rgbToHsl(base);
  if (mode === "monochrome") {
    return [15, 28, 42, 58, 74, 90].map((light) =>
      hslToHex(h, clamp(s * 0.9, 10, 80), light),
    );
  }
  if (mode === "pastel") {
    return [0, 24, -24, 48, -48].map((offset, index) =>
      hslToHex(h + offset, clamp(s * 0.75, 20, 70), 72 + (index % 2) * 8),
    );
  }
  if (mode === "dark") {
    return [8, 15, 22, 32, 44].map((light, index) =>
      hslToHex(h + index * 10, clamp(s, 12, 70), light),
    );
  }
  if (mode === "complementary") {
    return [
      hslToHex(h, clamp(s, 20, 85), clamp(l, 24, 64)),
      hslToHex(h + 180, clamp(s, 20, 85), clamp(l, 24, 64)),
      hslToHex(h + 28, clamp(s, 25, 70), clamp(l + 16, 35, 82)),
      hslToHex(h + 208, clamp(s, 25, 70), clamp(l + 16, 35, 82)),
      hslToHex(h, clamp(s * 0.4, 8, 40), 92),
    ];
  }
  return [-36, -18, 0, 18, 36].map((offset, index) =>
    hslToHex(h + offset, clamp(s, 20, 82), clamp(l + (index - 2) * 9, 20, 78)),
  );
}

function isLight(hex: string) {
  return luminance(hex) > 0.45;
}

const STARTER_PALETTE = buildPalette("#c2410c", "analogous");

export function DesignStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [base, setBase] = useState("#c2410c");
  const [mode, setMode] = useState<PaletteMode>("analogous");
  const [palette, setPalette] = useState(STARTER_PALETTE);
  const [angle, setAngle] = useState(135);
  const [gradientStart, setGradientStart] = useState(palette[0]);
  const [gradientEnd, setGradientEnd] = useState(palette[3] ?? palette[4]);
  const [pairingId, setPairingId] = useState("editorial");
  const [baseSize, setBaseSize] = useState(16);
  const [fg, setFg] = useState("#1c1813");
  const [bg, setBg] = useState("#fbf8f3");
  const [copied, setCopied] = useState("");
  const [notice, setNotice] = useState("");

  const pairing = PAIRINGS.find((item) => item.id === pairingId) ?? PAIRINGS[0];
  const ratio = contrastRatio(fg, bg);
  const gradient = `linear-gradient(${angle}deg, ${gradientStart}, ${gradientEnd})`;
  const scale = useMemo(
    () =>
      [0.75, 0.875, 1, 1.25, 1.5, 2, 2.75].map((factor) => ({
        factor,
        size: Math.round(baseSize * factor * 10) / 10,
      })),
    [baseSize],
  );

  function regenerate(color = base, nextMode = mode) {
    const colors = buildPalette(color, nextMode);
    setBase(color);
    setMode(nextMode);
    setPalette(colors);
    setGradientStart(colors[0]);
    setGradientEnd(colors[3] ?? colors[colors.length - 1]);
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    if (selection.format === "css") {
      downloadBlob(
        new Blob([cssTokens], { type: "text/css;charset=utf-8" }),
        "design-tokens.css",
      );
      setNotice("CSS variables exported.");
      return;
    }
    if (selection.format === "tailwind") {
      downloadBlob(
        new Blob([tailwindTokens], { type: "text/javascript;charset=utf-8" }),
        "tailwind.theme.js",
      );
      setNotice("Tailwind theme exported.");
      return;
    }
    downloadBlob(
      new Blob([JSON.stringify(tokens, null, 2)], {
        type: "application/json",
      }),
      "design-tokens.json",
    );
    setNotice("Design tokens exported.");
  }

  async function copy(value: string, label: string) {
    const ok = await copyText(value);
    setCopied(ok ? label : "");
    setNotice(ok ? `${label} copied.` : "Clipboard unavailable.");
    setTimeout(() => setCopied(""), 1600);
  }

  const tokens = {
    color: Object.fromEntries(
      palette.map((color, index) => [`palette-${index + 1}`, color]),
    ),
    gradient: { angle, from: gradientStart, to: gradientEnd },
    typography: {
      heading: pairing.heading,
      body: pairing.body,
      baseSize,
      scale: Object.fromEntries(
        ["xs", "sm", "base", "lg", "xl", "2xl", "3xl"].map((name, index) => [
          name,
          `${scale[index].size}px`,
        ]),
      ),
    },
    spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 40, "2xl": 64 },
    radius: { sm: 4, md: 8, lg: 16, full: 9999 },
  };

  const cssTokens = `:root {
${palette.map((color, index) => `  --color-${index + 1}: ${color};`).join("\n")}
  --gradient: linear-gradient(${angle}deg, ${gradientStart}, ${gradientEnd});
  --font-heading: ${pairing.heading};
  --font-body: ${pairing.body};
  --text-base: ${baseSize}px;
${scale.map((item, index) => `  --text-${["xs", "sm", "base", "lg", "xl", "2xl", "3xl"][index]}: ${item.size}px;`).join("\n")}
}`;

  const tailwindTokens = `export default {
  theme: {
    extend: {
      colors: {
${palette.map((color, index) => `        brand${index + 1}: "${color}",`).join("\n")}
      },
      backgroundImage: {
        brand: "linear-gradient(${angle}deg, ${gradientStart}, ${gradientEnd})",
      },
      fontFamily: {
        heading: [${pairing.heading
          .split(",")
          .map((value) => `"${value.trim().replace(/^"|"$/g, "")}"`)
          .join(", ")}],
        body: [${pairing.body
          .split(",")
          .map((value) => `"${value.trim().replace(/^"|"$/g, "")}"`)
          .join(", ")}],
      },
    },
  },
};`;

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <StudioPanel eyebrow="Palette" title="Generate colours">
        <label className="block text-[10px] font-medium text-ink/70">
          Base colour
          <div className="mt-1 flex gap-1.5">
            <input
              type="color"
              value={base}
              onChange={(event) => regenerate(event.target.value)}
              className="h-8 w-10 rounded border border-line bg-card"
            />
            <input
              value={base}
              onChange={(event) => regenerate(event.target.value)}
              className="h-8 min-w-0 flex-1 rounded-lg border border-line bg-card px-2 font-mono text-[11px] uppercase outline-none"
            />
          </div>
        </label>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {PALETTE_MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => regenerate(base, item.id)}
              className={
                "rounded-lg border px-2 py-1.5 text-[10px] transition " +
                (mode === item.id
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-card text-muted hover:text-ink")
              }
            >
              {item.name}
            </button>
          ))}
        </div>
      </StudioPanel>

      <StudioPanel eyebrow="Gradient" title="Background">
        <div
          className="h-16 rounded-xl border border-line"
          style={{ background: gradient }}
        />
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Angle · {angle}°
          <input
            type="range"
            min={0}
            max={360}
            value={angle}
            onChange={(event) => setAngle(Number(event.target.value))}
            className="mt-1 w-full"
          />
        </label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <label className="block text-[10px] font-medium text-ink/70">
            From
            <input
              type="color"
              value={gradientStart}
              onChange={(event) => setGradientStart(event.target.value)}
              className="mt-1 h-8 w-full rounded border border-line bg-card"
            />
          </label>
          <label className="block text-[10px] font-medium text-ink/70">
            To
            <input
              type="color"
              value={gradientEnd}
              onChange={(event) => setGradientEnd(event.target.value)}
              className="mt-1 h-8 w-full rounded border border-line bg-card"
            />
          </label>
        </div>
        <button
          type="button"
          onClick={() => {
            setGradientStart(palette[0]);
            setGradientEnd(palette[3] ?? palette[4]);
          }}
          className="mt-2 inline-flex h-7 items-center gap-1 rounded-md border border-line bg-card px-2 text-[10px] text-muted hover:text-ink"
        >
          <Palette className="h-3 w-3" /> Use palette
        </button>
      </StudioPanel>

      <StudioPanel eyebrow="Typography" title="Pairing">
        <label className="block text-[10px] font-medium text-ink/70">
          Pair
          <select
            value={pairingId}
            onChange={(event) => setPairingId(event.target.value)}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            {PAIRINGS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Base size · {baseSize}px
          <input
            type="range"
            min={12}
            max={24}
            value={baseSize}
            onChange={(event) => setBaseSize(Number(event.target.value))}
            className="mt-1 w-full"
          />
        </label>
      </StudioPanel>

      <StudioPanel eyebrow="Contrast" title="Accessibility">
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-[10px] font-medium text-ink/70">
            Text
            <input
              type="color"
              value={fg}
              onChange={(event) => setFg(event.target.value)}
              className="mt-1 h-8 w-full rounded border border-line bg-card"
            />
          </label>
          <label className="block text-[10px] font-medium text-ink/70">
            Background
            <input
              type="color"
              value={bg}
              onChange={(event) => setBg(event.target.value)}
              className="mt-1 h-8 w-full rounded border border-line bg-card"
            />
          </label>
        </div>
        <div className="mt-2 rounded-lg border border-line bg-paper/40 p-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[12px] font-medium">
              {ratio.toFixed(2)}:1
            </span>
            <span
              className={
                "rounded-full px-2 py-0.5 font-mono text-[8px] " +
                (ratio >= 7
                  ? "bg-lime/70 text-ink"
                  : ratio >= 4.5
                    ? "bg-sand text-ink"
                    : "bg-coral/15 text-coral")
              }
            >
              {ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "Fail"}
            </span>
          </div>
          <p className="mt-1 text-[9px] text-muted">
            Normal text needs 4.5:1 for AA and 7:1 for AAA.
          </p>
        </div>
      </StudioPanel>

      <StudioPanel eyebrow="Export" title="Design tokens">
        <div className="grid gap-2">
          <button
            type="button"
            onClick={() => void copy(cssTokens, "CSS")}
            className="inline-flex h-8 items-center justify-between rounded-lg border border-line bg-card px-3 text-[10px] text-muted hover:text-ink"
          >
            <span className="inline-flex items-center gap-1.5">
              {copied === "CSS" ? (
                <Check className="h-3 w-3" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              Copy CSS variables
            </span>
          </button>
          <button
            type="button"
            onClick={() => void copy(tailwindTokens, "Tailwind")}
            className="inline-flex h-8 items-center justify-between rounded-lg border border-line bg-card px-3 text-[10px] text-muted hover:text-ink"
          >
            <span className="inline-flex items-center gap-1.5">
              <Copy className="h-3 w-3" /> Copy Tailwind theme
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                new Blob([JSON.stringify(tokens, null, 2)], {
                  type: "application/json",
                }),
                "design-tokens.json",
              )
            }
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft"
          >
            <Download className="h-3 w-3 text-lime" /> Download JSON
          </button>
        </div>
        {(notice || "") && (
          <p className="mt-2 text-[10px] text-muted">{notice}</p>
        )}
      </StudioPanel>
    </div>
  );

  const stage = (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
        <span className="font-mono text-[10px] text-muted">
          {pairing.name} · {palette.length} colours · {baseSize}px base
        </span>
        <span className="font-mono text-[9px] text-muted">
          {ratio.toFixed(2)}:1 contrast
        </span>
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-auto p-3">
        <div
          className="rounded-2xl border border-ink/10 p-5"
          style={{ background: gradient }}
        >
          <p
            className="text-[10px] font-medium uppercase tracking-[0.18em]"
            style={{ color: isLight(gradientStart) ? "#1c1813" : "#fbf8f3" }}
          >
            utils design system
          </p>
          <h2
            className="mt-3 max-w-xl text-4xl leading-none tracking-[-0.04em]"
            style={{
              fontFamily: pairing.heading,
              color: isLight(gradientStart) ? "#1c1813" : "#fbf8f3",
            }}
          >
            Small tools, a coherent look.
          </h2>
          <p
            className="mt-3 max-w-md text-sm leading-relaxed"
            style={{
              fontFamily: pairing.body,
              color: isLight(gradientStart)
                ? "rgba(28,24,19,0.7)"
                : "rgba(251,248,243,0.72)",
            }}
          >
            Use the palette, gradient and type scale below as a starting point
            for a product, deck or landing page.
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-5">
          {palette.map((color, index) => (
            <button
              key={`${color}-${index}`}
              type="button"
              onClick={() => void copy(color, `Colour ${index + 1}`)}
              className="group overflow-hidden rounded-xl border border-ink/10 bg-card text-left"
            >
              <span className="block h-20" style={{ background: color }} />
              <span className="flex items-center justify-between px-2 py-1.5 font-mono text-[9px] text-muted">
                {color}
                {copied === `Colour ${index + 1}` ? (
                  <Check className="h-3 w-3 text-lime-deep" />
                ) : (
                  <Copy className="h-3 w-3 opacity-0 group-hover:opacity-60" />
                )}
              </span>
            </button>
          ))}
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          <div className="rounded-2xl border border-ink/10 bg-card p-4">
            <p className="mono-label text-muted/70">Type scale</p>
            <div className="mt-2 space-y-1.5">
              {scale.map((item, index) => (
                <div key={item.factor} className="flex items-baseline gap-2">
                  <span className="w-8 shrink-0 font-mono text-[8px] text-muted/60">
                    {["xs", "sm", "base", "lg", "xl", "2xl", "3xl"][index]}
                  </span>
                  <span
                    className="truncate leading-tight"
                    style={{
                      fontFamily: pairing.heading,
                      fontSize: item.size,
                      fontWeight: index > 4 ? 600 : 500,
                    }}
                  >
                    Aa — Small jobs
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div
              className="rounded-2xl border border-ink/10 p-4"
              style={{ background: bg, color: fg }}
            >
              <p className="mono-label opacity-60">Contrast preview</p>
              <p
                className="mt-2 text-lg"
                style={{ fontFamily: pairing.heading }}
              >
                Readable by design.
              </p>
              <p
                className="mt-1 text-[11px] leading-relaxed opacity-80"
                style={{ fontFamily: pairing.body }}
              >
                Body text at 11px. Normal text needs 4.5:1 for WCAG AA and 7:1
                for AAA.
              </p>
              <p className="mt-2 font-mono text-[9px] opacity-60">
                {fg} on {bg} · {ratio.toFixed(2)}:1
              </p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-card p-4">
              <p className="mono-label text-muted/70">Pairing note</p>
              <p
                className="mt-2 text-xl"
                style={{ fontFamily: pairing.heading }}
              >
                {pairing.name}
              </p>
              <p
                className="mt-1 text-[11px] leading-relaxed text-muted"
                style={{ fontFamily: pairing.body }}
              >
                {pairing.note}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">Palette</span>
      </div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
        {PALETTE_MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => regenerate(base, item.id)}
            className={
              "w-full rounded-lg border px-2 py-2 text-left text-[10px] transition " +
              (mode === item.id
                ? "border-ink bg-ink text-paper"
                : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink")
            }
          >
            {item.name}
          </button>
        ))}
        <div className="pt-2">
          <p className="mono-label px-1 pb-1 text-[8px] text-muted/50">
            Pairings
          </p>
          {PAIRINGS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPairingId(item.id)}
              className={
                "mt-1 w-full rounded-lg border px-2 py-1.5 text-left transition " +
                (pairingId === item.id
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-card text-muted hover:text-ink")
              }
            >
              <span className="block text-[10px]">{item.name}</span>
              <span
                className="mt-0.5 block truncate text-[9px] opacity-60"
                style={{ fontFamily: item.heading }}
              >
                Aa Small jobs
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <StudioShell
      label="Design studio"
      hint="Build palettes, gradients, type scales and tokens — locally."
      variant={variant}
      asset={{
        name: `${pairing.name} system`,
        detail: `${palette.length} colours · ${baseSize}px base`,
      }}
      exportConfig={{
        title: "Export design tokens",
        description: "Choose CSS variables, a Tailwind theme or JSON.",
        formats: [
          { id: "css", label: "CSS", detail: "Variables" },
          { id: "tailwind", label: "Tailwind", detail: "Theme config" },
          { id: "json", label: "JSON", detail: "Tokens" },
        ],
        defaultFormat: "css",
      }}
      onExport={exportWithOptions}
      onClear={() => {
        regenerate("#c2410c", "analogous");
        setPairingId("editorial");
        setBaseSize(16);
        setAngle(135);
        setFg("#1c1813");
        setBg("#fbf8f3");
        setNotice("");
      }}
      rail={rail}
      stage={stage}
      inspector={inspector}
    />
  );
}

import { RIBBON_DESIGNS } from "./ribbon-designs";
export type BackgroundPreset = {
  id: string;
  name: string;
  kind: "wallpaper" | "gradient";
  colors: [string, string, string, string];
  variant: number;
  design?: number;
};
const wallpapers: [string, string, [string, string, string, string]][] = [
  ["spectrum", "Spectrum", ["#c7e8ff", "#c8c0ff", "#ffa8ce", "#ffe0ab"]],
  ["ember", "Ember", ["#ffe0e8", "#ffb7cb", "#ffb394", "#ffe6b4"]],
  ["tidal", "Tidal", ["#c8f6ff", "#8edfe9", "#98ebd6", "#e2ffd0"]],
  ["ribbon", "Ribbon", ["#ded3ff", "#d2b0fa", "#f3b3dd", "#ffe1ec"]],
  ["dusk", "Dusk", ["#e0e4ff", "#becffa", "#e8c4f5", "#ffe0d2"]],
  ["citrus", "Citrus", ["#ddf3c4", "#b4df9c", "#dcf29b", "#fff3b0"]],
  ["cobalt", "Cobalt", ["#d5eeff", "#a8d7ff", "#8cc8fa", "#dcf7ff"]],
  ["rose", "Rose", ["#ffe1ef", "#f8b9dc", "#f5abd0", "#ffdfdf"]],
  ["lagoon", "Lagoon", ["#d5fff7", "#a0eee4", "#7cdfce", "#e6ffd4"]],
  ["orchid", "Orchid", ["#ecddff", "#d9b9ff", "#cba5f9", "#f5ddff"]],
  ["solar", "Solar", ["#ffe8c5", "#ffd090", "#ffb596", "#fff3c5"]],
  ["glacier", "Glacier", ["#d9f3ff", "#c0e7fa", "#c3f2ee", "#f0fff9"]],
];
const extra: typeof wallpapers = [
  ["prism", "Prism", ["#e4d8ff", "#cfbcff", "#edb7f7", "#ffdbef"]],
  ["northern", "Northern lights", ["#c5fff2", "#8de9dd", "#9af5cf", "#e2ffd5"]],
  ["velvet", "Velvet", ["#efdcff", "#dfb9f4", "#efb7ea", "#ffe3f4"]],
  ["sahara", "Sahara", ["#ffead1", "#fbd0b7", "#f7bda7", "#fff3d3"]],
  ["electric", "Electric", ["#c7edff", "#a0d9ff", "#9edff4", "#d9fbff"]],
  ["jade", "Jade", ["#d4ffed", "#aeefd5", "#98ddc4", "#e6ffd9"]],
  ["pearl", "Pearl", ["#eeeaff", "#ded9fb", "#f3e4ff", "#fff0f6"]],
  ["terracotta", "Terracotta", ["#ffe4d7", "#f7c1ad", "#f6c9ac", "#fff0d4"]],
  ["nightfall", "Nightfall", ["#d4e8ff", "#b4d1f5", "#b8daf6", "#def9ff"]],
  ["marigold", "Marigold", ["#fff2c4", "#ffe394", "#ffd3a2", "#fff9d7"]],
  ["boreal", "Boreal", ["#cffbf6", "#a0e9e0", "#91dcd4", "#dcfff5"]],
  ["lilac-mist", "Lilac mist", ["#f1e2ff", "#dfc9f7", "#e9d8fb", "#fff0fa"]],
  ["blue-hour", "Blue hour", ["#d7e8ff", "#b5d4fa", "#c4e4ff", "#f1f8ff"]],
  ["papaya", "Papaya", ["#ffe2d6", "#ffc1b2", "#ffb8b1", "#ffe8bd"]],
  ["ultraviolet", "Ultraviolet", ["#e8ddff", "#cdb8ff", "#ddc5ff", "#f5e6ff"]],
  ["moss", "Moss", ["#e4f7ce", "#c8e9b2", "#b9e0c0", "#f2fbd7"]],
  ["frost", "Frost", ["#e1f5ff", "#bfe6f5", "#d0f5f2", "#f5ffff"]],
  ["flamingo", "Flamingo", ["#ffe0f1", "#f9badb", "#ffb6d1", "#ffe5e8"]],
  ["oasis", "Oasis", ["#cdf8ff", "#a3e9ef", "#b2f1e1", "#edffdc"]],
  ["copper", "Copper", ["#ffeadc", "#f7cfbb", "#f4d4c9", "#fff3e0"]],
];
const studioWallpapers: [string, string, [string, string, string, string]][] = [
  ["obsidian", "Cobalt silk", ["#0f172a", "#1e3a8a", "#38bdf8", "#818cf8"]],
  [
    "midnight-ember",
    "Sunset coral",
    ["#3b0764", "#be185d", "#fb7185", "#fdba74"],
  ],
  [
    "carbon-sage",
    "Emerald glass",
    ["#022c22", "#065f46", "#34d399", "#a7f3d0"],
  ],
  ["velvet-noir", "Violet aura", ["#1e1b4b", "#5b21b6", "#c084fc", "#f472b6"]],
  ["slate-ocean", "Pacific glow", ["#082f49", "#0369a1", "#22d3ee", "#bae6fd"]],
  ["espresso", "Amber gold", ["#451a03", "#9a3412", "#f59e0b", "#fef08a"]],
  ["nordic-dusk", "Indigo mist", ["#1e1b4b", "#3730a3", "#60a5fa", "#e0e7ff"]],
  ["forest-mist", "Mint studio", ["#d1fae5", "#6ee7b7", "#34d399", "#ecfdf5"]],
  [
    "terracotta-clay",
    "Peach bloom",
    ["#fff1f2", "#fecdd3", "#fda4af", "#fed7aa"],
  ],
  ["rose-noir", "Berry satin", ["#4c0519", "#9d174d", "#f43f5e", "#fbcfe8"]],
  ["graphite", "Titanium", ["#18181b", "#27272a", "#52525b", "#d4d4d8"]],
  [
    "warm-paper",
    "Warm alabaster",
    ["#faf6f0", "#f3e8d8", "#e8d5bd", "#fffdf9"],
  ],
];
export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  ...studioWallpapers.map(([id, name, colors]) => ({
    id,
    name,
    colors,
    kind: "wallpaper" as const,
    variant: 4,
  })),
  ...[...wallpapers, ...extra].map(([id, name, colors], i) => ({
    id,
    name: i % 4 === 0 ? RIBBON_DESIGNS[Math.floor(i / 4)].name : name,
    colors,
    design: Math.floor(i / 4),
    kind: "wallpaper" as const,
    variant: i % 4,
  })),
  ...RIBBON_DESIGNS.slice(8).map((design, i) => ({
    id: `ribbon-${String(i + 9).padStart(2, "0")}`,
    name: design.name,
    kind: "wallpaper" as const,
    variant: 0,
    design: i + 8,
    colors: [...wallpapers, ...extra][(i * 3 + 1) % 32][2],
  })),
  ...studioWallpapers.slice(0, 6).map(([id, name, colors]) => ({
    id: `gradient-${id}`,
    name: `${name} gradient`,
    colors,
    kind: "gradient" as const,
    variant: 0,
  })),
  ...[...wallpapers, ...extra].slice(0, 12).map(([id, name, colors]) => ({
    id: `gradient-${id}`,
    name: `${name} gradient`,
    colors,
    kind: "gradient" as const,
    variant: 0,
  })),
];
export const findBackgroundPreset = (id: string) =>
  BACKGROUND_PRESETS.find((p) => p.id === id);
export const backgroundFamily = (p: BackgroundPreset) =>
  p.kind === "gradient"
    ? "Gradients"
    : ["Ribbons", "Aurora", "Mesh", "Landscape", "Studio"][p.variant];
type Layer =
  | {
      type: "path";
      d: string;
      a: string;
      b: string;
      opacity?: number;
      gradient?: [number, number, number, number];
      highlight?: boolean;
    }
  | {
      type: "glow";
      x: number;
      y: number;
      rx: number;
      ry: number;
      angle: number;
      color: string;
      opacity: number;
    };
function layers(p: BackgroundPreset): Layer[] {
  if (p.kind === "gradient") return [];
  const c = p.colors;
  if (p.variant === 0) {
    const design = RIBBON_DESIGNS[p.design ?? 0];
    return design.paths.map((d, i) => ({
      type: "path" as const,
      d,
      a: c[(i + 1) % 4],
      b: c[(i + 2) % 4],
      gradient: [
        i % 2 ? 900 : 100,
        i * 120,
        i % 2 ? 100 : 900,
        700 - i * 80,
      ] as [number, number, number, number],
      highlight: true,
    }));
  }
  if (p.variant === 1)
    return Array.from({ length: 3 }, (_, i) => ({
      type: "glow" as const,
      x: 120 + i * 380,
      y: 260 + (i % 2) * 170,
      rx: 155 + i * 18,
      ry: 550,
      angle: -0.5 + i * 0.13,
      color: c[1 + i],
      opacity: 0.95,
    }));
  if (p.variant === 2)
    return [
      {
        type: "glow",
        x: 50,
        y: 20,
        rx: 800,
        ry: 650,
        angle: 0,
        color: c[1],
        opacity: 1,
      },
      {
        type: "glow",
        x: 970,
        y: 90,
        rx: 750,
        ry: 670,
        angle: 0,
        color: c[2],
        opacity: 1,
      },
      {
        type: "glow",
        x: 600,
        y: 740,
        rx: 720,
        ry: 680,
        angle: 0,
        color: c[3],
        opacity: 1,
      },
      {
        type: "glow",
        x: 120,
        y: 610,
        rx: 450,
        ry: 440,
        angle: 0,
        color: c[2],
        opacity: 0.65,
      },
    ];
  if (p.variant === 4)
    return [
      {
        type: "glow",
        x: 160,
        y: 120,
        rx: 680,
        ry: 520,
        angle: -0.22,
        color: c[2],
        opacity: 0.65,
      },
      {
        type: "glow",
        x: 860,
        y: 590,
        rx: 720,
        ry: 540,
        angle: 0.18,
        color: c[3],
        opacity: 0.6,
      },
      {
        type: "path",
        d: "M-60 440 C220 260 480 560 760 320 C900 200 1010 240 1060 210 L1060 760 L-60 760Z",
        a: c[1],
        b: c[2],
        gradient: [0, 260, 1000, 720],
        opacity: 0.55,
        highlight: true,
      },
      {
        type: "path",
        d: "M-60 560 C260 400 540 660 820 440 C930 350 1010 380 1060 350 L1060 760 L-60 760Z",
        a: c[2],
        b: c[3],
        gradient: [120, 420, 980, 720],
        opacity: 0.42,
        highlight: true,
      },
    ];
  return [
    {
      type: "glow",
      x: 720,
      y: 180,
      rx: 360,
      ry: 350,
      angle: 0,
      color: c[3],
      opacity: 0.85,
    },
    ...Array.from({ length: 5 }, (_, i) => ({
      type: "path" as const,
      d: `M-50 ${390 + i * 70} Q120 ${190 + i * 75} 300 ${360 + i * 55} T620 ${330 + i * 80} T1050 ${280 + i * 75} L1050 750 L-50 750Z`,
      a: c[Math.max(0, 3 - (i % 4))],
      b: c[Math.max(0, 2 - (i % 3))],
    })),
  ];
}
const cssCache = new Map<string, string>();
export function backgroundPresetCss(id: string): string {
  const cached = cssCache.get(id);
  if (cached) return cached;
  const p = findBackgroundPreset(id);
  if (!p) return "none";
  const ops = layers(p);
  const linear = (
    id: string,
    a: string,
    b: string,
    coords = [0, 0, 1000, 700],
  ) =>
    `<linearGradient id="${id}" x1="${coords[0]}" y1="${coords[1]}" x2="${coords[2]}" y2="${coords[3]}" gradientUnits="userSpaceOnUse"><stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>`;
  const defs =
    `<linearGradient id="base" x1="0" y1="0" x2="1000" y2="700" gradientUnits="userSpaceOnUse">${p.colors.map((color, i) => `<stop offset="${i / 3}" stop-color="${color}"/>`).join("")}</linearGradient>` +
    ops
      .map((op, i) =>
        op.type === "path"
          ? linear(`g${i}`, op.a, op.b, op.gradient)
          : `<radialGradient id="g${i}"><stop stop-color="${op.color}"/><stop offset="1" stop-color="${op.color}" stop-opacity="0"/></radialGradient>`,
      )
      .join("");
  const body = ops
    .map((op, i) =>
      op.type === "path"
        ? `<path d="${op.d}" fill="url(#g${i})" ${op.highlight ? 'stroke="white" stroke-opacity=".4" stroke-width="1.5"' : ""}/>`
        : `<ellipse cx="${op.x}" cy="${op.y}" rx="${op.rx}" ry="${op.ry}" fill="url(#g${i})" opacity="${op.opacity}" transform="rotate(${(op.angle * 180) / Math.PI} ${op.x} ${op.y})"/>`,
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" preserveAspectRatio="none"><defs>${defs}</defs><rect width="1000" height="700" fill="url(#base)"/>${body}</svg>`;
  const value = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  cssCache.set(id, value);
  return value;
}
export function paintBackgroundPreset(
  ctx: CanvasRenderingContext2D,
  id: string,
  w: number,
  h: number,
) {
  const p = findBackgroundPreset(id);
  if (!p) return false;
  ctx.save();
  ctx.scale(w / 1000, h / 700);
  const gradient = (
    a: string,
    b: string,
    coords: [number, number, number, number] = [0, 0, 1000, 700],
  ) => {
    const g = ctx.createLinearGradient(...coords);
    g.addColorStop(0, a);
    g.addColorStop(0.45, b);
    g.addColorStop(1, a);
    return g;
  };
  const base = ctx.createLinearGradient(0, 0, 1000, 700);
  p.colors.forEach((color, i) => base.addColorStop(i / 3, color));
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1000, 700);
  for (const op of layers(p)) {
    if (op.type === "path") {
      ctx.fillStyle = gradient(op.a, op.b, op.gradient);
      const path = new Path2D(op.d);
      ctx.fill(path);
      if (op.highlight) {
        ctx.strokeStyle = "rgba(255,255,255,.4)";
        ctx.lineWidth = 1.5;
        ctx.stroke(path);
      }
    } else {
      ctx.save();
      ctx.translate(op.x, op.y);
      ctx.rotate(op.angle);
      ctx.scale(op.rx, op.ry);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, op.color);
      g.addColorStop(1, op.color + "00");
      ctx.globalAlpha = op.opacity;
      ctx.fillStyle = g;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
  }
  ctx.restore();
  return true;
}

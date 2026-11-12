import type { Field } from "./forms";
import { clamp, toNumber } from "../utils";

type Options = Record<string, string | number | boolean | undefined>;
export type ColorOutput = { text: string; meta?: string };

export const colorFields: Record<string, Field[]> = {
  picker: [
    {
      key: "color",
      label: "Colour",
      type: "color",
      defaultValue: "#c6f24e",
      full: true,
    },
  ],
  "hex-to-rgb": [
    {
      key: "color",
      label: "HEX colour",
      type: "color",
      defaultValue: "#c6f24e",
    },
  ],
  "rgb-to-hex": [
    {
      key: "r",
      label: "Red",
      type: "number",
      defaultValue: 198,
      min: 0,
      max: 255,
    },
    {
      key: "g",
      label: "Green",
      type: "number",
      defaultValue: 242,
      min: 0,
      max: 255,
    },
    {
      key: "b",
      label: "Blue",
      type: "number",
      defaultValue: 78,
      min: 0,
      max: 255,
    },
  ],
  "hex-to-hsl": [
    {
      key: "color",
      label: "HEX colour",
      type: "color",
      defaultValue: "#c6f24e",
    },
  ],
  "hsl-to-hex": [
    {
      key: "h",
      label: "Hue",
      type: "number",
      defaultValue: 76,
      min: 0,
      max: 360,
      suffix: "°",
    },
    {
      key: "s",
      label: "Saturation",
      type: "number",
      defaultValue: 86,
      min: 0,
      max: 100,
      suffix: "%",
    },
    {
      key: "l",
      label: "Lightness",
      type: "number",
      defaultValue: 63,
      min: 0,
      max: 100,
      suffix: "%",
    },
  ],
  "rgb-to-hsl": [
    {
      key: "r",
      label: "Red",
      type: "number",
      defaultValue: 198,
      min: 0,
      max: 255,
    },
    {
      key: "g",
      label: "Green",
      type: "number",
      defaultValue: 242,
      min: 0,
      max: 255,
    },
    {
      key: "b",
      label: "Blue",
      type: "number",
      defaultValue: 78,
      min: 0,
      max: 255,
    },
  ],
  "hsl-to-rgb": [
    {
      key: "h",
      label: "Hue",
      type: "number",
      defaultValue: 76,
      min: 0,
      max: 360,
      suffix: "°",
    },
    {
      key: "s",
      label: "Saturation",
      type: "number",
      defaultValue: 86,
      min: 0,
      max: 100,
      suffix: "%",
    },
    {
      key: "l",
      label: "Lightness",
      type: "number",
      defaultValue: 63,
      min: 0,
      max: 100,
      suffix: "%",
    },
  ],
  cmyk: [
    {
      key: "color",
      label: "HEX colour",
      type: "color",
      defaultValue: "#c6f24e",
    },
  ],
  contrast: [
    {
      key: "color",
      label: "Foreground",
      type: "color",
      defaultValue: "#12130f",
    },
    {
      key: "background",
      label: "Background",
      type: "color",
      defaultValue: "#c6f24e",
    },
  ],
  palette: [
    {
      key: "color",
      label: "Base colour",
      type: "color",
      defaultValue: "#c6f24e",
    },
    {
      key: "harmony",
      label: "Harmony",
      type: "select",
      defaultValue: "analogous",
      options: [
        { value: "analogous", label: "Analogous" },
        { value: "complementary", label: "Complementary" },
        { value: "triadic", label: "Triadic" },
        { value: "monochrome", label: "Monochrome" },
      ],
    },
  ],
  gradient: [
    { key: "color", label: "From", type: "color", defaultValue: "#c6f24e" },
    { key: "color2", label: "To", type: "color", defaultValue: "#8cd8ff" },
    {
      key: "angle",
      label: "Angle",
      type: "range",
      defaultValue: 135,
      min: 0,
      max: 360,
      step: 1,
      suffix: "°",
    },
    {
      key: "type",
      label: "Type",
      type: "select",
      defaultValue: "linear",
      options: [
        { value: "linear", label: "Linear" },
        { value: "radial", label: "Radial" },
      ],
    },
  ],
  shadow: [
    {
      key: "x",
      label: "X offset",
      type: "number",
      defaultValue: 0,
      min: -100,
      max: 100,
      suffix: "px",
    },
    {
      key: "y",
      label: "Y offset",
      type: "number",
      defaultValue: 24,
      min: -100,
      max: 100,
      suffix: "px",
    },
    {
      key: "blur",
      label: "Blur",
      type: "number",
      defaultValue: 60,
      min: 0,
      max: 200,
      suffix: "px",
    },
    {
      key: "spread",
      label: "Spread",
      type: "number",
      defaultValue: -12,
      min: -100,
      max: 100,
      suffix: "px",
    },
    {
      key: "color",
      label: "Shadow colour",
      type: "color",
      defaultValue: "#12130f",
    },
    {
      key: "opacity",
      label: "Opacity",
      type: "range",
      defaultValue: 0.18,
      min: 0.02,
      max: 1,
      step: 0.01,
    },
  ],
  glass: [
    { key: "color", label: "Tint", type: "color", defaultValue: "#ffffff" },
    {
      key: "opacity",
      label: "Tint opacity",
      type: "range",
      defaultValue: 0.14,
      min: 0.02,
      max: 0.6,
      step: 0.01,
    },
    {
      key: "blur",
      label: "Blur",
      type: "number",
      defaultValue: 18,
      min: 0,
      max: 60,
      suffix: "px",
    },
    {
      key: "radius",
      label: "Radius",
      type: "number",
      defaultValue: 24,
      min: 0,
      max: 80,
      suffix: "px",
    },
  ],
  tints: [
    {
      key: "color",
      label: "Base colour",
      type: "color",
      defaultValue: "#c6f24e",
    },
    {
      key: "steps",
      label: "Steps",
      type: "number",
      defaultValue: 5,
      min: 1,
      max: 10,
    },
  ],
  random: [],
  variables: [
    { key: "color", label: "Primary", type: "color", defaultValue: "#c6f24e" },
    {
      key: "color2",
      label: "Secondary",
      type: "color",
      defaultValue: "#8cd8ff",
    },
    { key: "color3", label: "Accent", type: "color", defaultValue: "#ff8f8f" },
  ],
  "gradient-text": [
    { key: "color", label: "From", type: "color", defaultValue: "#c6f24e" },
    { key: "color2", label: "To", type: "color", defaultValue: "#8cd8ff" },
    {
      key: "angle",
      label: "Angle",
      type: "range",
      defaultValue: 90,
      min: 0,
      max: 360,
      step: 1,
      suffix: "°",
    },
  ],
  radius: [
    {
      key: "tl",
      label: "Top left",
      type: "number",
      defaultValue: 24,
      min: 0,
      max: 200,
      suffix: "px",
    },
    {
      key: "tr",
      label: "Top right",
      type: "number",
      defaultValue: 24,
      min: 0,
      max: 200,
      suffix: "px",
    },
    {
      key: "br",
      label: "Bottom right",
      type: "number",
      defaultValue: 24,
      min: 0,
      max: 200,
      suffix: "px",
    },
    {
      key: "bl",
      label: "Bottom left",
      type: "number",
      defaultValue: 24,
      min: 0,
      max: 200,
      suffix: "px",
    },
  ],
  "text-shadow": [
    {
      key: "x",
      label: "X offset",
      type: "number",
      defaultValue: 0,
      min: -20,
      max: 20,
      suffix: "px",
    },
    {
      key: "y",
      label: "Y offset",
      type: "number",
      defaultValue: 2,
      min: -20,
      max: 20,
      suffix: "px",
    },
    {
      key: "blur",
      label: "Blur",
      type: "number",
      defaultValue: 6,
      min: 0,
      max: 40,
      suffix: "px",
    },
    { key: "color", label: "Colour", type: "color", defaultValue: "#12130f" },
    {
      key: "opacity",
      label: "Opacity",
      type: "range",
      defaultValue: 0.3,
      min: 0.02,
      max: 1,
      step: 0.01,
    },
  ],
  filter: [
    {
      key: "hue",
      label: "Hue rotate",
      type: "range",
      defaultValue: 0,
      min: 0,
      max: 360,
      step: 1,
      suffix: "°",
    },
    {
      key: "saturate",
      label: "Saturation",
      type: "range",
      defaultValue: 1,
      min: 0,
      max: 3,
      step: 0.05,
      suffix: "×",
    },
    {
      key: "brightness",
      label: "Brightness",
      type: "range",
      defaultValue: 1,
      min: 0,
      max: 2,
      step: 0.05,
      suffix: "×",
    },
    {
      key: "contrast",
      label: "Contrast",
      type: "range",
      defaultValue: 1,
      min: 0,
      max: 2,
      step: 0.05,
      suffix: "×",
    },
    {
      key: "blur",
      label: "Blur",
      type: "range",
      defaultValue: 0,
      min: 0,
      max: 20,
      step: 0.5,
      suffix: "px",
    },
  ],
};

export function normalizeHex(value: unknown, fallback = "#c6f24e"): string {
  let hex = String(value ?? fallback).trim();
  if (!hex.startsWith("#")) {
    if (/^[0-9a-f]{3}$/i.test(hex) || /^[0-9a-f]{6}$/i.test(hex))
      hex = `#${hex}`;
    else return fallback;
  }
  if (/^#[0-9a-f]{3}$/i.test(hex))
    hex = `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  return /^#[0-9a-f]{6}$/i.test(hex) ? hex.toLowerCase() : fallback;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const value = normalizeHex(hex).slice(1);
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b]
    .map((value) =>
      Math.round(clamp(value, 0, 255))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

export function rgbToHsl(
  r: number,
  g: number,
  b: number,
): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb(
  h: number,
  s: number,
  l: number,
): { r: number; g: number; b: number } {
  const hue = (((h % 360) + 360) % 360) / 360;
  const sat = clamp(s, 0, 100) / 100;
  const light = clamp(l, 0, 100) / 100;
  if (sat === 0) {
    const value = Math.round(light * 255);
    return { r: value, g: value, b: value };
  }
  const q = light < 0.5 ? light * (1 + sat) : light + sat - light * sat;
  const p = 2 * light - q;
  const convert = (t: number) => {
    let temp = t;
    if (temp < 0) temp += 1;
    if (temp > 1) temp -= 1;
    if (temp < 1 / 6) return p + (q - p) * 6 * temp;
    if (temp < 1 / 2) return q;
    if (temp < 2 / 3) return p + (q - p) * (2 / 3 - temp) * 6;
    return p;
  };
  return {
    r: Math.round(convert(hue + 1 / 3) * 255),
    g: Math.round(convert(hue) * 255),
    b: Math.round(convert(hue - 1 / 3) * 255),
  };
}

export function hexToHsl(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHsl(r, g, b);
}

export function hslToHex(h: number, s: number, l: number): string {
  const { r, g, b } = hslToRgb(h, s, l);
  return rgbToHex(r, g, b);
}

function toCmyk(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round(((1 - rn - k) / (1 - k)) * 100),
    m: Math.round(((1 - gn - k) / (1 - k)) * 100),
    y: Math.round(((1 - bn - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  };
}

export function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const values = [r, g, b].map((value) => {
    const channel = value / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
}

export function contrastRatio(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function mix(hex: string, target: string, amount: number): string {
  const a = hexToRgb(hex);
  const b = hexToRgb(target);
  return rgbToHex(
    a.r + (b.r - a.r) * amount,
    a.g + (b.g - a.g) * amount,
    a.b + (b.b - a.b) * amount,
  );
}

export function paletteFrom(base: string, harmony: string): string[] {
  const { h, s, l } = hexToHsl(base);
  if (harmony === "complementary")
    return [
      base,
      hslToHex(h + 180, s, l),
      hslToHex(h + 30, s, l),
      hslToHex(h + 210, s, l),
      hslToHex(h, Math.max(20, s - 30), Math.min(90, l + 20)),
    ];
  if (harmony === "triadic")
    return [
      base,
      hslToHex(h + 120, s, l),
      hslToHex(h + 240, s, l),
      hslToHex(h + 120, Math.max(30, s - 20), Math.min(90, l + 15)),
      hslToHex(h + 240, Math.max(30, s - 20), Math.max(20, l - 15)),
    ];
  if (harmony === "monochrome")
    return [
      hslToHex(h, s, Math.max(10, l - 28)),
      hslToHex(h, s, Math.max(18, l - 14)),
      base,
      hslToHex(h, s, Math.min(88, l + 14)),
      hslToHex(h, s, Math.min(96, l + 28)),
    ];
  return [
    hslToHex(h - 30, s, l),
    hslToHex(h - 15, s, l),
    base,
    hslToHex(h + 15, s, l),
    hslToHex(h + 30, s, l),
  ];
}

function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export async function processColor(
  op: string,
  options: Options = {},
): Promise<ColorOutput> {
  const color = normalizeHex(options.color);
  const color2 = normalizeHex(options.color2, "#8cd8ff");

  if (op === "hex-to-rgb") {
    const { r, g, b } = hexToRgb(color);
    return {
      text: `HEX: ${color}\nRGB: rgb(${r}, ${g}, ${b})\nCSS: rgb(${r} ${g} ${b})\nR: ${r}\nG: ${g}\nB: ${b}`,
    };
  }
  if (op === "rgb-to-hex") {
    const r = clamp(toNumber(options.r, 198), 0, 255);
    const g = clamp(toNumber(options.g, 242), 0, 255);
    const b = clamp(toNumber(options.b, 78), 0, 255);
    return { text: `RGB: rgb(${r}, ${g}, ${b})\nHEX: ${rgbToHex(r, g, b)}` };
  }
  if (op === "hex-to-hsl") {
    const { h, s, l } = hexToHsl(color);
    return {
      text: `HEX: ${color}\nHSL: hsl(${h}, ${s}%, ${l}%)\nCSS: hsl(${h} ${s}% ${l}%)\nH: ${h}°\nS: ${s}%\nL: ${l}%`,
    };
  }
  if (op === "hsl-to-hex") {
    const h = toNumber(options.h, 76);
    const s = clamp(toNumber(options.s, 86), 0, 100);
    const l = clamp(toNumber(options.l, 63), 0, 100);
    return { text: `HSL: hsl(${h}, ${s}%, ${l}%)\nHEX: ${hslToHex(h, s, l)}` };
  }
  if (op === "rgb-to-hsl") {
    const r = clamp(toNumber(options.r, 198), 0, 255);
    const g = clamp(toNumber(options.g, 242), 0, 255);
    const b = clamp(toNumber(options.b, 78), 0, 255);
    const { h, s, l } = rgbToHsl(r, g, b);
    return {
      text: `RGB: rgb(${r}, ${g}, ${b})\nHSL: hsl(${h}, ${s}%, ${l}%)\nHEX: ${rgbToHex(r, g, b)}`,
    };
  }
  if (op === "hsl-to-rgb") {
    const h = toNumber(options.h, 76);
    const s = clamp(toNumber(options.s, 86), 0, 100);
    const l = clamp(toNumber(options.l, 63), 0, 100);
    const { r, g, b } = hslToRgb(h, s, l);
    return {
      text: `HSL: hsl(${h}, ${s}%, ${l}%)\nRGB: rgb(${r}, ${g}, ${b})\nHEX: ${rgbToHex(r, g, b)}`,
    };
  }
  if (op === "cmyk") {
    const cmyk = toCmyk(color);
    return {
      text: `HEX: ${color}\nCMYK: cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)\nC: ${cmyk.c}%\nM: ${cmyk.m}%\nY: ${cmyk.y}%\nK: ${cmyk.k}%\n\nNote: CMYK values are an approximation for screen preview, not a colour-managed print conversion.`,
    };
  }
  if (op === "contrast") {
    const background = normalizeHex(options.background, "#c6f24e");
    const ratio = contrastRatio(color, background);
    return {
      text: `Foreground: ${color}\nBackground: ${background}\nContrast ratio: ${ratio.toFixed(2)}:1\n\nWCAG AA (normal text): ${ratio >= 4.5 ? "Pass" : "Fail"}\nWCAG AA (large text): ${ratio >= 3 ? "Pass" : "Fail"}\nWCAG AAA (normal text): ${ratio >= 7 ? "Pass" : "Fail"}\nWCAG AAA (large text): ${ratio >= 4.5 ? "Pass" : "Fail"}\n\n${ratio >= 7 ? "Excellent contrast." : ratio >= 4.5 ? "Good for body text." : ratio >= 3 ? "Use only for large text or UI elements." : "Too low for readable text."}`,
    };
  }
  if (op === "palette") {
    const harmony = String(options.harmony ?? "analogous");
    const palette = paletteFrom(color, harmony);
    return {
      text: `${harmony.toUpperCase()} PALETTE\n\n${palette.map((item, index) => `${String(index + 1).padStart(2, "0")}  ${item}`).join("\n")}\n\nCSS variables:\n${palette.map((item, index) => `  --color-${index + 1}: ${item};`).join("\n")}`,
    };
  }
  if (op === "gradient") {
    const angle = toNumber(options.angle, 135);
    const type = String(options.type ?? "linear");
    const css =
      type === "radial"
        ? `background: radial-gradient(circle at 50% 50%, ${color}, ${color2});`
        : `background: linear-gradient(${angle}deg, ${color}, ${color2});`;
    return { text: css };
  }
  if (op === "shadow") {
    const x = toNumber(options.x, 0);
    const y = toNumber(options.y, 24);
    const blur = toNumber(options.blur, 60);
    const spread = toNumber(options.spread, -12);
    const opacity = clamp(toNumber(options.opacity, 0.18), 0, 1);
    return {
      text: `box-shadow: ${x}px ${y}px ${blur}px ${spread}px ${rgba(color, opacity)};`,
    };
  }
  if (op === "glass") {
    const opacity = clamp(toNumber(options.opacity, 0.14), 0, 1);
    const blur = toNumber(options.blur, 18);
    const radius = toNumber(options.radius, 24);
    return {
      text: `background: ${rgba(color, opacity)};\nbackdrop-filter: blur(${blur}px);\n-webkit-backdrop-filter: blur(${blur}px);\nborder: 1px solid rgba(255, 255, 255, 0.24);\nborder-radius: ${radius}px;\nbox-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);`,
    };
  }
  if (op === "tints") {
    const steps = clamp(toNumber(options.steps, 5), 1, 10);
    const tints = Array.from({ length: steps }, (_, index) =>
      mix(color, "#ffffff", ((index + 1) / (steps + 1)) * 0.9),
    );
    const shades = Array.from({ length: steps }, (_, index) =>
      mix(color, "#000000", ((index + 1) / (steps + 1)) * 0.8),
    );
    return {
      text: `Tints (lighter)\n${tints.map((item) => item).join("\n")}\n\nBase\n${color}\n\nShades (darker)\n${shades.join("\n")}\n\nCSS:\n${[...tints, color, ...shades].map((item, index) => `  --tone-${(index + 1) * 100}: ${item};`).join("\n")}`,
    };
  }
  if (op === "random") {
    const randomHex = `#${Array.from({ length: 6 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;
    const { r, g, b } = hexToRgb(randomHex);
    const { h, s, l } = hexToHsl(randomHex);
    return {
      text: `HEX: ${randomHex}\nRGB: rgb(${r}, ${g}, ${b})\nHSL: hsl(${h}, ${s}%, ${l}%)`,
    };
  }
  if (op === "variables") {
    const accent = normalizeHex(options.color3, "#ff8f8f");
    const palettes = [
      paletteFrom(color, "analogous"),
      paletteFrom(color2, "analogous"),
      paletteFrom(accent, "analogous"),
    ];
    return {
      text: `:root {\n  --color-primary: ${color};\n  --color-secondary: ${color2};\n  --color-accent: ${accent};\n  --color-ink: #12130f;\n  --color-paper: #f5f3ec;\n${palettes
        .flat()
        .map(
          (item, index) =>
            `  --color-${["primary", "secondary", "accent"][Math.floor(index / 5)]}-${(index % 5) + 1}: ${item};`,
        )
        .join("\n")}\n}`,
    };
  }
  if (op === "gradient-text") {
    const angle = toNumber(options.angle, 90);
    return {
      text: `background: linear-gradient(${angle}deg, ${color}, ${color2});\n-webkit-background-clip: text;\nbackground-clip: text;\ncolor: transparent;\n\n/* Fallback */\ncolor: ${color};`,
    };
  }
  if (op === "radius") {
    const tl = toNumber(options.tl, 24);
    const tr = toNumber(options.tr, 24);
    const br = toNumber(options.br, 24);
    const bl = toNumber(options.bl, 24);
    return { text: `border-radius: ${tl}px ${tr}px ${br}px ${bl}px;` };
  }
  if (op === "text-shadow") {
    const x = toNumber(options.x, 0);
    const y = toNumber(options.y, 2);
    const blur = toNumber(options.blur, 6);
    const opacity = clamp(toNumber(options.opacity, 0.3), 0, 1);
    return {
      text: `text-shadow: ${x}px ${y}px ${blur}px ${rgba(color, opacity)};`,
    };
  }
  if (op === "filter") {
    const hue = toNumber(options.hue, 0);
    const saturate = toNumber(options.saturate, 1);
    const brightness = toNumber(options.brightness, 1);
    const contrast = toNumber(options.contrast, 1);
    const blur = toNumber(options.blur, 0);
    return {
      text: `filter: hue-rotate(${hue}deg) saturate(${saturate}) brightness(${brightness}) contrast(${contrast}) blur(${blur}px);`,
    };
  }
  if (op === "picker") {
    const { r, g, b } = hexToRgb(color);
    const { h, s, l } = hexToHsl(color);
    const cmyk = toCmyk(color);
    return {
      text: `HEX: ${color}\nRGB: rgb(${r}, ${g}, ${b})\nHSL: hsl(${h}, ${s}%, ${l}%)\nCMYK: ${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%\n\nCSS: ${color}`,
    };
  }
  return { text: color };
}

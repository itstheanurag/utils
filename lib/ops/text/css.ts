import { toNumber } from "../../utils";
import type { TextOptions, TextOperation } from "./types";

function buildViewport(options: TextOptions, input: string): string {
  return `<meta name="viewport" content="${String(options.content ?? input.trim() ?? "width=device-width, initial-scale=1")}" />`;
}

function buildFlexbox(options: TextOptions): string {
  const direction = String(options.direction ?? "row");
  const justify = String(options.justify ?? "flex-start");
  const align = String(options.align ?? "stretch");
  const gap = String(options.gap ?? "16px");
  const wrap = String(options.wrap ?? "nowrap");
  return `.flex-container {\n  display: flex;\n  flex-direction: ${direction};\n  justify-content: ${justify};\n  align-items: ${align};\n  flex-wrap: ${wrap};\n  gap: ${gap};\n}`;
}

function buildGrid(options: TextOptions): string {
  const columns = String(options.columns ?? "repeat(3, 1fr)");
  const rows = String(options.rows ?? "auto");
  const gap = String(options.gap ?? "16px");
  return `.grid-container {\n  display: grid;\n  grid-template-columns: ${columns};\n  grid-template-rows: ${rows};\n  gap: ${gap};\n}`;
}

function buildButtonCss(options: TextOptions): string {
  const bg = String(options.bg ?? "#12130f");
  const color = String(options.color ?? "#ffffff");
  const radius = String(options.radius ?? "999px");
  return `.button {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 8px;\n  padding: 12px 20px;\n  border: 1px solid transparent;\n  border-radius: ${radius};\n  background: ${bg};\n  color: ${color};\n  font: inherit;\n  font-weight: 600;\n  cursor: pointer;\n  transition: transform 160ms ease, opacity 160ms ease;\n}\n\n.button:hover { opacity: 0.88; }\n.button:active { transform: translateY(1px); }\n.button:focus-visible { outline: 2px solid ${bg}; outline-offset: 3px; }`;
}

function buildPattern(options: TextOptions): string {
  const type = String(options.type ?? "dots");
  const size = String(options.size ?? "20px");
  const color = String(options.color ?? "#12130f");
  if (type === "stripes")
    return `background-image: repeating-linear-gradient(45deg, ${color} 0, ${color} 1px, transparent 1px, transparent ${size});`;
  if (type === "grid")
    return `background-image: linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px);\nbackground-size: ${size} ${size};`;
  return `background-image: radial-gradient(${color} 1px, transparent 1px);\nbackground-size: ${size} ${size};`;
}

function buildCssReset(): string {
  return `*, *::before, *::after { box-sizing: border-box; }\n* { margin: 0; }\nhtml, body { min-height: 100%; }\nbody { line-height: 1.5; -webkit-font-smoothing: antialiased; }\nimg, picture, video, canvas, svg { display: block; max-width: 100%; }\ninput, button, textarea, select { font: inherit; }\np, h1, h2, h3, h4, h5, h6 { overflow-wrap: break-word; }\n@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }`;
}

export const cssOperations = {
  clamp: ({ options }) => {
    const min = String(options.min ?? "16px");
    const max = String(options.max ?? "48px");
    const minVw = String(options.minVw ?? "320px");
    const maxVw = String(options.maxVw ?? "1200px");
    return `font-size: clamp(${min}, calc(${min} + (${parseFloat(max) - parseFloat(min)}) * ((100vw - ${minVw}) / (${parseFloat(maxVw) - parseFloat(minVw)}))), ${max});\n\n/* Adjust the property name as needed. Ensure the min/max values share a unit. */`;
  },
  "px-rem": ({ options, text }) => {
    const root = toNumber(options.root, 16);
    const values = text.match(/-?\d*\.?\d+/g) ?? [];
    if (!values.length) throw new Error("Enter at least one pixel value.");
    return values
      .map(
        (value) =>
          `${value}px = ${(parseFloat(value) / root).toFixed(4).replace(/0+$/, "").replace(/\.$/, "")}rem`,
      )
      .join("\n");
  },
  "rem-px": ({ options, text }) => {
    const root = toNumber(options.root, 16);
    const values = text.match(/-?\d*\.?\d+/g) ?? [];
    if (!values.length) throw new Error("Enter at least one rem value.");
    return values
      .map(
        (value) =>
          `${value}rem = ${(parseFloat(value) * root).toFixed(2).replace(/\.00$/, "")}px`,
      )
      .join("\n");
  },
  viewport: ({ options, text }) => {
    return buildViewport(options, text);
  },
  flexbox: ({ options }) => {
    return buildFlexbox(options);
  },
  grid: ({ options }) => {
    return buildGrid(options);
  },
  "button-css": ({ options }) => {
    return buildButtonCss(options);
  },
  pattern: ({ options }) => {
    return buildPattern(options);
  },
  breakpoints: ({ options }) => {
    return `:root {\n  --breakpoint-sm: ${String(options.sm ?? "640px")};\n  --breakpoint-md: ${String(options.md ?? "768px")};\n  --breakpoint-lg: ${String(options.lg ?? "1024px")};\n  --breakpoint-xl: ${String(options.xl ?? "1280px")};\n  --breakpoint-2xl: ${String(options.xxl ?? "1536px")};\n}\n\n/* Usage */\n@media (min-width: 768px) {\n  /* tablet styles */\n}`;
  },
  "z-index": ({}) => {
    return `:root {\n  --z-below: -1;\n  --z-base: 0;\n  --z-raised: 10;\n  --z-dropdown: 100;\n  --z-sticky: 200;\n  --z-overlay: 300;\n  --z-modal: 400;\n  --z-toast: 500;\n  --z-top: 999;\n}`;
  },
  "css-reset": ({}) => {
    return buildCssReset();
  },
  filter: ({ options }) => {
    const parts = [
      ["blur", String(options.blur ?? "0") + "px"],
      ["brightness", String(options.brightness ?? "1")],
      ["contrast", String(options.contrast ?? "1")],
      ["saturate", String(options.saturate ?? "1")],
      ["grayscale", String(options.grayscale ?? "0")],
      ["sepia", String(options.sepia ?? "0")],
      ["hue-rotate", String(options.hue ?? "0") + "deg"],
      ["invert", String(options.invert ?? "0")],
    ];
    return `filter: ${parts.map(([name, value]) => `${name}(${value})`).join(" ")};`;
  },
  "viewport-convert": ({ text, options }) => {
    const px = toNumber(text, 0);
    const vw = toNumber(options.viewport, 1440);
    return `${px}px = ${((px / vw) * 100).toFixed(2)}vw at a ${vw}px viewport\n${px}px = ${((px / vw) * 100).toFixed(2)}vmin/vmax depends on aspect ratio\n${vw}px viewport width = 100vw`;
  },
  "aspect-ratio": ({ options }) => {
    const width = toNumber(options.width, 16);
    const height = toNumber(options.height, 9);
    const targetWidth = toNumber(options.targetWidth, 0);
    const targetHeight = toNumber(options.targetHeight, 0);
    if (targetWidth)
      return `Height: ${((targetWidth * height) / width).toFixed(2)}`;
    if (targetHeight)
      return `Width: ${((targetHeight * width) / height).toFixed(2)}`;
    return `Aspect ratio: ${width}:${height}\nDecimal: ${(width / height).toFixed(4)}`;
  },
} satisfies Record<string, TextOperation>;

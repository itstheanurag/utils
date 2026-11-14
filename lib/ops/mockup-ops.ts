import type { Field } from "./forms";
import { canvasToBlob, loadImage, toNumber } from "../utils";

type Values = Record<string, string | number | boolean | undefined>;
export type MockupOutput = {
  blob: Blob;
  filename: string;
  previewUrl: string;
  meta: string;
};

const color = (key: string, label: string, defaultValue: string): Field => ({
  key,
  label,
  type: "color",
  defaultValue,
});
const range = (
  key: string,
  label: string,
  defaultValue: number,
  min = 0,
  max = 1,
  step = 0.05,
): Field => ({ key, label, type: "range", defaultValue, min, max, step });
const text = (
  key: string,
  label: string,
  defaultValue = "",
  extra: Partial<Field> = {},
): Field => ({ key, label, type: "text", defaultValue, ...extra });
const area = (
  key: string,
  label: string,
  defaultValue = "",
  extra: Partial<Field> = {},
): Field => ({ key, label, type: "textarea", defaultValue, ...extra });
const check = (key: string, label: string, defaultValue = false): Field => ({
  key,
  label,
  type: "checkbox",
  defaultValue,
});

const scene = [
  color("background", "Scene colour", "#e9e4d6"),
  color("background2", "Scene gradient", "#cfc8b8"),
  range("shadow", "Ambient shadow", 0.5),
];
const social = [
  ...scene,
  text("name", "Display name", "Alex Morgan"),
  text("handle", "Handle", "@alexmakes"),
  area(
    "caption",
    "Caption",
    "A small tool with a very specific job. Made locally, used everywhere.",
  ),
  check("verified", "Verified badge", true),
];
const print = [
  ...scene,
  text("brand", "Brand / caption", "UTILS"),
  range("grain", "Texture", 0.25),
];

export const mockupFields: Record<string, Field[]> = {
  browser: [
    ...scene,
    {
      key: "frame",
      label: "Frame style",
      type: "select",
      defaultValue: "macos",
      options: [
        { value: "macos", label: "macOS — traffic lights" },
        { value: "windows", label: "Windows — tab strip" },
        { value: "chrome", label: "Chrome — compact tab" },
        { value: "minimal", label: "Minimal — thin bar" },
        { value: "none", label: "No frame — screenshot only" },
      ],
    },
    text("url", "Address bar", "utils.sbs"),
    text("tab", "Tab title", "utils.sbs"),
    color("chrome", "Frame colour", "#f5f3ec"),
  ],
  laptop: [...scene, color("device", "Device finish", "#20211c")],
  phone: [
    ...scene,
    color("device", "Device finish", "#171812"),
    text("time", "Status bar time", "9:41"),
  ],
  tablet: [...scene, color("device", "Device finish", "#20211c")],
  monitor: [...scene, color("device", "Device finish", "#20211c")],
  "dual-monitor": [...scene, color("device", "Device finish", "#20211c")],
  instagram: [...social],
  story: [...social],
  x: [...social],
  linkedin: [...social],
  youtube: [
    ...scene,
    text("title", "Thumbnail title", "The quiet case for local tools"),
    text("badge", "Badge", "NEW"),
    range("imageDarkness", "Image shade", 0.32),
  ],
  "app-store": [
    ...scene,
    text("headline", "Headline", "Small tools. Big focus."),
    text("subhead", "Subhead", "A quieter way to get things done."),
  ],
  "play-store": [
    ...scene,
    text("headline", "Headline", "Everything in one tab."),
    text("subhead", "Subhead", "600 local tools, none of the uploads."),
  ],
  poster: [...print, text("caption", "Caption", "Local tools / 2026")],
  "business-card": [
    ...print,
    text("name", "Name", "Alex Morgan"),
    text("role", "Role", "Product Designer"),
    text("contact", "Contact", "alex@example.com"),
  ],
  tshirt: [
    ...scene,
    color("shirt", "Shirt colour", "#f1ede2"),
    range("grain", "Fabric texture", 0.3),
  ],
  tote: [
    ...scene,
    color("bag", "Bag colour", "#ede5d3"),
    range("grain", "Fabric texture", 0.25),
  ],
  book: [
    ...scene,
    color("cover", "Cover colour", "#14150f"),
    text("title", "Book title", "UTILS"),
    text("author", "Author", "Alex Morgan"),
  ],
  box: [
    ...scene,
    color("box", "Box colour", "#d9c8ff"),
    text("brand", "Brand", "UTILS"),
    text("caption", "Product", "The browser toolbox"),
  ],
  billboard: [
    ...scene,
    text("caption", "Campaign line", "EVERY TOOL. ONE TAB."),
    text("url", "URL", "utils.sbs"),
  ],
};

const W = 1600;
const H = 1200;

function canvasOf(width = W, height = H) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function ctx(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");
  return context;
}

function roundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function paintScene(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  values: Values,
) {
  const bg = String(values.background ?? "#e9e4d6");
  const bg2 = String(values.background2 ?? "#cfc8b8");
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, bg);
  gradient.addColorStop(1, bg2);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  const glow = context.createRadialGradient(
    width * 0.28,
    height * 0.18,
    10,
    width * 0.28,
    height * 0.18,
    width * 0.7,
  );
  glow.addColorStop(0, "rgba(255,255,255,0.5)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
}

function drawCover(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const scale = Math.max(
    width / image.naturalWidth,
    height / image.naturalHeight,
  );
  const sw = width / scale;
  const sh = height / scale;
  context.drawImage(
    image,
    (image.naturalWidth - sw) / 2,
    (image.naturalHeight - sh) / 2,
    sw,
    sh,
    x,
    y,
    width,
    height,
  );
}

function drawContain(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const scale = Math.min(
    width / image.naturalWidth,
    height / image.naturalHeight,
  );
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  context.drawImage(image, x + (width - w) / 2, y + (height - h) / 2, w, h);
}

function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .map((part) => part[0] ?? "")
      .join("")
      .slice(0, 2)
      .toUpperCase() || "AM"
  );
}

function wrap(
  context: CanvasRenderingContext2D,
  value: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  for (const paragraph of value.split(/\r?\n/)) {
    const words = paragraph.split(/\s+/);
    let line = "";
    for (const word of words) {
      const test = `${line} ${word}`.trim();
      if (context.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    lines.push(line);
  }
  return lines;
}

function deviceShadow(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  strength: number,
) {
  context.save();
  context.filter = `blur(${40 * strength + 10}px)`;
  context.fillStyle = `rgba(20,21,15,${0.16 + strength * 0.18})`;
  roundRect(context, x + 12, y + 30, width, height, 30);
  context.fill();
  context.restore();
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value.padEnd(6, "0").slice(0, 6);
  const int = Number.parseInt(full, 16);
  if (!Number.isFinite(int)) return { r: 245, g: 243, b: 236 };
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
}

function withAlpha(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

function isDark(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.52;
}

function truncateToWidth(
  context: CanvasRenderingContext2D,
  value: string,
  maxWidth: number,
): string {
  if (context.measureText(value).width <= maxWidth) return value;
  let text = value;
  while (text.length > 1 && context.measureText(`${text}…`).width > maxWidth)
    text = text.slice(0, -1);
  return `${text}…`;
}

function drawLock(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  context.save();
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = Math.max(1.2, size * 0.14);
  context.beginPath();
  context.arc(x + size / 2, y + size * 0.42, size * 0.28, Math.PI, 0);
  context.stroke();
  roundRect(context, x, y + size * 0.4, size, size * 0.6, size * 0.16);
  context.fill();
  context.restore();
}

function drawChevron(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  direction: -1 | 1,
) {
  context.save();
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  if (direction < 0) {
    context.moveTo(x + size, y);
    context.lineTo(x, y + size / 2);
    context.lineTo(x + size, y + size);
  } else {
    context.moveTo(x, y);
    context.lineTo(x + size, y + size / 2);
    context.lineTo(x, y + size);
  }
  context.stroke();
  context.restore();
}

function drawFrameScreen(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.save();
  roundRect(context, x, y, width, height, radius);
  context.clip();
  context.fillStyle = "#ffffff";
  context.fillRect(x, y, width, height);
  drawCover(context, image, x, y, width, height);
  context.restore();
  context.save();
  context.strokeStyle = "rgba(0,0,0,0.12)";
  context.lineWidth = 1;
  roundRect(context, x, y, width, height, radius);
  context.stroke();
  context.restore();
}

function drawBrowser(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const w = 1180;
  const h = 760;
  const x = (W - w) / 2;
  const y = 200;
  const chrome = String(values.chrome ?? "#f5f3ec");
  const shadow = toNumber(values.shadow, 0.5);
  const frame = String(values.frame ?? "macos");
  const url = String(values.url ?? "utils.sbs").trim() || "utils.sbs";
  const tab = String(values.tab ?? url).trim() || url;
  const dark = isDark(chrome);
  const ink = dark ? "rgba(255,255,255,0.78)" : "rgba(20,21,15,0.62)";
  const faint = dark ? "rgba(255,255,255,0.14)" : "rgba(20,21,15,0.08)";
  const strong = dark ? "rgba(255,255,255,0.24)" : "rgba(20,21,15,0.14)";
  const radius = frame === "windows" ? 10 : 22;

  deviceShadow(context, x, y, w, h, shadow);

  if (frame === "none") {
    drawFrameScreen(context, image, x + 10, y + 10, w - 20, h - 20, 16);
    return;
  }

  // Window shell
  context.save();
  roundRect(context, x, y, w, h, radius);
  context.fillStyle = chrome;
  context.fill();
  context.clip();
  const sheen = context.createLinearGradient(0, y, 0, y + h * 0.5);
  sheen.addColorStop(0, dark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.42)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = sheen;
  context.fillRect(x, y, w, h);
  context.restore();

  context.strokeStyle = strong;
  context.lineWidth = 1;
  roundRect(context, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  context.stroke();

  if (frame === "macos") {
    const bar = 64;
    context.fillStyle = faint;
    context.fillRect(x, y + bar, w, 1);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((dot, index) => {
      const cx = x + 34 + index * 27;
      context.beginPath();
      context.fillStyle = dot;
      context.arc(cx, y + 32, 7.5, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgba(0,0,0,0.12)";
      context.lineWidth = 1;
      context.stroke();
    });
    const pillX = x + 150;
    const pillW = w - 300;
    context.fillStyle = faint;
    roundRect(context, pillX, y + 17, pillW, 30, 15);
    context.fill();
    drawLock(context, pillX + 14, y + 26, 11, ink);
    context.fillStyle = ink;
    context.font = "500 15px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText(
      truncateToWidth(context, url, pillW - 64),
      pillX + pillW / 2 + 8,
      y + 38,
    );
    context.textAlign = "left";
    drawFrameScreen(context, image, x + 14, y + bar + 10, w - 28, h - bar - 24, 12);
    return;
  }

  if (frame === "windows") {
    const strip = 40;
    const bar = 88;
    // Tab strip
    context.save();
    roundRect(context, x, y, w, h, radius);
    context.clip();
    context.fillStyle = dark ? "rgba(0,0,0,0.22)" : "rgba(0,0,0,0.05)";
    context.fillRect(x, y, w, strip);
    context.restore();
    const tabX = x + 16;
    const tabW = Math.min(300, w * 0.28);
    context.fillStyle = chrome;
    roundRect(context, tabX, y + 8, tabW, strip, 8);
    context.fill();
    context.fillStyle = "rgba(194,65,12,0.85)";
    roundRect(context, tabX + 14, y + 16, 9, 9, 2);
    context.fill();
    context.fillStyle = ink;
    context.font = "500 13px system-ui, sans-serif";
    context.fillText(
      truncateToWidth(context, tab, tabW - 78),
      tabX + 32,
      y + 25,
    );
    // Window controls
    const controlY = y + 20;
    context.strokeStyle = ink;
    context.lineWidth = 1.4;
    context.beginPath();
    context.moveTo(x + w - 96, controlY);
    context.lineTo(x + w - 82, controlY);
    context.stroke();
    context.strokeRect(x + w - 64, controlY - 6, 12, 12);
    context.beginPath();
    context.moveTo(x + w - 36, controlY - 7);
    context.lineTo(x + w - 24, controlY + 5);
    context.moveTo(x + w - 24, controlY - 7);
    context.lineTo(x + w - 36, controlY + 5);
    context.stroke();
    // Navigation row
    context.fillStyle = faint;
    context.fillRect(x, y + strip, w, bar - strip);
    drawChevron(context, x + 24, y + strip + 15, 12, ink, -1);
    drawChevron(context, x + 48, y + strip + 15, 12, ink, 1);
    const pillX = x + 84;
    const pillW = w - 184;
    context.fillStyle = dark ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.85)";
    roundRect(context, pillX, y + strip + 10, pillW, 28, 14);
    context.fill();
    context.strokeStyle = faint;
    context.lineWidth = 1;
    context.stroke();
    drawLock(context, pillX + 13, y + strip + 18, 10, ink);
    context.fillStyle = ink;
    context.font = "500 14px system-ui, sans-serif";
    context.fillText(
      truncateToWidth(context, url, pillW - 70),
      pillX + 32,
      y + strip + 29,
    );
    context.fillStyle = faint;
    context.fillRect(x, y + bar, w, 1);
    drawFrameScreen(context, image, x + 8, y + bar + 8, w - 16, h - bar - 18, 6);
    return;
  }

  if (frame === "chrome") {
    const bar = 58;
    context.fillStyle = faint;
    context.fillRect(x, y + bar, w, 1);
    // Tab pill
    const tabX = x + 18;
    const tabW = Math.min(250, w * 0.24);
    context.fillStyle = dark ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.8)";
    roundRect(context, tabX, y + 12, tabW, 34, 10);
    context.fill();
    context.strokeStyle = faint;
    context.lineWidth = 1;
    context.stroke();
    context.fillStyle = "rgba(194,65,12,0.85)";
    roundRect(context, tabX + 12, y + 24, 9, 9, 2);
    context.fill();
    context.fillStyle = ink;
    context.font = "500 13px system-ui, sans-serif";
    context.fillText(
      truncateToWidth(context, tab, tabW - 62),
      tabX + 29,
      y + 33,
    );
    // Address bar
    const pillX = tabX + tabW + 18;
    const pillW = w - (pillX - x) - 120;
    context.fillStyle = dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)";
    roundRect(context, pillX, y + 14, pillW, 30, 15);
    context.fill();
    drawLock(context, pillX + 13, y + 23, 10, ink);
    context.fillStyle = ink;
    context.font = "500 14px system-ui, sans-serif";
    context.fillText(
      truncateToWidth(context, url, pillW - 70),
      pillX + 31,
      y + 33,
    );
    // Menu dots
    context.fillStyle = ink;
    [0, 1, 2].forEach((index) => {
      context.beginPath();
      context.arc(x + w - 78 + index * 14, y + 29, 2.2, 0, Math.PI * 2);
      context.fill();
    });
    drawFrameScreen(context, image, x + 12, y + bar + 10, w - 24, h - bar - 24, 9);
    return;
  }

  // Minimal: a thin, quiet bar with a centred address.
  const bar = 42;
  context.fillStyle = faint;
  context.fillRect(x, y + bar, w, 1);
  context.fillStyle = ink;
  context.font = "500 13px system-ui, sans-serif";
  context.textAlign = "center";
  context.fillText(url, x + w / 2, y + 26);
  context.textAlign = "left";
  drawFrameScreen(context, image, x + 12, y + bar + 10, w - 24, h - bar - 24, 10);
}

function drawPhone(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
  x: number,
  y: number,
  scale = 1,
  story = false,
) {
  const w = 480 * scale;
  const h = 980 * scale;
  const radius = 72 * scale;
  const finish = String(values.device ?? "#171812");
  const shadow = toNumber(values.shadow, 0.5);
  deviceShadow(context, x, y, w, h, shadow);
  context.fillStyle = finish;
  roundRect(context, x, y, w, h, radius);
  context.fill();
  context.fillStyle = "#090a08";
  roundRect(
    context,
    x + 16 * scale,
    y + 16 * scale,
    w - 32 * scale,
    h - 32 * scale,
    58 * scale,
  );
  context.fill();
  context.save();
  roundRect(
    context,
    x + 26 * scale,
    y + 26 * scale,
    w - 52 * scale,
    h - 52 * scale,
    50 * scale,
  );
  context.clip();
  context.fillStyle = "#fff";
  context.fillRect(
    x + 26 * scale,
    y + 26 * scale,
    w - 52 * scale,
    h - 52 * scale,
  );
  drawCover(
    context,
    image,
    x + 26 * scale,
    y + 26 * scale,
    w - 52 * scale,
    h - 52 * scale,
  );
  if (story) {
    const gradient = context.createLinearGradient(0, y + h * 0.55, 0, y + h);
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,0.72)");
    context.fillStyle = gradient;
    context.fillRect(x + 26 * scale, y + h * 0.45, w - 52 * scale, h * 0.55);
    const name = String(values.name ?? "Alex Morgan");
    const handle = String(values.handle ?? "@alexmakes");
    context.fillStyle = "#fff";
    context.font = `600 ${Math.round(22 * scale)}px system-ui, sans-serif`;
    context.fillText(name, x + 52 * scale, y + h - 110 * scale);
    context.fillStyle = "rgba(255,255,255,0.7)";
    context.font = `400 ${Math.round(16 * scale)}px system-ui, sans-serif`;
    context.fillText(handle, x + 52 * scale, y + h - 82 * scale);
    context.beginPath();
    context.arc(
      x + w - 64 * scale,
      y + h - 98 * scale,
      24 * scale,
      0,
      Math.PI * 2,
    );
    context.strokeStyle = "rgba(255,255,255,0.7)";
    context.lineWidth = 2 * scale;
    context.stroke();
    context.fillStyle = "rgba(255,255,255,0.85)";
    context.fillRect(
      x + 40 * scale,
      y + 44 * scale,
      (w - 100 * scale) * 0.35,
      3 * scale,
    );
    context.fillStyle = "rgba(255,255,255,0.35)";
    context.fillRect(
      x + 40 * scale + (w - 100 * scale) * 0.38,
      y + 44 * scale,
      (w - 100 * scale) * 0.62,
      3 * scale,
    );
  }
  context.restore();
  // Dynamic island
  context.fillStyle = "#050505";
  roundRect(
    context,
    x + w / 2 - 60 * scale,
    y + 42 * scale,
    120 * scale,
    30 * scale,
    15 * scale,
  );
  context.fill();
  // Side button
  context.fillStyle = finish;
  context.fillRect(x + w + 2 * scale, y + 280 * scale, 4 * scale, 80 * scale);
}

function drawSocialCard(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
  kind: "instagram" | "x" | "linkedin",
) {
  const shadow = toNumber(values.shadow, 0.5);
  const cardW = kind === "instagram" ? 780 : 920;
  const cardH = kind === "instagram" ? 1084 : 800;
  const x = (W - cardW) / 2;
  const y = (H - cardH) / 2;
  context.save();
  context.filter = `blur(${26 + shadow * 30}px)`;
  context.fillStyle = `rgba(20,21,15,${0.14 + shadow * 0.16})`;
  roundRect(context, x + 8, y + 24, cardW, cardH, 30);
  context.fill();
  context.restore();
  context.fillStyle = "#ffffff";
  roundRect(context, x, y, cardW, cardH, 28);
  context.fill();
  const name = String(values.name ?? "Alex Morgan");
  const handle = String(values.handle ?? "@alexmakes");
  const verified = Boolean(values.verified);
  const accent = "#14150f";

  if (kind === "instagram") {
    // Header
    context.beginPath();
    context.arc(x + 52, y + 52, 22, 0, Math.PI * 2);
    context.fillStyle = "#d9c8ff";
    context.fill();
    context.fillStyle = accent;
    context.font = "600 22px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText(initials(name), x + 52, y + 60);
    context.textAlign = "left";
    context.font = "600 19px system-ui, sans-serif";
    context.fillText(name, x + 86, y + 47);
    if (verified) {
      context.fillStyle = "#2f80ed";
      context.beginPath();
      context.arc(
        x + 90 + context.measureText(name).width,
        y + 40,
        8,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.fillStyle = "#6d6f63";
    context.font = "400 15px system-ui, sans-serif";
    context.fillText(handle, x + 86, y + 68);
    context.fillStyle = accent;
    context.font = "700 22px system-ui, sans-serif";
    context.fillText("•••", x + cardW - 54, y + 56);
    // Image
    context.save();
    context.fillStyle = "#f0eee7";
    context.fillRect(x, y + 94, cardW, cardW);
    drawCover(context, image, x, y + 94, cardW, cardW);
    context.restore();
    // Actions
    const actionY = y + 94 + cardW + 34;
    context.strokeStyle = accent;
    context.lineWidth = 2.2;
    // heart
    context.beginPath();
    context.moveTo(x + 42, actionY);
    context.bezierCurveTo(
      x + 28,
      actionY - 14,
      x + 24,
      actionY + 8,
      x + 42,
      actionY + 20,
    );
    context.bezierCurveTo(
      x + 60,
      actionY + 8,
      x + 56,
      actionY - 14,
      x + 42,
      actionY,
    );
    context.stroke();
    // comment
    roundRect(context, x + 74, actionY - 6, 22, 18, 8);
    context.stroke();
    // share
    context.beginPath();
    context.moveTo(x + 124, actionY - 2);
    context.lineTo(x + 140, actionY - 16);
    context.lineTo(x + 156, actionY - 2);
    context.moveTo(x + 140, actionY - 16);
    context.lineTo(x + 140, actionY + 14);
    context.stroke();
    context.fillStyle = accent;
    context.font = "600 16px system-ui, sans-serif";
    context.fillText("1,248 likes", x + 40, actionY + 58);
    context.font = "400 16px system-ui, sans-serif";
    const caption = String(values.caption ?? "");
    context.fillStyle = "#2c2e25";
    const lines = wrap(
      context,
      `${name.split(" ")[0].toLowerCase()}  ${caption}`,
      cardW - 80,
    );
    lines
      .slice(0, 3)
      .forEach((line, index) =>
        context.fillText(line, x + 40, actionY + 88 + index * 23),
      );
    context.fillStyle = "#6d6f63";
    context.font = "400 13px system-ui, sans-serif";
    context.fillText("View all 48 comments", x + 40, actionY + 164);
    return;
  }

  const contentX = x + 40;
  const contentY = y + 44;
  // Avatar
  context.beginPath();
  context.arc(contentX + 28, contentY + 24, 28, 0, Math.PI * 2);
  context.fillStyle = kind === "linkedin" ? "#b9d9ff" : "#d9c8ff";
  context.fill();
  context.fillStyle = accent;
  context.font = "600 22px system-ui, sans-serif";
  context.textAlign = "center";
  context.fillText(initials(name), contentX + 28, contentY + 32);
  context.textAlign = "left";
  context.font = "600 21px system-ui, sans-serif";
  context.fillText(name, contentX + 74, contentY + 18);
  if (verified) {
    context.fillStyle = "#2f80ed";
    context.beginPath();
    context.arc(
      contentX + 78 + context.measureText(name).width,
      contentY + 11,
      7,
      0,
      Math.PI * 2,
    );
    context.fill();
  }
  context.fillStyle = "#6d6f63";
  context.font = "400 15px system-ui, sans-serif";
  context.fillText(handle, contentX + 74, contentY + 42);
  const caption = String(values.caption ?? "");
  context.fillStyle = "#2c2e25";
  context.font = "400 20px system-ui, sans-serif";
  wrap(context, caption, cardW - 80)
    .slice(0, 3)
    .forEach((line, index) =>
      context.fillText(line, contentX, contentY + 104 + index * 29),
    );
  const imageY = contentY + 198;
  const imageH = kind === "linkedin" ? 360 : 380;
  context.save();
  roundRect(context, contentX, imageY, cardW - 80, imageH, 16);
  context.clip();
  drawCover(context, image, contentX, imageY, cardW - 80, imageH);
  context.restore();
  // Engagement row
  context.fillStyle = "#6d6f63";
  context.font = "400 15px system-ui, sans-serif";
  const stats =
    kind === "linkedin"
      ? "♡  1,204    ◌  86 comments    ↻  24 reposts"
      : "◌  42     ♡  1.2K     ↗  318";
  context.fillText(stats, contentX, y + cardH - 38);
  if (kind === "x") {
    context.font = "400 15px system-ui, sans-serif";
    context.fillStyle = "#6d6f63";
    context.fillText(
      "9:41 AM · May 12, 2026 · 84K Views",
      contentX,
      y + cardH - 74,
    );
  }
}

function drawYouTube(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const w = 1240;
  const h = 698;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  context.save();
  context.filter = `blur(40px)`;
  context.fillStyle = `rgba(20,21,15,${0.18 + toNumber(values.shadow, 0.5) * 0.2})`;
  roundRect(context, x + 10, y + 30, w, h, 26);
  context.fill();
  context.restore();
  context.save();
  roundRect(context, x, y, w, h, 22);
  context.clip();
  drawCover(context, image, x, y, w, h);
  const darkness = toNumber(values.imageDarkness, 0.32);
  const gradient = context.createLinearGradient(0, y, 0, y + h);
  gradient.addColorStop(0, `rgba(0,0,0,${darkness * 0.3})`);
  gradient.addColorStop(0.6, `rgba(0,0,0,${darkness * 0.7})`);
  gradient.addColorStop(1, `rgba(0,0,0,${Math.min(0.88, darkness + 0.35)})`);
  context.fillStyle = gradient;
  context.fillRect(x, y, w, h);
  // play circle
  context.fillStyle = "rgba(255,255,255,0.2)";
  context.beginPath();
  context.arc(x + w / 2, y + h / 2, 68, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(255,255,255,0.9)";
  context.lineWidth = 3;
  context.stroke();
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.moveTo(x + w / 2 - 16, y + h / 2 - 26);
  context.lineTo(x + w / 2 + 30, y + h / 2);
  context.lineTo(x + w / 2 - 16, y + h / 2 + 26);
  context.closePath();
  context.fill();
  // Badge
  const badge = String(values.badge ?? "NEW");
  if (badge) {
    context.fillStyle = "#c9f45b";
    roundRect(context, x + 36, y + 34, 74, 34, 6);
    context.fill();
    context.fillStyle = "#14150f";
    context.font = "700 15px system-ui, sans-serif";
    context.fillText(badge, x + 58, y + 57);
  }
  // Title
  context.fillStyle = "#ffffff";
  context.font = "700 56px system-ui, sans-serif";
  wrap(context, String(values.title ?? ""), w - 90)
    .slice(0, 2)
    .forEach((line, index) =>
      context.fillText(line, x + 44, y + h - 118 + index * 64),
    );
  context.restore();
  context.strokeStyle = "rgba(255,255,255,0.16)";
  context.lineWidth = 1;
  roundRect(context, x, y, w, h, 22);
  context.stroke();
}

function drawStore(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
  play: boolean,
) {
  const headline = String(values.headline ?? "");
  const subhead = String(values.subhead ?? "");
  context.fillStyle = "#14150f";
  context.font = "500 70px Georgia, serif";
  const lines = wrap(context, headline, 640);
  lines.forEach((line, index) => context.fillText(line, 120, 420 + index * 78));
  context.fillStyle = "rgba(20,21,15,0.62)";
  context.font = "400 24px system-ui, sans-serif";
  wrap(context, subhead, 580)
    .slice(0, 3)
    .forEach((line, index) => context.fillText(line, 122, 620 + index * 36));
  // Store badges
  context.fillStyle = play ? "#01875f" : "#14150f";
  roundRect(context, 122, 760, 220, 64, 16);
  context.fill();
  context.fillStyle = "#fff";
  context.font = "600 17px system-ui, sans-serif";
  context.fillText(play ? "▶ Google Play" : "● App Store", 158, 799);
  // Phone
  drawPhone(context, image, values, 990, 135, 0.82);
}

function drawLaptop(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const w = 1080;
  const h = 660;
  const x = (W - w) / 2;
  const y = 180;
  const finish = String(values.device ?? "#20211c");
  const shadow = toNumber(values.shadow, 0.5);
  deviceShadow(context, x, y, w, h, shadow);
  context.fillStyle = finish;
  roundRect(context, x, y, w, h, 24);
  context.fill();
  context.fillStyle = "#0a0b09";
  roundRect(context, x + 20, y + 20, w - 40, h - 48, 10);
  context.fill();
  context.save();
  roundRect(context, x + 32, y + 32, w - 64, h - 72, 4);
  context.clip();
  drawCover(context, image, x + 32, y + 32, w - 64, h - 72);
  context.restore();
  // Base
  context.fillStyle = finish;
  context.beginPath();
  context.moveTo(x - 90, y + h + 6);
  context.lineTo(x + w + 90, y + h + 6);
  context.lineTo(x + w + 28, y + h + 44);
  context.lineTo(x - 28, y + h + 44);
  context.closePath();
  context.fill();
  context.fillStyle = "rgba(255,255,255,0.08)";
  context.fillRect(x + w / 2 - 60, y + h + 12, 120, 5);
}

function drawMonitor(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const w = 1160;
  const h = 680;
  const x = (W - w) / 2;
  const y = 190;
  const finish = String(values.device ?? "#20211c");
  deviceShadow(context, x, y, w, h, toNumber(values.shadow, 0.5));
  context.fillStyle = finish;
  roundRect(context, x, y, w, h, 22);
  context.fill();
  context.save();
  roundRect(context, x + 18, y + 18, w - 36, h - 36, 6);
  context.clip();
  drawCover(context, image, x + 18, y + 18, w - 36, h - 36);
  context.restore();
  // Stand
  context.fillStyle = finish;
  context.fillRect(x + w / 2 - 30, y + h, 60, 110);
  context.beginPath();
  context.ellipse(x + w / 2, y + h + 130, 170, 28, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgba(255,255,255,0.08)";
  context.fillRect(x + w / 2 - 40, y + h + 4, 80, 4);
}

function drawBillboard(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const sky = context.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#2b3660");
  sky.addColorStop(0.55, "#8b6d86");
  sky.addColorStop(1, "#e0a879");
  context.fillStyle = sky;
  context.fillRect(0, 0, W, H);
  // Road
  context.fillStyle = "#2b2924";
  context.beginPath();
  context.moveTo(0, H);
  context.lineTo(0, 940);
  context.lineTo(W, 820);
  context.lineTo(W, H);
  context.closePath();
  context.fill();
  context.strokeStyle = "rgba(255,255,255,0.55)";
  context.lineWidth = 6;
  context.setLineDash([60, 50]);
  context.beginPath();
  context.moveTo(800, H);
  context.lineTo(900, 860);
  context.stroke();
  context.setLineDash([]);
  // Bill
  const w = 980;
  const h = 560;
  const x = 310;
  const y = 170;
  // legs
  context.fillStyle = "#3a3933";
  context.fillRect(x + 160, y + h, 30, 260);
  context.fillRect(x + w - 190, y + h, 30, 260);
  // frame
  context.fillStyle = "#22231e";
  roundRect(context, x - 18, y - 18, w + 36, h + 36, 10);
  context.fill();
  context.save();
  roundRect(context, x, y, w, h, 4);
  context.clip();
  drawCover(context, image, x, y, w, h);
  context.fillStyle = "rgba(0,0,0,0.28)";
  context.fillRect(x, y, w, h);
  context.fillStyle = "#ffffff";
  context.font = "700 61px system-ui, sans-serif";
  wrap(context, String(values.caption ?? ""), w - 100)
    .slice(0, 2)
    .forEach((line, index) =>
      context.fillText(line, x + 50, y + h - 118 + index * 70),
    );
  context.fillStyle = "#c9f45b";
  context.font = "600 21px system-ui, sans-serif";
  context.fillText(String(values.url ?? ""), x + 52, y + h - 42);
  context.restore();
  // light glow
  const glow = context.createRadialGradient(
    x + w * 0.2,
    y,
    20,
    x + w * 0.2,
    y,
    500,
  );
  glow.addColorStop(0, "rgba(255,240,190,0.22)");
  glow.addColorStop(1, "rgba(255,240,190,0)");
  context.fillStyle = glow;
  context.fillRect(x - 200, y - 200, w + 400, 700);
}

function drawPoster(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  // Wall
  const wall = context.createLinearGradient(0, 0, W, H);
  wall.addColorStop(0, "#ddd6c7");
  wall.addColorStop(1, "#b9b09e");
  context.fillStyle = wall;
  context.fillRect(0, 0, W, H);
  context.fillStyle = "rgba(255,255,255,0.18)";
  context.fillRect(0, 0, W, 80);
  const w = 720;
  const h = 920;
  const x = (W - w) / 2;
  const y = 120;
  context.save();
  context.filter = "blur(30px)";
  context.fillStyle = "rgba(20,21,15,0.25)";
  context.fillRect(x + 26, y + 30, w, h);
  context.restore();
  // frame
  context.fillStyle = "#2a2822";
  context.fillRect(x - 20, y - 20, w + 40, h + 40);
  context.fillStyle = "#f8f5ec";
  context.fillRect(x - 4, y - 4, w + 8, h + 8);
  context.fillStyle = "#ffffff";
  context.fillRect(x + 24, y + 24, w - 48, h - 48);
  context.save();
  context.beginPath();
  context.rect(x + 24, y + 24, w - 48, h - 48);
  context.clip();
  drawContain(context, image, x + 24, y + 24, w - 48, h - 48);
  context.restore();
}

function drawBusinessCard(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const table = context.createLinearGradient(0, 0, 0, H);
  table.addColorStop(0, "#524c42");
  table.addColorStop(1, "#2c2924");
  context.fillStyle = table;
  context.fillRect(0, 0, W, H);
  const drawCard = (cx: number, cy: number, angle: number, back = false) => {
    context.save();
    context.translate(cx, cy);
    context.rotate(angle);
    context.shadowColor = "rgba(0,0,0,0.4)";
    context.shadowBlur = 40;
    context.shadowOffsetY = 22;
    context.fillStyle = back ? "#14150f" : "#fbfaf5";
    roundRect(context, -380, -220, 760, 440, 14);
    context.fill();
    context.shadowColor = "transparent";
    if (!back) {
      context.save();
      roundRect(context, -380, -220, 760, 440, 14);
      context.clip();
      drawCover(context, image, -380, -220, 760, 440);
      context.fillStyle = "rgba(0,0,0,0.35)";
      context.fillRect(-380, -220, 760, 440);
      context.restore();
    } else {
      context.fillStyle = "#fbfaf5";
      roundRect(context, 80, -150, 260, 300, 8);
      context.fill();
      context.save();
      roundRect(context, 80, -150, 260, 300, 8);
      context.clip();
      drawContain(context, image, 80, -150, 260, 300);
      context.restore();
      context.fillStyle = "#fbfaf5";
      context.font = "600 24px Georgia, serif";
      context.fillText(String(values.brand ?? ""), -330, 140);
      context.font = "400 15px system-ui, sans-serif";
      context.fillStyle = "rgba(251,250,245,0.55)";
      context.fillText(String(values.contact ?? ""), -330, 170);
    }
    context.restore();
  };
  drawCard(620, 690, -0.13, true);
  drawCard(980, 520, 0.09, false);
}

function drawTshirt(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const shirt = String(values.shirt ?? "#f1ede2");
  context.save();
  context.filter = "blur(32px)";
  context.fillStyle = "rgba(20,21,15,0.24)";
  context.beginPath();
  context.ellipse(W / 2, 1000, 390, 50, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
  context.fillStyle = shirt;
  context.beginPath();
  context.moveTo(560, 200);
  context.bezierCurveTo(660, 150, 940, 150, 1040, 200);
  context.lineTo(1260, 400);
  context.lineTo(1140, 540);
  context.lineTo(1040, 470);
  context.lineTo(1040, 1010);
  context.lineTo(560, 1010);
  context.lineTo(560, 470);
  context.lineTo(460, 540);
  context.lineTo(340, 400);
  context.closePath();
  context.fill();
  // collar
  context.fillStyle = "rgba(0,0,0,0.12)";
  context.beginPath();
  context.ellipse(800, 204, 100, 26, 0, 0, Math.PI);
  context.fill();
  // print area
  context.save();
  context.beginPath();
  context.rect(640, 360, 320, 360);
  context.clip();
  drawContain(context, image, 640, 360, 320, 360);
  context.restore();
  // fabric shading
  const shade = context.createLinearGradient(560, 0, 1040, 0);
  shade.addColorStop(0, "rgba(0,0,0,0.12)");
  shade.addColorStop(0.2, "rgba(255,255,255,0.08)");
  shade.addColorStop(0.8, "rgba(255,255,255,0.05)");
  shade.addColorStop(1, "rgba(0,0,0,0.12)");
  context.fillStyle = shade;
  context.globalAlpha = 0.5;
  context.fillRect(560, 250, 480, 760);
  context.globalAlpha = 1;
}

function drawTote(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const bag = String(values.bag ?? "#ede5d3");
  context.save();
  context.filter = "blur(30px)";
  context.fillStyle = "rgba(20,21,15,0.22)";
  context.beginPath();
  context.ellipse(800, 1030, 330, 40, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
  // handles
  context.strokeStyle = bag;
  context.lineWidth = 28;
  context.beginPath();
  context.arc(800, 350, 170, Math.PI, Math.PI * 2);
  context.stroke();
  // body
  context.fillStyle = bag;
  roundRect(context, 480, 470, 640, 520, 10);
  context.fill();
  context.save();
  roundRect(context, 480, 470, 640, 520, 10);
  context.clip();
  drawContain(context, image, 620, 570, 360, 320);
  const fold = context.createLinearGradient(480, 0, 1120, 0);
  fold.addColorStop(0, "rgba(0,0,0,0.12)");
  fold.addColorStop(0.15, "rgba(255,255,255,0.06)");
  fold.addColorStop(0.85, "rgba(255,255,255,0.04)");
  fold.addColorStop(1, "rgba(0,0,0,0.14)");
  context.fillStyle = fold;
  context.fillRect(480, 470, 640, 520);
  context.restore();
}

function drawBook(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const cover = String(values.cover ?? "#14150f");
  context.save();
  context.filter = "blur(36px)";
  context.fillStyle = "rgba(20,21,15,0.26)";
  context.beginPath();
  context.ellipse(800, 1030, 360, 50, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
  // pages
  context.fillStyle = "#e7e1d3";
  context.fillRect(900, 210, 100, 800);
  // cover
  context.fillStyle = cover;
  roundRect(context, 420, 180, 500, 840, 6);
  context.fill();
  context.save();
  roundRect(context, 420, 180, 500, 840, 6);
  context.clip();
  drawCover(context, image, 420, 180, 500, 840);
  context.fillStyle = "rgba(0,0,0,0.35)";
  context.fillRect(420, 180, 500, 840);
  context.restore();
  context.fillStyle = "#f5f3ec";
  context.font = "500 44px Georgia, serif";
  wrap(context, String(values.title ?? ""), 400)
    .slice(0, 2)
    .forEach((line, index) => context.fillText(line, 470, 360 + index * 54));
  context.fillStyle = "rgba(245,243,236,0.65)";
  context.font = "400 18px system-ui, sans-serif";
  context.fillText(String(values.author ?? ""), 470, 940);
  // spine
  context.fillStyle = "rgba(0,0,0,0.28)";
  context.fillRect(420, 180, 34, 840);
}

function drawBox(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const box = String(values.box ?? "#d9c8ff");
  const x = 480;
  const y = 250;
  const w = 500;
  const h = 650;
  context.save();
  context.filter = "blur(32px)";
  context.fillStyle = "rgba(20,21,15,0.28)";
  context.beginPath();
  context.ellipse(800, 970, 350, 45, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
  // side
  context.fillStyle = "#a68cce";
  context.beginPath();
  context.moveTo(x + w, y);
  context.lineTo(x + w + 170, y + 90);
  context.lineTo(x + w + 170, y + h + 40);
  context.lineTo(x + w, y + h);
  context.closePath();
  context.fill();
  // top
  context.fillStyle = "#e8dbff";
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x + w, y);
  context.lineTo(x + w + 170, y + 90);
  context.lineTo(x + 170, y + 90);
  context.closePath();
  context.fill();
  // front
  context.fillStyle = box;
  context.fillRect(x, y, w, h);
  context.save();
  context.beginPath();
  context.rect(x, y, w, h);
  context.clip();
  drawCover(context, image, x, y, w, h);
  context.fillStyle = "rgba(0,0,0,0.3)";
  context.fillRect(x, y, w, h);
  context.restore();
  context.fillStyle = "#ffffff";
  context.font = "700 36px system-ui, sans-serif";
  context.fillText(String(values.brand ?? ""), x + 44, y + h - 100);
  context.font = "400 17px system-ui, sans-serif";
  context.fillStyle = "rgba(255,255,255,0.65)";
  context.fillText(String(values.caption ?? ""), x + 44, y + h - 68);
}

export async function renderMockup(
  op: string,
  file: File,
  values: Values,
): Promise<MockupOutput> {
  if (!file) throw new Error("Choose an image first.");
  const image = await loadImage(file);
  const canvas = canvasOf(1600, 1200);
  const context = ctx(canvas);
  // Some scenes paint their own background.
  if (!["billboard", "business-card"].includes(op))
    paintScene(context, W, H, values);

  switch (op) {
    case "browser":
      drawBrowser(context, image, values);
      break;
    case "laptop":
      drawLaptop(context, image, values);
      break;
    case "phone":
      drawPhone(context, image, values, (W - 480) / 2, 120);
      break;
    case "tablet": {
      const w = 720,
        h = 960,
        x = (W - w) / 2,
        y = 120;
      deviceShadow(context, x, y, w, h, toNumber(values.shadow, 0.5));
      context.fillStyle = String(values.device ?? "#20211c");
      roundRect(context, x, y, w, h, 38);
      context.fill();
      context.save();
      roundRect(context, x + 22, y + 22, w - 44, h - 44, 20);
      context.clip();
      drawCover(context, image, x + 22, y + 22, w - 44, h - 44);
      context.restore();
      break;
    }
    case "monitor":
      drawMonitor(context, image, values);
      break;
    case "dual-monitor": {
      drawMonitor(context, image, values);
      context.save();
      context.globalAlpha = 0.96;
      context.translate(1290, 230);
      context.scale(0.58, 0.58);
      context.rotate(0.04);
      context.fillStyle = String(values.device ?? "#20211c");
      roundRect(context, 0, 0, 1160, 680, 22);
      context.fill();
      context.save();
      roundRect(context, 18, 18, 1124, 644, 6);
      context.clip();
      drawCover(context, image, 18, 18, 1124, 644);
      context.restore();
      context.restore();
      break;
    }
    case "instagram":
      drawSocialCard(context, image, values, "instagram");
      break;
    case "x":
      drawSocialCard(context, image, values, "x");
      break;
    case "linkedin":
      drawSocialCard(context, image, values, "linkedin");
      break;
    case "story":
      drawPhone(context, image, values, (W - 504) / 2, 70, 1.05, true);
      break;
    case "youtube":
      drawYouTube(context, image, values);
      break;
    case "app-store":
      drawStore(context, image, values, false);
      break;
    case "play-store":
      drawStore(context, image, values, true);
      break;
    case "poster":
      drawPoster(context, image, values);
      break;
    case "business-card":
      drawBusinessCard(context, image, values);
      break;
    case "tshirt":
      drawTshirt(context, image, values);
      break;
    case "tote":
      drawTote(context, image, values);
      break;
    case "book":
      drawBook(context, image, values);
      break;
    case "box":
      drawBox(context, image, values);
      break;
    case "billboard":
      drawBillboard(context, image, values);
      break;
    default:
      throw new Error("This mockup is not implemented yet.");
  }

  const blob = await canvasToBlob(canvas, "image/png");
  return {
    blob,
    filename: `${op}-mockup.png`,
    previewUrl: URL.createObjectURL(blob),
    meta: `${canvas.width}×${canvas.height}px`,
  };
}

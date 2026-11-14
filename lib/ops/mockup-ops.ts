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
  laptop: [
    ...scene,
    {
      key: "style",
      label: "Laptop style",
      type: "select",
      defaultValue: "macbook",
      options: [
        { value: "macbook", label: "MacBook — silver aluminium" },
        { value: "windows", label: "Windows — graphite" },
      ],
    },
    color("device", "Device finish", "#d8dad6"),
  ],
  phone: [
    ...scene,
    {
      key: "model",
      label: "Phone style",
      type: "select",
      defaultValue: "iphone",
      options: [
        { value: "iphone", label: "iPhone — Dynamic Island" },
        { value: "android", label: "Android — punch hole" },
      ],
    },
    check("statusBar", "Show status bar", false),
    color("device", "Device finish", "#171812"),
    text("time", "Status bar time", "9:41"),
  ],
  tablet: [
    ...scene,
    {
      key: "orientation",
      label: "Orientation",
      type: "select",
      defaultValue: "portrait",
      options: [
        { value: "portrait", label: "Portrait" },
        { value: "landscape", label: "Landscape" },
      ],
    },
    check("notch", "Camera notch", false),
    check("homeIndicator", "Home indicator", true),
    color("device", "Device finish", "#20211c"),
  ],
  monitor: [
    ...scene,
    {
      key: "stand",
      label: "Stand",
      type: "select",
      defaultValue: "desk",
      options: [
        { value: "desk", label: "Desk stand" },
        { value: "floating", label: "Floating screen" },
      ],
    },
    color("device", "Device finish", "#20211c"),
  ],
  "dual-monitor": [
    ...scene,
    {
      key: "stand",
      label: "Stands",
      type: "select",
      defaultValue: "desk",
      options: [
        { value: "desk", label: "Desk stands" },
        { value: "floating", label: "Floating screens" },
      ],
    },
    color("device", "Device finish", "#20211c"),
  ],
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

/** amount: -1 darkens toward black, +1 lightens toward white. */
function shade(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex);
  const target = amount < 0 ? 0 : 255;
  const mix = Math.abs(amount);
  const channel = (value: number) =>
    Math.round(value + (target - value) * mix);
  return `rgb(${channel(r)},${channel(g)},${channel(b)})`;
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
  windowX: number,
  windowY: number,
  windowWidth: number,
  windowHeight: number,
  windowRadius: number,
  top: number,
) {
  // The screenshot is flush with the left, right and bottom window edges.
  // Only the chrome bar occupies space above it.
  const screenY = windowY + top;
  const screenHeight = windowHeight - top;
  context.save();
  roundRect(
    context,
    windowX,
    windowY,
    windowWidth,
    windowHeight,
    windowRadius,
  );
  context.clip();
  context.fillStyle = "#ffffff";
  context.fillRect(windowX, screenY, windowWidth, screenHeight);
  drawCover(
    context,
    image,
    windowX,
    screenY,
    windowWidth,
    screenHeight,
  );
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
    drawFrameScreen(context, image, x, y, w, h, 16, 0);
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
    drawFrameScreen(context, image, x, y, w, h, radius, bar);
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
    drawFrameScreen(context, image, x, y, w, h, radius, bar);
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
    drawFrameScreen(context, image, x, y, w, h, radius, bar);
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
  drawFrameScreen(context, image, x, y, w, h, radius, bar);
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
  const android = String(values.model ?? "iphone") === "android";
  const w = 480 * scale;
  const h = 980 * scale;
  const radius = (android ? 46 : 74) * scale;
  const finish = String(values.device ?? "#171812");
  const shadow = toNumber(values.shadow, 0.5);
  const dark = isDark(finish);

  // Contact shadow under the device.
  context.save();
  context.filter = `blur(${18 + shadow * 22}px)`;
  context.fillStyle = `rgba(20,21,15,${0.26 + shadow * 0.22})`;
  context.beginPath();
  context.ellipse(x + w / 2, y + h + 12 * scale, w * 0.5, 18 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
  deviceShadow(context, x, y, w, h, shadow);

  // Body with a soft metal edge.
  const body = context.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, shade(finish, 0.3));
  body.addColorStop(0.35, finish);
  body.addColorStop(0.75, shade(finish, -0.12));
  body.addColorStop(1, shade(finish, -0.3));
  context.fillStyle = body;
  roundRect(context, x, y, w, h, radius);
  context.fill();
  context.strokeStyle = dark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.25)";
  context.lineWidth = 1 * scale;
  roundRect(context, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  context.stroke();

  // Side buttons.
  context.fillStyle = shade(finish, -0.28);
  roundRect(context, x - 2 * scale, y + 226 * scale, 4 * scale, 70 * scale, 2 * scale);
  context.fill();
  roundRect(context, x - 2 * scale, y + 312 * scale, 4 * scale, 70 * scale, 2 * scale);
  context.fill();
  roundRect(context, x + w - 2 * scale, y + 270 * scale, 4 * scale, 104 * scale, 2 * scale);
  context.fill();

  // Antenna bands.
  context.strokeStyle = dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.14)";
  context.lineWidth = 1 * scale;
  [0.08, 0.92].forEach((ratio) => {
    context.beginPath();
    context.moveTo(x - 1 * scale, y + h * ratio);
    context.lineTo(x + 5 * scale, y + h * ratio);
    context.moveTo(x + w + 1 * scale, y + h * ratio);
    context.lineTo(x + w - 5 * scale, y + h * ratio);
    context.stroke();
  });

  // Glass bezel and screen.
  const bezel = 12 * scale;
  context.fillStyle = "#07080a";
  roundRect(context, x + bezel, y + bezel, w - bezel * 2, h - bezel * 2, radius - bezel * 0.7);
  context.fill();
  const inset = (android ? 20 : 22) * scale;
  const sx = x + inset;
  const sy = y + inset;
  const sw = w - inset * 2;
  const sh = h - inset * 2;
  context.save();
  roundRect(context, sx, sy, sw, sh, radius - inset * 0.65);
  context.clip();
  context.fillStyle = "#ffffff";
  context.fillRect(sx, sy, sw, sh);
  drawCover(context, image, sx, sy, sw, sh);
  const glare = context.createLinearGradient(sx, sy, sx + sw * 0.8, sy + sh * 0.7);
  glare.addColorStop(0, "rgba(255,255,255,0.1)");
  glare.addColorStop(0.45, "rgba(255,255,255,0.015)");
  glare.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = glare;
  context.fillRect(sx, sy, sw, sh);
  context.restore();

  if (story) {
    const gradient = context.createLinearGradient(0, y + h * 0.5, 0, y + h);
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,0.78)");
    context.fillStyle = gradient;
    context.fillRect(sx, y + h * 0.42, sw, h * 0.58);
    const name = String(values.name ?? "Alex Morgan");
    const handle = String(values.handle ?? "@alexmakes");
    // Header progress.
    context.fillStyle = "rgba(255,255,255,0.9)";
    roundRect(context, x + 34 * scale, y + 30 * scale, (w - 100 * scale) * 0.42, 3 * scale, 1.5 * scale);
    context.fill();
    context.fillStyle = "rgba(255,255,255,0.3)";
    roundRect(
      context,
      x + 34 * scale + (w - 100 * scale) * 0.45,
      y + 30 * scale,
      (w - 100 * scale) * 0.55,
      3 * scale,
      1.5 * scale,
    );
    context.fill();
    // Profile avatar with ring.
    context.beginPath();
    context.arc(x + w - 62 * scale, y + h - 102 * scale, 25 * scale, 0, Math.PI * 2);
    context.fillStyle = "rgba(255,255,255,0.22)";
    context.fill();
    context.strokeStyle = "rgba(255,255,255,0.85)";
    context.lineWidth = 2 * scale;
    context.stroke();
    context.fillStyle = "#fff";
    context.font = `600 ${Math.round(15 * scale)}px system-ui, sans-serif`;
    context.textAlign = "center";
    context.fillText(initials(name), x + w - 62 * scale, y + h - 96 * scale);
    context.textAlign = "left";
    context.fillStyle = "#fff";
    context.font = `600 ${Math.round(21 * scale)}px system-ui, sans-serif`;
    context.fillText(name, x + 52 * scale, y + h - 106 * scale);
    context.fillStyle = "rgba(255,255,255,0.72)";
    context.font = `400 ${Math.round(15 * scale)}px system-ui, sans-serif`;
    context.fillText(handle, x + 52 * scale, y + h - 80 * scale);
  } else {
    // Optional status bar, with a soft scrim so it stays legible on light art.
    if (Boolean(values.statusBar)) {
      const time = String(values.time ?? "9:41");
      const scrim = context.createLinearGradient(0, sy, 0, sy + 120 * scale);
      scrim.addColorStop(0, "rgba(0,0,0,0.34)");
      scrim.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = scrim;
      context.fillRect(sx, sy, sw, 120 * scale);
      context.fillStyle = "rgba(255,255,255,0.98)";
      context.font = `600 ${Math.round(14 * scale)}px system-ui, sans-serif`;
      context.fillText(time, x + 42 * scale, y + 62 * scale);
      // Signal, Wi-Fi and battery glyphs.
      const iconX = x + w - 108 * scale;
      context.fillRect(iconX, y + 54 * scale, 3 * scale, 8 * scale);
      context.fillRect(iconX + 5 * scale, y + 51 * scale, 3 * scale, 11 * scale);
      context.fillRect(iconX + 10 * scale, y + 48 * scale, 3 * scale, 14 * scale);
      context.strokeStyle = "rgba(255,255,255,0.9)";
      context.lineWidth = 1.4 * scale;
      context.beginPath();
      context.arc(iconX + 30 * scale, y + 57 * scale, 6 * scale, Math.PI * 1.1, Math.PI * 1.9);
      context.stroke();
      context.strokeRect(iconX + 46 * scale, y + 50 * scale, 18 * scale, 10 * scale);
      context.fillRect(iconX + 47 * scale, y + 51 * scale, 12 * scale, 8 * scale);
    }

    if (android) {
      context.fillStyle = "#050505";
      context.beginPath();
      context.arc(x + w / 2, y + 52 * scale, 9 * scale, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "rgba(90,140,190,0.55)";
      context.beginPath();
      context.arc(x + w / 2, y + 52 * scale, 4.5 * scale, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillStyle = "#050505";
      roundRect(context, x + w / 2 - 62 * scale, y + 42 * scale, 124 * scale, 34 * scale, 17 * scale);
      context.fill();
      context.fillStyle = "#111a24";
      context.beginPath();
      context.arc(x + w / 2 + 44 * scale, y + 59 * scale, 4 * scale, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "rgba(120,170,220,0.35)";
      context.beginPath();
      context.arc(x + w / 2 + 43 * scale, y + 58 * scale, 1.8 * scale, 0, Math.PI * 2);
      context.fill();
    }

    // Home indicator.
    context.fillStyle = "rgba(255,255,255,0.9)";
    if (android) {
      [-30, 0, 30].forEach((offset) => {
        roundRect(
          context,
          x + w / 2 + offset * scale - 7 * scale,
          y + h - 22 * scale,
          14 * scale,
          4 * scale,
          2 * scale,
        );
        context.fill();
      });
    } else {
      roundRect(context, x + w / 2 - 60 * scale, y + h - 24 * scale, 120 * scale, 5 * scale, 2.5 * scale);
      context.fill();
    }
  }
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
  const mac = String(values.style ?? "macbook") !== "windows";
  const w = mac ? 1120 : 1160;
  const h = mac ? 700 : 660;
  const x = (W - w) / 2;
  const y = mac ? 170 : 190;
  const finish = String(values.device ?? (mac ? "#d8dad6" : "#2a2d33"));
  const shadow = toNumber(values.shadow, 0.5);
  const radius = mac ? 22 : 12;
  const bezel = mac ? 16 : 12;
  const chin = mac ? 24 : 30;
  const screenX = x + bezel;
  const screenY = y + bezel;
  const screenW = w - bezel * 2;
  const screenH = h - bezel - chin;
  const baseTop = y + h;
  const baseDepth = mac ? 74 : 82;
  const spread = mac ? 72 : 90;

  // Floor contact shadow.
  context.save();
  context.filter = `blur(${20 + shadow * 22}px)`;
  context.fillStyle = `rgba(20,21,15,${0.22 + shadow * 0.2})`;
  context.beginPath();
  context.ellipse(
    W / 2,
    baseTop + baseDepth + 26,
    (w + spread * 2) * 0.48,
    22,
    0,
    0,
    Math.PI * 2,
  );
  context.fill();
  context.restore();
  deviceShadow(context, x - 30, y + 8, w + 60, h + baseDepth, shadow);

  // Lid body with a soft aluminium gradient.
  const body = context.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, shade(finish, 0.2));
  body.addColorStop(0.45, finish);
  body.addColorStop(1, shade(finish, -0.18));
  context.fillStyle = body;
  roundRect(context, x, y, w, h, radius);
  context.fill();

  // Top rim highlight and outer edge.
  context.save();
  roundRect(context, x, y, w, h, radius);
  context.clip();
  context.fillStyle = "rgba(255,255,255,0.34)";
  context.fillRect(x, y, w, 2);
  context.fillStyle = "rgba(255,255,255,0.12)";
  context.fillRect(x, y, 2, h);
  context.fillStyle = "rgba(0,0,0,0.12)";
  context.fillRect(x + w - 2, y, 2, h);
  context.fillStyle = "rgba(0,0,0,0.14)";
  context.fillRect(x, y + h - 2, w, 2);
  context.restore();
  context.strokeStyle = "rgba(0,0,0,0.24)";
  context.lineWidth = 1;
  roundRect(context, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  context.stroke();

  // Glass bezel with an inner recess.
  context.fillStyle = "#0a0b0d";
  roundRect(
    context,
    screenX,
    screenY,
    screenW,
    screenH + chin - bezel,
    mac ? 12 : 6,
  );
  context.fill();
  // Screen: flush to the bezel, with a subtle glare.
  context.save();
  roundRect(context, screenX + 3, screenY + 3, screenW - 6, screenH - 6, mac ? 7 : 3);
  context.clip();
  context.fillStyle = "#ffffff";
  context.fillRect(screenX, screenY, screenW, screenH);
  drawCover(context, image, screenX, screenY, screenW, screenH);
  const glare = context.createLinearGradient(
    screenX,
    screenY,
    screenX + screenW * 0.72,
    screenY + screenH,
  );
  glare.addColorStop(0, "rgba(255,255,255,0.12)");
  glare.addColorStop(0.42, "rgba(255,255,255,0.02)");
  glare.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = glare;
  context.fillRect(screenX, screenY, screenW, screenH);
  const vignette = context.createRadialGradient(
    screenX + screenW / 2,
    screenY + screenH / 2,
    screenH * 0.2,
    screenX + screenW / 2,
    screenY + screenH / 2,
    screenW * 0.72,
  );
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.12)");
  context.fillStyle = vignette;
  context.fillRect(screenX, screenY, screenW, screenH);
  context.restore();

  // Camera dot.
  context.fillStyle = "#16171a";
  context.beginPath();
  context.arc(x + w / 2, screenY - 6, mac ? 3.2 : 2.8, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgba(255,255,255,0.28)";
  context.beginPath();
  context.arc(x + w / 2 - 1, screenY - 7, 1, 0, Math.PI * 2);
  context.fill();

  // Chin detail: a thin speaker grille on the Windows lid.
  if (!mac) {
    context.fillStyle = "rgba(255,255,255,0.08)";
    for (let index = 0; index < 3; index++) {
      roundRect(
        context,
        x + w / 2 - 44 + index * 32,
        screenY + screenH + 10,
        20,
        2,
        1,
      );
      context.fill();
    }
  }

  // Hinge barrel.
  context.fillStyle = shade(finish, -0.3);
  roundRect(context, x + 58, baseTop - 7, w - 116, 15, 7.5);
  context.fill();
  context.fillStyle = "rgba(255,255,255,0.2)";
  roundRect(context, x + 66, baseTop - 5, w - 132, 2, 1);
  context.fill();

  // Base / keyboard deck in a slight top-down perspective.
  const base = context.createLinearGradient(x, baseTop, x, baseTop + baseDepth);
  base.addColorStop(0, shade(finish, 0.26));
  base.addColorStop(0.38, shade(finish, 0.05));
  base.addColorStop(1, shade(finish, -0.28));
  context.fillStyle = base;
  context.beginPath();
  context.moveTo(x - spread + 20, baseTop + 4);
  context.lineTo(x + w + spread - 20, baseTop + 4);
  context.lineTo(x + w + spread, baseTop + baseDepth);
  context.lineTo(x - spread, baseTop + baseDepth);
  context.closePath();
  context.fill();
  context.strokeStyle = "rgba(0,0,0,0.22)";
  context.lineWidth = 1;
  context.stroke();

  // Keyboard well and keys.
  const deckX = x - spread + 44;
  const deckW = w + (spread - 44) * 2;
  const deckY = baseTop + 12;
  const deckH = baseDepth * 0.54;
  context.fillStyle = mac ? "rgba(20,21,15,0.5)" : "rgba(0,0,0,0.48)";
  roundRect(context, deckX, deckY, deckW, deckH, 7);
  context.fill();
  context.save();
  roundRect(context, deckX + 4, deckY + 4, deckW - 8, deckH - 8, 5);
  context.clip();
  const cols = 15;
  const rows = 4;
  const gap = 4;
  const keyW = (deckW - gap * (cols + 1)) / cols;
  const keyH = (deckH - gap * (rows + 1)) / rows;
  context.fillStyle = mac
    ? "rgba(255,255,255,0.16)"
    : "rgba(255,255,255,0.1)";
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      roundRect(
        context,
        deckX + gap + col * (keyW + gap),
        deckY + gap + row * (keyH + gap),
        keyW,
        keyH,
        2,
      );
      context.fill();
    }
  }
  context.restore();

  // Trackpad.
  const trackW = Math.min(280, deckW * 0.26);
  const trackH = baseDepth * 0.18;
  context.fillStyle = mac
    ? "rgba(20,21,15,0.08)"
    : "rgba(255,255,255,0.07)";
  roundRect(
    context,
    x + w / 2 - trackW / 2,
    deckY + deckH + 8,
    trackW,
    trackH,
    5,
  );
  context.fill();
  context.strokeStyle = "rgba(0,0,0,0.16)";
  context.lineWidth = 1;
  context.stroke();

  // Front lip highlight and thumb notch.
  context.fillStyle = "rgba(255,255,255,0.3)";
  roundRect(
    context,
    x - spread + 16,
    baseTop + baseDepth - 5,
    w + (spread - 16) * 2,
    2,
    1,
  );
  context.fill();
  context.fillStyle = "rgba(0,0,0,0.18)";
  roundRect(context, x + w / 2 - 44, baseTop + 4, 88, 4, 2);
  context.fill();

  // Small rubber feet.
  context.fillStyle = "rgba(0,0,0,0.4)";
  roundRect(context, x - spread + 34, baseTop + baseDepth, 46, 4, 2);
  context.fill();
  roundRect(context, x + w + spread - 80, baseTop + baseDepth, 46, 4, 2);
  context.fill();
}

function drawTablet(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const landscape = String(values.orientation ?? "portrait") === "landscape";
  const w = landscape ? 980 : 720;
  const h = landscape ? 720 : 980;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  const finish = String(values.device ?? "#20211c");
  const shadow = toNumber(values.shadow, 0.5);
  const dark = isDark(finish);
  const radius = 34;

  deviceShadow(context, x, y, w, h, shadow);

  const body = context.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, shade(finish, 0.24));
  body.addColorStop(0.5, finish);
  body.addColorStop(1, shade(finish, -0.24));
  context.fillStyle = body;
  roundRect(context, x, y, w, h, radius);
  context.fill();
  context.strokeStyle = dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.24)";
  context.lineWidth = 1;
  roundRect(context, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  context.stroke();

  // Buttons on the right edge.
  context.fillStyle = shade(finish, -0.26);
  roundRect(context, x + w - 2, y + 120, 4, 54, 2);
  context.fill();
  roundRect(context, x + w - 2, y + 186, 4, 54, 2);
  context.fill();

  // Screen.
  const bezel = 18;
  context.fillStyle = "#07080a";
  roundRect(context, x + bezel, y + bezel, w - bezel * 2, h - bezel * 2, 20);
  context.fill();
  const sx = x + bezel + 5;
  const sy = y + bezel + 5;
  const sw = w - (bezel + 5) * 2;
  const sh = h - (bezel + 5) * 2;
  context.save();
  roundRect(context, sx, sy, sw, sh, 15);
  context.clip();
  context.fillStyle = "#ffffff";
  context.fillRect(sx, sy, sw, sh);
  drawCover(context, image, sx, sy, sw, sh);
  const glare = context.createLinearGradient(sx, sy, sx + sw, sy + sh * 0.8);
  glare.addColorStop(0, "rgba(255,255,255,0.09)");
  glare.addColorStop(0.5, "rgba(255,255,255,0)");
  context.fillStyle = glare;
  context.fillRect(sx, sy, sw, sh);

  if (Boolean(values.notch)) {
    context.fillStyle = "#050505";
    roundRect(context, x + w / 2 - 48, sy, 96, 18, 9);
    context.fill();
  }
  if (Boolean(values.homeIndicator)) {
    context.fillStyle = "rgba(255,255,255,0.88)";
    roundRect(context, x + w / 2 - 56, sy + sh - 14, 112, 4, 2);
    context.fill();
  }
  context.restore();

  // Camera dot.
  if (!Boolean(values.notch)) {
    context.fillStyle = "#1b1c20";
    context.beginPath();
    context.arc(x + w / 2, y + bezel - 7, 3, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(255,255,255,0.22)";
    context.beginPath();
    context.arc(x + w / 2 - 1, y + bezel - 8, 1, 0, Math.PI * 2);
    context.fill();
  }
}

type MonitorOptions = {
  stand?: boolean;
  dim?: number;
};

function drawMonitorAt(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
  x: number,
  y: number,
  scale: number,
  options: MonitorOptions = {},
) {
  const w = 1160 * scale;
  const h = 680 * scale;
  const finish = String(values.device ?? "#20211c");
  const shadow = toNumber(values.shadow, 0.5);
  const dark = isDark(finish);
  const stand = options.stand !== false;
  const neckH = stand ? 122 * scale : 0;
  const radius = 18 * scale;

  deviceShadow(context, x, y, w, h + neckH + 24 * scale, shadow);

  const shell = context.createLinearGradient(x, y, x, y + h);
  shell.addColorStop(0, shade(finish, 0.26));
  shell.addColorStop(0.55, finish);
  shell.addColorStop(1, shade(finish, -0.24));
  context.fillStyle = shell;
  roundRect(context, x, y, w, h, radius);
  context.fill();
  context.strokeStyle = dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.24)";
  context.lineWidth = 1;
  roundRect(context, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  context.stroke();

  // Screen with a thin bezel.
  const bezel = 14 * scale;
  const chin = 12 * scale;
  const sx = x + bezel;
  const sy = y + bezel;
  const sw = w - bezel * 2;
  const sh = h - bezel - chin;
  context.fillStyle = "#060708";
  roundRect(context, sx - 3, sy - 3, sw + 6, sh + 6, 6 * scale);
  context.fill();
  context.save();
  roundRect(context, sx, sy, sw, sh, 4 * scale);
  context.clip();
  context.fillStyle = "#ffffff";
  context.fillRect(sx, sy, sw, sh);
  drawCover(context, image, sx, sy, sw, sh);
  const glare = context.createLinearGradient(sx, sy, sx + sw * 0.7, sy + sh);
  glare.addColorStop(0, "rgba(255,255,255,0.08)");
  glare.addColorStop(0.5, "rgba(255,255,255,0)");
  context.fillStyle = glare;
  context.fillRect(sx, sy, sw, sh);
  if (options.dim) {
    context.fillStyle = `rgba(0,0,0,${options.dim})`;
    context.fillRect(sx, sy, sw, sh);
  }
  context.restore();

  // Camera dot and chin accent.
  context.fillStyle = "#1a1b1e";
  context.beginPath();
  context.arc(x + w / 2, y + bezel / 2, 2.4 * scale, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.14)";
  roundRect(context, x + w / 2 - 26 * scale, y + h - chin + 4 * scale, 52 * scale, 2 * scale, 1);
  context.fill();

  if (stand) {
    const neckW = 76 * scale;
    const neckX = x + w / 2 - neckW / 2;
    const neckY = y + h;
    const neck = context.createLinearGradient(neckX, 0, neckX + neckW, 0);
    neck.addColorStop(0, shade(finish, -0.28));
    neck.addColorStop(0.5, shade(finish, 0.12));
    neck.addColorStop(1, shade(finish, -0.3));
    context.fillStyle = neck;
    context.beginPath();
    context.moveTo(neckX, neckY);
    context.lineTo(neckX + neckW, neckY);
    context.lineTo(neckX + neckW + 16 * scale, neckY + neckH);
    context.lineTo(neckX - 16 * scale, neckY + neckH);
    context.closePath();
    context.fill();

    // Base plate.
    const baseW = 330 * scale;
    const baseY = neckY + neckH;
    const base = context.createLinearGradient(0, baseY, 0, baseY + 18 * scale);
    base.addColorStop(0, shade(finish, 0.18));
    base.addColorStop(1, shade(finish, -0.26));
    context.fillStyle = base;
    roundRect(context, x + w / 2 - baseW / 2, baseY, baseW, 16 * scale, 8 * scale);
    context.fill();
    context.fillStyle = "rgba(255,255,255,0.16)";
    roundRect(context, x + w / 2 - baseW / 2 + 16 * scale, baseY + 2 * scale, baseW - 32 * scale, 2 * scale, 1);
    context.fill();
  } else {
    // Floating screens get a soft glow instead of a stand.
    const glow = context.createLinearGradient(0, y + h, 0, y + h + 60 * scale);
    glow.addColorStop(0, "rgba(255,255,255,0.08)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = glow;
    context.fillRect(x + 20 * scale, y + h, w - 40 * scale, 60 * scale);
  }
}

function drawMonitor(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  drawMonitorAt(context, image, values, 220, 210, 1, {
    stand: String(values.stand ?? "desk") !== "floating",
  });
}

function drawDualMonitor(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  // A subtle desk plane grounds the two screens.
  const desk = context.createLinearGradient(0, 760, 0, H);
  desk.addColorStop(0, "rgba(255,255,255,0.05)");
  desk.addColorStop(0.4, "rgba(20,21,15,0.06)");
  desk.addColorStop(1, "rgba(20,21,15,0.16)");
  context.fillStyle = desk;
  context.fillRect(0, 760, W, H - 760);
  context.fillStyle = "rgba(255,255,255,0.18)";
  context.fillRect(0, 760, W, 1);

  const scale = 0.62;
  const width = 1160 * scale;
  const gap = 46;
  const left = (W - (width * 2 + gap)) / 2;
  const stand = String(values.stand ?? "desk") !== "floating";
  drawMonitorAt(context, image, values, left, 290, scale, { stand, dim: 0.12 });
  drawMonitorAt(context, image, values, left + width + gap, 250, scale, { stand });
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

function drawGrain(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  amount: number,
) {
  if (amount <= 0) return;
  const count = Math.min(5000, Math.round(width * height * 0.004 * amount));
  const alpha = 0.035 + amount * 0.06;
  context.save();
  for (let index = 0; index < count; index++) {
    const px = x + ((index * 0.61803398875) % 1) * width;
    const py = y + ((index * 0.75487766625) % 1) * height;
    context.fillStyle =
      index % 2
        ? `rgba(255,255,255,${alpha})`
        : `rgba(20,21,15,${alpha})`;
    context.fillRect(px, py, 1, 1);
  }
  context.restore();
}

function drawPoster(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  // Wall with a soft vignette and top light.
  const wall = context.createLinearGradient(0, 0, W, H);
  wall.addColorStop(0, "#ddd6c7");
  wall.addColorStop(1, "#b9b09e");
  context.fillStyle = wall;
  context.fillRect(0, 0, W, H);
  const vignette = context.createRadialGradient(
    W / 2,
    H * 0.38,
    160,
    W / 2,
    H * 0.38,
    980,
  );
  vignette.addColorStop(0, "rgba(255,255,255,0.08)");
  vignette.addColorStop(1, "rgba(20,21,15,0.2)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, W, H);
  context.fillStyle = "rgba(255,255,255,0.18)";
  context.fillRect(0, 0, W, 80);

  const w = 720;
  const h = 920;
  const x = (W - w) / 2;
  const y = 120;

  // Drop shadow.
  context.save();
  context.filter = "blur(38px)";
  context.fillStyle = "rgba(20,21,15,0.32)";
  roundRect(context, x - 8, y + 26, w + 64, h + 64, 6);
  context.fill();
  context.restore();

  // Frame with a dark bevel.
  const fx = x - 24;
  const fy = y - 24;
  const fw = w + 48;
  const fh = h + 48;
  const frame = context.createLinearGradient(fx, fy, fx + fw, fy + fh);
  frame.addColorStop(0, "#45413a");
  frame.addColorStop(0.45, "#1c1a16");
  frame.addColorStop(1, "#3a352d");
  context.fillStyle = frame;
  roundRect(context, fx, fy, fw, fh, 4);
  context.fill();
  context.strokeStyle = "rgba(0,0,0,0.35)";
  context.lineWidth = 1;
  context.stroke();
  context.strokeStyle = "rgba(255,255,255,0.16)";
  roundRect(context, fx + 2, fy + 2, fw - 4, fh - 4, 3);
  context.stroke();

  // Mat and print edge.
  context.fillStyle = "#f6f1e6";
  context.fillRect(x - 5, y - 5, w + 10, h + 10);
  context.fillStyle = "rgba(20,21,15,0.08)";
  context.fillRect(x + 19, y + 19, w - 38, h - 38);
  context.fillStyle = "#ffffff";
  context.fillRect(x + 24, y + 24, w - 48, h - 48);

  // Artwork, contained so the whole design stays visible.
  context.save();
  context.beginPath();
  context.rect(x + 24, y + 24, w - 48, h - 48);
  context.clip();
  drawContain(context, image, x + 24, y + 24, w - 48, h - 48);
  // Glass glare across the print.
  const glare = context.createLinearGradient(x, y, x + w * 0.85, y + h * 0.7);
  glare.addColorStop(0, "rgba(255,255,255,0.14)");
  glare.addColorStop(0.35, "rgba(255,255,255,0.02)");
  glare.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = glare;
  context.fillRect(x + 24, y + 24, w - 48, h - 48);
  drawGrain(
    context,
    x + 24,
    y + 24,
    w - 48,
    h - 48,
    toNumber(values.grain, 0.25),
  );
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
  context.filter = "blur(34px)";
  context.fillStyle = "rgba(20,21,15,0.26)";
  context.beginPath();
  context.ellipse(W / 2, 1004, 400, 46, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  const bodyPath = () => {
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
  };

  const fabric = context.createLinearGradient(0, 160, 0, 1010);
  fabric.addColorStop(0, shade(shirt, 0.1));
  fabric.addColorStop(0.55, shirt);
  fabric.addColorStop(1, shade(shirt, -0.08));
  bodyPath();
  context.fillStyle = fabric;
  context.fill();
  context.strokeStyle = "rgba(0,0,0,0.14)";
  context.lineWidth = 2;
  context.stroke();

  // Fabric folds and edge shading, clipped to the shirt.
  context.save();
  bodyPath();
  context.clip();
  const fold = context.createLinearGradient(520, 0, 1080, 0);
  fold.addColorStop(0, "rgba(0,0,0,0.16)");
  fold.addColorStop(0.14, "rgba(255,255,255,0.1)");
  fold.addColorStop(0.42, "rgba(0,0,0,0.02)");
  fold.addColorStop(0.62, "rgba(255,255,255,0.08)");
  fold.addColorStop(0.86, "rgba(0,0,0,0.06)");
  fold.addColorStop(1, "rgba(0,0,0,0.18)");
  context.fillStyle = fold;
  context.fillRect(330, 150, 950, 880);
  // Soft diagonal folds.
  [0.3, 0.52, 0.7].forEach((ratio, index) => {
    const foldLine = context.createLinearGradient(
      560 + ratio * 480,
      300,
      560 + ratio * 480 + 80,
      1000,
    );
    foldLine.addColorStop(0, "rgba(0,0,0,0)");
    foldLine.addColorStop(0.5, index % 2 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)");
    foldLine.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = foldLine;
    context.fillRect(560 + ratio * 480 - 20, 280, 120, 740);
  });
  drawGrain(context, 330, 150, 950, 880, toNumber(values.grain, 0.25));
  context.restore();

  // Side and sleeve seams.
  context.strokeStyle = "rgba(0,0,0,0.16)";
  context.lineWidth = 2;
  context.setLineDash([7, 7]);
  context.beginPath();
  context.moveTo(560, 470);
  context.lineTo(560, 1002);
  context.moveTo(1040, 470);
  context.lineTo(1040, 1002);
  context.moveTo(600, 236);
  context.lineTo(470, 500);
  context.moveTo(1000, 236);
  context.lineTo(1130, 500);
  context.stroke();
  context.setLineDash([]);
  context.strokeStyle = "rgba(255,255,255,0.22)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(562, 470);
  context.lineTo(562, 1002);
  context.moveTo(1038, 470);
  context.lineTo(1038, 1002);
  context.stroke();

  // Ribbed collar.
  context.strokeStyle = shade(shirt, -0.14);
  context.lineWidth = 12;
  context.beginPath();
  context.ellipse(800, 204, 101, 27, 0, 0, Math.PI);
  context.stroke();
  context.strokeStyle = "rgba(0,0,0,0.12)";
  context.lineWidth = 2;
  context.beginPath();
  context.ellipse(800, 204, 100, 26, 0, 0, Math.PI);
  context.stroke();

  // Hem shadow.
  const hem = context.createLinearGradient(0, 960, 0, 1010);
  hem.addColorStop(0, "rgba(0,0,0,0)");
  hem.addColorStop(1, "rgba(0,0,0,0.12)");
  context.fillStyle = hem;
  context.fillRect(560, 960, 480, 50);

  // Print area.
  context.save();
  context.beginPath();
  context.rect(640, 360, 320, 360);
  context.clip();
  drawContain(context, image, 640, 360, 320, 360);
  context.fillStyle = "rgba(20,21,15,0.04)";
  context.fillRect(640, 360, 320, 360);
  context.restore();
}

function drawTote(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const bag = String(values.bag ?? "#ede5d3");
  context.save();
  context.filter = "blur(32px)";
  context.fillStyle = "rgba(20,21,15,0.24)";
  context.beginPath();
  context.ellipse(800, 1036, 340, 38, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  // Handles with a soft shadow and a highlight.
  context.save();
  context.translate(0, 6);
  context.strokeStyle = "rgba(20,21,15,0.18)";
  context.lineWidth = 30;
  context.beginPath();
  context.arc(800, 350, 170, Math.PI, Math.PI * 2);
  context.stroke();
  context.restore();
  context.strokeStyle = shade(bag, -0.08);
  context.lineWidth = 28;
  context.beginPath();
  context.arc(800, 350, 170, Math.PI, Math.PI * 2);
  context.stroke();
  context.strokeStyle = "rgba(255,255,255,0.22)";
  context.lineWidth = 3;
  context.beginPath();
  context.arc(800, 344, 170, Math.PI * 1.05, Math.PI * 1.95);
  context.stroke();

  // Body with a canvas gradient.
  const body = context.createLinearGradient(480, 470, 1120, 990);
  body.addColorStop(0, shade(bag, 0.08));
  body.addColorStop(0.5, bag);
  body.addColorStop(1, shade(bag, -0.12));
  context.fillStyle = body;
  roundRect(context, 480, 470, 640, 520, 12);
  context.fill();
  context.strokeStyle = "rgba(0,0,0,0.14)";
  context.lineWidth = 2;
  context.stroke();

  context.save();
  roundRect(context, 480, 470, 640, 520, 12);
  context.clip();
  // Print area.
  drawContain(context, image, 620, 570, 360, 320);
  const fold = context.createLinearGradient(480, 0, 1120, 0);
  fold.addColorStop(0, "rgba(0,0,0,0.16)");
  fold.addColorStop(0.16, "rgba(255,255,255,0.08)");
  fold.addColorStop(0.5, "rgba(0,0,0,0.01)");
  fold.addColorStop(0.84, "rgba(255,255,255,0.05)");
  fold.addColorStop(1, "rgba(0,0,0,0.18)");
  context.fillStyle = fold;
  context.fillRect(480, 470, 640, 520);
  drawGrain(context, 480, 470, 640, 520, toNumber(values.grain, 0.25));
  // Stitched seam.
  context.strokeStyle = "rgba(0,0,0,0.18)";
  context.lineWidth = 2;
  context.setLineDash([8, 8]);
  roundRect(context, 500, 490, 600, 480, 8);
  context.stroke();
  context.setLineDash([]);
  // Top hem.
  context.fillStyle = "rgba(0,0,0,0.1)";
  context.fillRect(480, 470, 640, 16);
  context.fillStyle = "rgba(255,255,255,0.12)";
  context.fillRect(480, 486, 640, 2);
  context.restore();
}

function drawBook(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const cover = String(values.cover ?? "#14150f");
  context.save();
  context.filter = "blur(38px)";
  context.fillStyle = "rgba(20,21,15,0.3)";
  context.beginPath();
  context.ellipse(800, 1036, 380, 46, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  // Page block with individual page edges.
  const pages = context.createLinearGradient(900, 0, 1000, 0);
  pages.addColorStop(0, "#d8d0bf");
  pages.addColorStop(0.55, "#f2ecdd");
  pages.addColorStop(1, "#cfc6b4");
  context.fillStyle = pages;
  roundRect(context, 900, 210, 96, 800, 3);
  context.fill();
  context.strokeStyle = "rgba(0,0,0,0.1)";
  context.lineWidth = 1;
  for (let line = 0; line < 16; line++) {
    const y = 226 + line * 49;
    context.beginPath();
    context.moveTo(906, y);
    context.lineTo(992, y);
    context.stroke();
  }

  // Cover with a subtle board gradient.
  const coverGradient = context.createLinearGradient(420, 180, 920, 1020);
  coverGradient.addColorStop(0, shade(cover, 0.16));
  coverGradient.addColorStop(0.55, cover);
  coverGradient.addColorStop(1, shade(cover, -0.2));
  context.fillStyle = coverGradient;
  roundRect(context, 420, 180, 500, 840, 8);
  context.fill();
  context.save();
  roundRect(context, 420, 180, 500, 840, 8);
  context.clip();
  drawCover(context, image, 420, 180, 500, 840);
  context.fillStyle = "rgba(0,0,0,0.34)";
  context.fillRect(420, 180, 500, 840);
  // Cover sheen.
  const sheen = context.createLinearGradient(430, 180, 760, 900);
  sheen.addColorStop(0, "rgba(255,255,255,0.1)");
  sheen.addColorStop(0.5, "rgba(255,255,255,0)");
  context.fillStyle = sheen;
  context.fillRect(420, 180, 500, 840);
  context.restore();

  context.fillStyle = "#f5f3ec";
  context.font = "500 44px Georgia, serif";
  wrap(context, String(values.title ?? ""), 400)
    .slice(0, 2)
    .forEach((line, index) => context.fillText(line, 470, 360 + index * 54));
  context.fillStyle = "rgba(245,243,236,0.68)";
  context.font = "400 18px system-ui, sans-serif";
  context.fillText(String(values.author ?? ""), 470, 940);

  // Spine with a hinge highlight.
  const spine = context.createLinearGradient(420, 0, 470, 0);
  spine.addColorStop(0, "rgba(0,0,0,0.42)");
  spine.addColorStop(0.6, "rgba(0,0,0,0.18)");
  spine.addColorStop(1, "rgba(255,255,255,0.06)");
  context.fillStyle = spine;
  context.fillRect(420, 180, 42, 840);
  context.fillStyle = "rgba(255,255,255,0.12)";
  context.fillRect(460, 182, 2, 836);
  // Cover edge highlight.
  context.strokeStyle = "rgba(255,255,255,0.16)";
  context.lineWidth = 1;
  roundRect(context, 421, 181, 498, 838, 7);
  context.stroke();
}

function drawBox(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const box = String(values.box ?? "#d9c8ff");
  const x = 480;
  const y = 220;
  const w = 500;
  const h = 640;
  const depthX = 150;
  const depthY = 80;
  const frontY = y + depthY;

  context.save();
  context.filter = "blur(34px)";
  context.fillStyle = "rgba(20,21,15,0.3)";
  context.beginPath();
  context.ellipse(800, frontY + h + 24, 360, 44, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  // Top face: back edge sits higher than the front edge.
  const top = context.createLinearGradient(x, y, x + w + depthX, frontY);
  top.addColorStop(0, shade(box, 0.3));
  top.addColorStop(1, shade(box, 0.08));
  context.fillStyle = top;
  context.beginPath();
  context.moveTo(x + depthX, y);
  context.lineTo(x + w + depthX, y);
  context.lineTo(x + w, frontY);
  context.lineTo(x, frontY);
  context.closePath();
  context.fill();

  // Side face.
  const side = context.createLinearGradient(x + w, frontY, x + w + depthX, y + h);
  side.addColorStop(0, shade(box, -0.16));
  side.addColorStop(1, shade(box, -0.34));
  context.fillStyle = side;
  context.beginPath();
  context.moveTo(x + w, frontY);
  context.lineTo(x + w + depthX, y);
  context.lineTo(x + w + depthX, y + h);
  context.lineTo(x + w, frontY + h);
  context.closePath();
  context.fill();

  // Front face.
  const front = context.createLinearGradient(x, frontY, x, frontY + h);
  front.addColorStop(0, shade(box, 0.08));
  front.addColorStop(1, shade(box, -0.1));
  context.fillStyle = front;
  context.fillRect(x, frontY, w, h);
  context.save();
  context.beginPath();
  context.rect(x, frontY, w, h);
  context.clip();
  drawCover(context, image, x, frontY, w, h);
  context.fillStyle = "rgba(0,0,0,0.28)";
  context.fillRect(x, frontY, w, h);
  // Edge shading on the print.
  const edge = context.createLinearGradient(x, 0, x + w, 0);
  edge.addColorStop(0, "rgba(0,0,0,0.16)");
  edge.addColorStop(0.12, "rgba(255,255,255,0.05)");
  edge.addColorStop(0.88, "rgba(255,255,255,0.03)");
  edge.addColorStop(1, "rgba(0,0,0,0.18)");
  context.fillStyle = edge;
  context.fillRect(x, frontY, w, h);
  context.restore();

  // Crisp edges catch the light.
  context.strokeStyle = "rgba(255,255,255,0.3)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(x + depthX, y);
  context.lineTo(x + w + depthX, y);
  context.moveTo(x, frontY);
  context.lineTo(x + w, frontY);
  context.moveTo(x, frontY);
  context.lineTo(x, frontY + h);
  context.stroke();
  context.strokeStyle = "rgba(0,0,0,0.2)";
  context.beginPath();
  context.moveTo(x + w, frontY);
  context.lineTo(x + w, frontY + h);
  context.moveTo(x, frontY + h);
  context.lineTo(x + w, frontY + h);
  context.stroke();

  context.fillStyle = "#ffffff";
  context.font = "700 36px system-ui, sans-serif";
  context.fillText(String(values.brand ?? ""), x + 44, frontY + h - 100);
  context.font = "400 17px system-ui, sans-serif";
  context.fillStyle = "rgba(255,255,255,0.65)";
  context.fillText(String(values.caption ?? ""), x + 44, frontY + h - 68);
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
    case "tablet":
      drawTablet(context, image, values);
      break;
    case "monitor":
      drawMonitor(context, image, values);
      break;
    case "dual-monitor":
      drawDualMonitor(context, image, values);
      break;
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

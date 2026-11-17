import { roundRect, drawCover, W, deviceShadow } from "./canvas";
import type { Values } from "./types";
import { toNumber } from "../../utils";
import { isDark } from "./colors";
import { truncateToWidth } from "./text";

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
  roundRect(context, windowX, windowY, windowWidth, windowHeight, windowRadius);
  context.clip();
  context.fillStyle = "#ffffff";
  context.fillRect(windowX, screenY, windowWidth, screenHeight);
  drawCover(context, image, windowX, screenY, windowWidth, screenHeight);
  context.restore();
}

export function drawBrowser(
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
  sheen.addColorStop(
    0,
    dark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.42)",
  );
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
    context.fillStyle = dark
      ? "rgba(255,255,255,0.1)"
      : "rgba(255,255,255,0.85)";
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
    context.fillStyle = dark
      ? "rgba(255,255,255,0.09)"
      : "rgba(255,255,255,0.8)";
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

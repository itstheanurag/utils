import { paintBackgroundPreset } from "../../studio/background-presets";
import { clamp, toNumber, canvasToBlob } from "../../utils";
import { canvas, ctxOf, roundedRect } from "./canvas";
import { removeFlatBackground } from "./flat-background";
import type { ImageOperation } from "./types";

export const backgroundOperations = {
  backdrop: async ({ options, image, name }) => {
    const c = renderImageBackdrop(image, options);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-backdrop.png`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${c.width}×${c.height}px`,
    };
  },
  "remove-bg": async ({ file, options, onProgress, name, image }) => {
    if (options.mode !== "flat") {
      const { removeImageBackground } = await import("./remove-background");
      const blob = await removeImageBackground(
        file,
        String(options.mode ?? "general"),
        onProgress,
      );
      return {
        blob,
        filename: `${name}-no-bg.png`,
        previewUrl: URL.createObjectURL(blob),
        meta: "Transparent PNG",
      };
    }
    const c = canvas(image.naturalWidth, image.naturalHeight);
    const context = ctxOf(c);
    context.drawImage(image, 0, 0);
    const frame = context.getImageData(0, 0, c.width, c.height);
    removeFlatBackground(
      frame,
      clamp(toNumber(options.tolerance, 26), 2, 200),
      clamp(toNumber(options.softness, 12), 0, 120),
    );
    context.putImageData(frame, 0, 0);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-no-bg.png`,
      previewUrl: URL.createObjectURL(blob),
      meta: "Transparent PNG",
    };
  },
} satisfies Record<string, ImageOperation>;

function parseRatio(ratio: string): number | null {
  const parts = ratio.split(":").map(Number);
  if (parts.length !== 2 || !parts.every((n) => Number.isFinite(n) && n > 0))
    return null;
  return parts[0] / parts[1];
}

export function renderImageBackdrop(
  image: HTMLImageElement,
  options: Record<string, string | number | boolean | undefined>,
  maxDim?: number,
) {
  const padInput = Math.round(clamp(toNumber(options.padding, 64), 0, 600));
  const radiusInput = Math.round(clamp(toNumber(options.radius, 16), 0, 240));
  const shadowStrength = clamp(toNumber(options.shadow, 45), 0, 100) / 100;
  const frame = String(options.frame ?? "none");
  const aspect = parseRatio(String(options.ratio ?? "auto"));

  const chromeBase =
    frame === "browser"
      ? Math.max(28, Math.round(Math.min(image.naturalWidth, image.naturalHeight) * 0.048))
      : 0;
  const glassBase =
    frame === "glass"
      ? Math.max(10, Math.round(Math.min(image.naturalWidth, image.naturalHeight) * 0.018))
      : 0;

  let fullW = image.naturalWidth + (padInput + glassBase) * 2;
  let fullH = image.naturalHeight + (padInput + glassBase) * 2 + chromeBase;

  if (aspect) {
    const current = fullW / fullH;
    if (current < aspect) {
      fullW = Math.round(fullH * aspect);
    } else if (current > aspect) {
      fullH = Math.round(fullW / aspect);
    }
  }

  const scale =
    maxDim && Math.max(fullW, fullH) > maxDim
      ? maxDim / Math.max(fullW, fullH)
      : 1;

  const cw = Math.max(1, Math.round(fullW * scale));
  const ch = Math.max(1, Math.round(fullH * scale));
  const iw = Math.max(1, Math.round(image.naturalWidth * scale));
  const ih = Math.max(1, Math.round(image.naturalHeight * scale));
  const radius = Math.round(radiusInput * scale);
  const chrome = Math.round(chromeBase * scale);
  const glass = Math.round(glassBase * scale);

  const c = canvas(cw, ch);
  const context = ctxOf(c);
  context.fillStyle = String(options.color ?? "#141311");
  context.fillRect(0, 0, cw, ch);
  paintBackgroundPreset(context, String(options.preset ?? ""), cw, ch);

  const cardW = iw;
  const cardH = ih + chrome;
  const cardX = Math.round((cw - cardW) / 2);
  const cardY = Math.round((ch - cardH) / 2);

  // Outer frosted glass bezel
  if (frame === "glass" && glass > 0) {
    context.save();
    if (shadowStrength > 0) {
      context.shadowColor = `rgba(0, 0, 0, ${(0.38 * shadowStrength).toFixed(3)})`;
      context.shadowBlur = Math.round(Math.min(cw, ch) * 0.065 * shadowStrength);
      context.shadowOffsetY = Math.round(Math.min(cw, ch) * 0.025 * shadowStrength);
    }
    roundedRect(
      context,
      cardX - glass,
      cardY - glass,
      cardW + glass * 2,
      cardH + glass * 2,
      radius + glass,
    );
    context.fillStyle = "rgba(255, 255, 255, 0.22)";
    context.fill();
    context.restore();

    context.save();
    roundedRect(
      context,
      cardX - glass,
      cardY - glass,
      cardW + glass * 2,
      cardH + glass * 2,
      radius + glass,
    );
    context.strokeStyle = "rgba(255, 255, 255, 0.42)";
    context.lineWidth = Math.max(1, Math.round(scale * 1.5));
    context.stroke();
    context.restore();
  }

  // Elevation shadow behind the main image/window card
  if (shadowStrength > 0) {
    context.save();
    context.shadowColor = `rgba(0, 0, 0, ${(0.42 * shadowStrength).toFixed(3)})`;
    context.shadowBlur = Math.round(Math.min(cw, ch) * 0.06 * shadowStrength);
    context.shadowOffsetY = Math.round(Math.min(cw, ch) * 0.024 * shadowStrength);
    roundedRect(context, cardX, cardY, cardW, cardH, radius);
    context.fillStyle = frame === "browser" ? "#ffffff" : "rgba(0, 0, 0, 0.01)";
    context.fill();
    context.restore();
  }

  // Clip card interior and render browser bar + image
  context.save();
  if (radius > 0 || frame === "browser") {
    roundedRect(context, cardX, cardY, cardW, cardH, radius);
    context.clip();
  }

  if (frame === "browser" && chrome > 0) {
    context.fillStyle = "#f7f5f0";
    context.fillRect(cardX, cardY, cardW, chrome);
    context.fillStyle = "rgba(28, 24, 19, 0.08)";
    context.fillRect(cardX, cardY + chrome - 1, cardW, 1);
    const dotR = Math.max(3, Math.round(chrome * 0.16));
    const dotGap = Math.round(dotR * 3.1);
    const dotX = cardX + Math.round(chrome * 0.55);
    const dotY = cardY + Math.round(chrome / 2);
    ["#ed6a5e", "#f4bf50", "#61c554"].forEach((dotColor, i) => {
      context.fillStyle = dotColor;
      context.beginPath();
      context.arc(dotX + i * dotGap, dotY, dotR, 0, Math.PI * 2);
      context.fill();
    });
  }

  context.drawImage(image, cardX, cardY + chrome, iw, ih);
  context.restore();

  // Crisp subtle 1px inner border ring for definition on both dark & light backdrops
  if (frame !== "none" || shadowStrength > 0) {
    context.save();
    roundedRect(context, cardX, cardY, cardW, cardH, radius);
    context.strokeStyle = "rgba(255, 255, 255, 0.16)";
    context.lineWidth = Math.max(1, scale);
    context.stroke();
    context.restore();
  }

  return c;
}

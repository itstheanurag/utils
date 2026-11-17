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

export function renderImageBackdrop(
  image: HTMLImageElement,
  options: Record<string, string | number | boolean | undefined>,
) {
  const pad = Math.round(clamp(toNumber(options.padding, 48), 0, 600));
  const radius = Math.round(clamp(toNumber(options.radius, 12), 0, 240));
  const c = canvas(image.naturalWidth + pad * 2, image.naturalHeight + pad * 2);
  const context = ctxOf(c);
  context.fillStyle = String(options.color ?? "#f4cf6a");
  context.fillRect(0, 0, c.width, c.height);
  paintBackgroundPreset(
    context,
    String(options.preset ?? ""),
    c.width,
    c.height,
  );
  if (radius > 0) {
    roundedRect(
      context,
      pad,
      pad,
      image.naturalWidth,
      image.naturalHeight,
      radius,
    );
    context.clip();
  }
  context.drawImage(image, pad, pad);

  return c;
}

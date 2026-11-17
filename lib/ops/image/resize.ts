import { canvas, ctxOf, formatFromOption, drawImageTo } from "./canvas";
import { canvasToBlob, toNumber, formatBytes, clamp } from "../../utils";
import type { ImageOperation } from "./types";

const SOCIAL_SIZES: Record<string, [number, number]> = {
  "ig-square": [1080, 1080],
  "ig-portrait": [1080, 1350],
  "ig-story": [1080, 1920],
  "x-post": [1600, 900],
  linkedin: [1200, 627],
  youtube: [1280, 720],
  facebook: [1200, 630],
};

export const resizeOperations = {
  "social-resize": async ({ options, image, name }) => {
    const [width, height] =
      SOCIAL_SIZES[String(options.preset ?? "ig-square")] ??
      SOCIAL_SIZES["ig-square"];
    const c = canvas(width, height);
    const context = ctxOf(c);
    const fit = String(options.fit ?? "cover");
    if (fit === "contain") {
      context.fillStyle = String(options.background ?? "#ffffff");
      context.fillRect(0, 0, width, height);
      const scale = Math.min(
        width / image.naturalWidth,
        height / image.naturalHeight,
      );
      context.drawImage(
        image,
        (width - image.naturalWidth * scale) / 2,
        (height - image.naturalHeight * scale) / 2,
        image.naturalWidth * scale,
        image.naturalHeight * scale,
      );
    } else {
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
        0,
        0,
        width,
        height,
      );
    }
    const blob = await canvasToBlob(c, "image/jpeg", 0.92);
    return {
      blob,
      filename: `${name}-${width}x${height}.jpg`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${width}×${height}px`,
    };
  },
  "compress-size": async ({ options, image, name, file }) => {
    const targetBytes = Math.max(10, toNumber(options.targetKB, 200)) * 1024;
    const fmt = formatFromOption(options.format, "webp");
    const maxDimension = 4000;
    const scale = Math.min(
      1,
      maxDimension / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const c = canvas(image.naturalWidth * scale, image.naturalHeight * scale);
    drawImageTo(c, image);
    let low = 0.1;
    let high = 0.95;
    let best: Blob | null = null;
    for (let i = 0; i < 8; i++) {
      const q = (low + high) / 2;
      const blob = await canvasToBlob(c, fmt.mime, q);
      if (blob.size <= targetBytes) {
        best = blob;
        low = q;
      } else high = q;
    }
    const blob = best ?? (await canvasToBlob(c, fmt.mime, 0.1));
    return {
      blob,
      filename: `${name}-compressed.${fmt.ext}`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${formatBytes(file.size)} → ${formatBytes(blob.size)}`,
    };
  },
  resize: async ({ options, image, file, name }) => {
    const percent = toNumber(options.percent, 0);
    let width = image.naturalWidth;
    let height = image.naturalHeight;
    if (percent > 0) {
      width = (image.naturalWidth * percent) / 100;
      height = (image.naturalHeight * percent) / 100;
    } else {
      const targetW = toNumber(options.width, 0);
      const targetH = toNumber(options.height, 0);
      if (targetW > 0) {
        width = targetW;
        height =
          targetH > 0
            ? targetH
            : image.naturalHeight * (targetW / image.naturalWidth);
      } else if (targetH > 0) {
        height = targetH;
        width = image.naturalWidth * (targetH / image.naturalHeight);
      }
    }
    const c = canvas(width, height);
    drawImageTo(c, image);
    const blob = await canvasToBlob(
      c,
      file.type === "image/png" ? "image/png" : "image/jpeg",
      0.92,
    );
    return {
      blob,
      filename: `${name}-${Math.round(width)}x${Math.round(height)}.${file.type === "image/png" ? "png" : "jpg"}`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${Math.round(width)}×${Math.round(height)}px`,
    };
  },
  upscale: async ({ options, image, name }) => {
    const factor = clamp(toNumber(options.factor, 2), 1, 8);
    const c = canvas(image.naturalWidth * factor, image.naturalHeight * factor);
    drawImageTo(c, image);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-${factor}x.png`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${c.width}×${c.height}px`,
    };
  },
} satisfies Record<string, ImageOperation>;

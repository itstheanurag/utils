import { formatBytes, readFileAsDataURL, clamp, toNumber } from "../../utils";
import { canvas, ctxOf } from "./canvas";
import type { ImageOperation } from "./types";

export const inspectOperations = {
  metadata: async ({ image, file }) => {
    const ratio = image.naturalWidth / image.naturalHeight;
    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
    const divisor = gcd(image.naturalWidth, image.naturalHeight);
    return {
      text: `File: ${file.name}\nFormat: ${file.type || "unknown"}\nFile size: ${formatBytes(file.size)}\nWidth: ${image.naturalWidth}px\nHeight: ${image.naturalHeight}px\nAspect ratio: ${image.naturalWidth / divisor}:${image.naturalHeight / divisor} (${ratio.toFixed(2)})\nMegapixels: ${((image.naturalWidth * image.naturalHeight) / 1_000_000).toFixed(2)} MP\nOrientation: ${ratio > 1.02 ? "Landscape" : ratio < 0.98 ? "Portrait" : "Square"}`,
      previewUrl: URL.createObjectURL(file),
    };
  },
  "color-picker": async ({ file }) => {
    return {
      previewUrl: URL.createObjectURL(file),
      text: "Click anywhere on the preview to sample a colour.",
    };
  },
  "to-base64": async ({ file }) => {
    const dataUrl = await readFileAsDataURL(file);
    return {
      text: dataUrl,
      meta: `${formatBytes(file.size)} → ${formatBytes(dataUrl.length)} Base64`,
    };
  },
  ascii: async ({ options, image }) => {
    const width = clamp(toNumber(options.width, 100), 20, 240);
    const chars = options.invert ? "@%#*+=-:. " : " .:-=+*#%@";
    const height = Math.max(
      1,
      Math.round((image.naturalHeight / image.naturalWidth) * width * 0.48),
    );
    const c = canvas(width, height);
    const context = ctxOf(c);
    context.drawImage(image, 0, 0, width, height);
    const data = context.getImageData(0, 0, width, height).data;
    const lines: string[] = [];
    for (let y = 0; y < height; y++) {
      let line = "";
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const luminance =
          (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
        line +=
          chars[
            Math.min(
              chars.length - 1,
              Math.round(luminance * (chars.length - 1)),
            )
          ];
      }
      lines.push(line);
    }
    return { text: lines.join("\n") };
  },
} satisfies Record<string, ImageOperation>;

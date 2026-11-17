import { canvas, drawImageTo, ctxOf, wrapText } from "./canvas";
import { toNumber, clamp, canvasToBlob } from "../../utils";
import type { ImageOperation } from "./types";

export const annotationsOperations = {
  watermark: async ({ image, options, name }) => {
    const c = canvas(image.naturalWidth, image.naturalHeight);
    drawImageTo(c, image);
    const context = ctxOf(c);
    const fontSize = toNumber(options.fontSize, 48);
    context.font = `600 ${fontSize}px "Instrument Sans", system-ui, sans-serif`;
    context.fillStyle = String(options.color ?? "#ffffff");
    context.globalAlpha = clamp(toNumber(options.opacity, 0.65), 0.05, 1);
    context.textBaseline = "middle";
    const text = String(options.text ?? "© Your Name");
    const metrics = context.measureText(text);
    const margin = Math.max(16, fontSize * 0.6);
    const position = String(options.position ?? "bottom-right");
    let x = margin;
    let y = margin;
    if (position.includes("right")) x = c.width - metrics.width - margin;
    if (position.includes("bottom")) y = c.height - margin;
    if (position === "center") {
      x = (c.width - metrics.width) / 2;
      y = c.height / 2;
    }
    if (position === "top") {
      x = (c.width - metrics.width) / 2;
      y = margin;
    }
    if (position === "bottom") {
      x = (c.width - metrics.width) / 2;
      y = c.height - margin;
    }
    context.fillText(text, x, y);
    context.globalAlpha = 1;
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-watermark.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  },
  text: async ({ image, options, name }) => {
    const c = canvas(image.naturalWidth, image.naturalHeight);
    drawImageTo(c, image);
    const context = ctxOf(c);
    const fontSize = toNumber(options.fontSize, 64);
    context.font = `700 ${fontSize}px "Instrument Sans", system-ui, sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = String(options.color ?? "#ffffff");
    context.shadowColor = "rgba(0,0,0,0.55)";
    context.shadowBlur = Math.max(4, fontSize * 0.15);
    const position = String(options.position ?? "center");
    const y =
      position === "top"
        ? fontSize * 1.4
        : position === "bottom"
          ? c.height - fontSize * 1.4
          : c.height / 2;
    const lines = wrapText(context, String(options.text ?? ""), c.width * 0.88);
    lines.forEach((line, index) =>
      context.fillText(
        line,
        c.width / 2,
        y + (index - (lines.length - 1) / 2) * fontSize * 1.15,
      ),
    );
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-text.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  },
} satisfies Record<string, ImageOperation>;

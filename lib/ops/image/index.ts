import { inspectOperations } from "./inspect";
import { exportOperations } from "./export";
import { compositionOperations } from "./composition";
import { resizeOperations } from "./resize";
import { backgroundOperations } from "./background";
import { geometryOperations } from "./geometry";
import { annotationsOperations } from "./annotations";
import { processEffects } from "./effects";
import { baseName, formatFromOption } from "./canvas";
import { loadImage, clamp, toNumber, formatBytes } from "../../utils";
import type { ImageOptions, ImageOutput, ImageOperation } from "./types";

export { imageFields } from "./fields";
export type { ImageOutput } from "./types";

const operations = new Map<string, ImageOperation>(
  Object.entries({
    ...inspectOperations,
    ...exportOperations,
    ...compositionOperations,
    ...resizeOperations,
    ...backgroundOperations,
    ...geometryOperations,
    ...annotationsOperations,
  }),
);

export async function processImage(
  op: string,
  files: File[],
  options: ImageOptions = {},
  textInput = "",
  onProgress?: (message: string) => void,
): Promise<ImageOutput> {
  if (op === "from-base64") {
    const source = textInput.trim() || String(options.base64 ?? "");
    if (!source)
      throw new Error("Paste a Base64 image string or data URI first.");
    const dataUrl = source.startsWith("data:")
      ? source
      : `data:image/png;base64,${source.replace(/\s/g, "")}`;
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    return {
      blob,
      filename: "decoded-image.png",
      previewUrl: URL.createObjectURL(blob),
    };
  }
  if (!files.length) throw new Error("Choose an image first.");
  const file = files[0];

  if (op === "from-heic") {
    const heic2any = (await import("heic2any")).default;
    const converted = await heic2any({
      blob: file,
      toType: "image/png",
      quality: 1,
    });
    const blob = Array.isArray(converted) ? converted[0] : converted;
    return {
      blob,
      filename: `${baseName(file)}.png`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${formatBytes(file.size)} HEIC → ${formatBytes(blob.size)} PNG`,
    };
  }

  const image = await loadImage(file);
  const name = baseName(file);
  const format = formatFromOption(
    options.format,
    op === "webp" ? "webp" : "png",
  );
  const quality = clamp(toNumber(options.quality, 0.9), 0.05, 1);
  const context = {
    op,
    files,
    file,
    image,
    name,
    options,
    format,
    quality,
    onProgress,
  };
  const operation = operations.get(op);
  return operation ? operation(context) : processEffects(context);
}

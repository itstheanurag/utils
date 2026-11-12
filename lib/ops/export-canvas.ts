export type CanvasExportFormat = "png" | "jpeg" | "webp" | "pdf";

export function canvasMime(format: CanvasExportFormat): string {
  if (format === "jpeg") return "image/jpeg";
  if (format === "webp") return "image/webp";
  if (format === "pdf") return "application/pdf";
  return "image/png";
}

export function canvasExtension(format: CanvasExportFormat): string {
  return format === "jpeg" ? "jpg" : format;
}

export async function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: CanvasExportFormat,
  quality = 0.92,
): Promise<Blob> {
  if (format === "pdf") return canvasToPdfBlob(canvas);
  const mime = canvasMime(format);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (value) =>
        value ? resolve(value) : reject(new Error("Canvas export failed.")),
      mime,
      format === "png" ? undefined : quality,
    ),
  );
}

export async function canvasToPdfBlob(
  canvas: HTMLCanvasElement,
): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const png = await pdf.embedPng(canvas.toDataURL("image/png"));
  // Canvas pixels are 96dpi; PDF points are 72dpi.
  const width = (canvas.width * 72) / 96;
  const height = (canvas.height * 72) / 96;
  const page = pdf.addPage([width, height]);
  page.drawImage(png, { x: 0, y: 0, width, height });
  const bytes = await pdf.save();
  return new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
}

export function loadBlobImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read the exported image."));
    };
    image.src = url;
  });
}

export async function reencodeImageBlob(
  blob: Blob,
  format: CanvasExportFormat,
  quality = 0.92,
  targetWidth?: number,
): Promise<Blob> {
  if (blob.type === "application/pdf") return blob;
  const image = await loadBlobImage(blob);
  const width = targetWidth
    ? Math.max(1, Math.round(targetWidth))
    : image.naturalWidth;
  const height = Math.max(
    1,
    Math.round((image.naturalHeight / image.naturalWidth) * width),
  );
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");
  ctx.drawImage(image, 0, 0, width, height);
  return canvasToBlob(canvas, format, quality);
}

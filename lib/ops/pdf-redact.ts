import { canvasToBlob } from "../utils";

export type RedactionRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type RedactionMap = Record<number, RedactionRect[]>;

export async function redactPdf(
  file: File,
  rects: RedactionMap,
  onProgress?: (page: number, total: number) => void,
): Promise<{ blob: Blob; filename: string }> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
  }).promise;
  const { PDFDocument } = await import("pdf-lib");
  const output = await PDFDocument.create();

  try {
    for (let index = 1; index <= doc.numPages; index++) {
      onProgress?.(index, doc.numPages);
      const page = await doc.getPage(index);
      const base = page.getViewport({ scale: 1 });
      const scale = base.width > 1600 ? 1.5 : 2;
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable.");
      await page.render({ canvas, canvasContext: context, viewport }).promise;

      context.fillStyle = "#000000";
      for (const rect of rects[index] ?? []) {
        context.fillRect(
          rect.x * canvas.width,
          rect.y * canvas.height,
          rect.width * canvas.width,
          rect.height * canvas.height,
        );
      }

      const imageBlob = await canvasToBlob(canvas, "image/jpeg", 0.94);
      const image = await output.embedJpg(
        new Uint8Array(await imageBlob.arrayBuffer()),
      );
      const outPage = output.addPage([base.width, base.height]);
      outPage.drawImage(image, {
        x: 0,
        y: 0,
        width: base.width,
        height: base.height,
      });
    }

    const bytes = await output.save();
    return {
      blob: new Blob([bytes as BlobPart], { type: "application/pdf" }),
      filename: `${file.name.replace(/\.pdf$/i, "")}-redacted.pdf`,
    };
  } finally {
    void doc.cleanup();
  }
}

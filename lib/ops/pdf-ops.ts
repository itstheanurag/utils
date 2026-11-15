import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import JSZip from "jszip";
import type { Field } from "./forms";
import { canvasToBlob, loadImage, toNumber } from "../utils";

export type PdfOutput = {
  blob?: Blob;
  filename?: string;
  text?: string;
  files?: Array<{ name: string; blob: Blob }>;
  meta?: string;
};

type Options = Record<string, string | number | boolean | undefined>;

export const pdfFields: Record<string, Field[]> = {
  merge: [],
  crop: [
    {
      key: "top",
      label: "Top margin",
      type: "number",
      defaultValue: 0,
      min: 0,
      max: 45,
      suffix: "%",
    },
    {
      key: "right",
      label: "Right margin",
      type: "number",
      defaultValue: 0,
      min: 0,
      max: 45,
      suffix: "%",
    },
    {
      key: "bottom",
      label: "Bottom margin",
      type: "number",
      defaultValue: 0,
      min: 0,
      max: 45,
      suffix: "%",
    },
    {
      key: "left",
      label: "Left margin",
      type: "number",
      defaultValue: 0,
      min: 0,
      max: 45,
      suffix: "%",
    },
  ],
  split: [
    {
      key: "ranges",
      label: "Ranges",
      type: "text",
      defaultValue: "1-2, 3-5",
      full: true,
      help: "Separate ranges with commas. Each range becomes its own PDF.",
    },
  ],
  extract: [
    {
      key: "ranges",
      label: "Pages to keep",
      type: "text",
      defaultValue: "1, 3-5",
      full: true,
    },
  ],
  delete: [
    {
      key: "ranges",
      label: "Pages to delete",
      type: "text",
      defaultValue: "1",
      full: true,
    },
  ],
  rotate: [
    {
      key: "angle",
      label: "Angle",
      type: "select",
      defaultValue: "90",
      options: [
        { value: "90", label: "90° clockwise" },
        { value: "180", label: "180°" },
        { value: "270", label: "270°" },
      ],
    },
    {
      key: "pages",
      label: "Pages (optional)",
      type: "text",
      placeholder: "all, or 1,3-5",
    },
  ],
  reorder: [
    {
      key: "order",
      label: "Page order",
      type: "text",
      defaultValue: "1,3,2",
      full: true,
      help: "Example: 3,1,2,4-6",
    },
  ],
  "page-numbers": [
    {
      key: "position",
      label: "Position",
      type: "select",
      defaultValue: "bottom-center",
      options: [
        { value: "bottom-center", label: "Bottom centre" },
        { value: "bottom-right", label: "Bottom right" },
        { value: "top-right", label: "Top right" },
        { value: "bottom-left", label: "Bottom left" },
      ],
    },
    {
      key: "start",
      label: "Start at",
      type: "number",
      defaultValue: 1,
      min: 1,
    },
    {
      key: "size",
      label: "Font size",
      type: "number",
      defaultValue: 10,
      min: 6,
      max: 30,
    },
  ],
  watermark: [
    {
      key: "text",
      label: "Watermark text",
      type: "text",
      defaultValue: "CONFIDENTIAL",
      full: true,
    },
    {
      key: "opacity",
      label: "Opacity",
      type: "range",
      defaultValue: 0.18,
      min: 0.02,
      max: 0.8,
      step: 0.02,
    },
    {
      key: "size",
      label: "Font size",
      type: "number",
      defaultValue: 60,
      min: 10,
      max: 200,
    },
    {
      key: "angle",
      label: "Angle",
      type: "number",
      defaultValue: 45,
      min: -90,
      max: 90,
    },
  ],
  metadata: [
    { key: "title", label: "Title", type: "text", full: true },
    { key: "author", label: "Author", type: "text" },
    { key: "subject", label: "Subject", type: "text" },
    { key: "keywords", label: "Keywords", type: "text", full: true },
  ],
  "images-to-pdf": [],
  "to-images": [
    {
      key: "scale",
      label: "Render scale",
      type: "select",
      defaultValue: "2",
      options: [
        { value: "1", label: "1× (screen)" },
        { value: "2", label: "2× (sharp)" },
        { value: "3", label: "3× (print)" },
      ],
    },
  ],
  "to-text": [],
  "page-count": [],
  compress: [],
  "text-to-pdf": [
    {
      key: "fontSize",
      label: "Font size",
      type: "number",
      defaultValue: 11,
      min: 7,
      max: 24,
    },
    {
      key: "margin",
      label: "Margin",
      type: "number",
      defaultValue: 54,
      min: 18,
      max: 120,
      suffix: "pt",
    },
  ],
  "to-base64": [],
  "from-base64": [],
  text: [
    {
      key: "text",
      label: "Text",
      type: "text",
      defaultValue: "Approved",
      full: true,
    },
    {
      key: "size",
      label: "Font size",
      type: "number",
      defaultValue: 18,
      min: 6,
      max: 96,
    },
    {
      key: "color",
      label: "Colour",
      type: "color",
      defaultValue: "#1c1813",
    },
    {
      key: "page",
      label: "Page",
      type: "number",
      defaultValue: 1,
      min: 1,
    },
    {
      key: "x",
      label: "X position",
      type: "number",
      defaultValue: 72,
      min: 0,
      suffix: "pt",
    },
    {
      key: "y",
      label: "Y position",
      type: "number",
      defaultValue: 72,
      min: 0,
      suffix: "pt",
    },
  ],
  blank: [
    {
      key: "count",
      label: "Blank pages to add",
      type: "number",
      defaultValue: 1,
      min: 1,
      max: 20,
    },
  ],
  forms: [],
  sign: [
    {
      key: "page",
      label: "Page",
      type: "text",
      defaultValue: "last",
      help: "Use “last” or a page number",
    },
    {
      key: "width",
      label: "Signature width",
      type: "number",
      defaultValue: 160,
      min: 40,
      max: 400,
      suffix: "pt",
    },
    {
      key: "x",
      label: "X position",
      type: "number",
      defaultValue: 380,
      min: 0,
      suffix: "pt",
    },
    {
      key: "y",
      label: "Y position",
      type: "number",
      defaultValue: 60,
      min: 0,
      suffix: "pt",
    },
  ],
  "split-zip": [],
  resize: [
    {
      key: "size",
      label: "Page size",
      type: "select",
      defaultValue: "a4",
      options: [
        { value: "a4", label: "A4" },
        { value: "letter", label: "US Letter" },
        { value: "fit", label: "Fit to content" },
      ],
    },
  ],
};

function parseRanges(input: string, pageCount: number): number[][] {
  const clean = input.trim();
  if (!clean) return [Array.from({ length: pageCount }, (_, index) => index)];
  return clean
    .split(",")
    .map((part) => {
      const range = part.trim();
      const match = range.match(/^(\d+)\s*-\s*(\d+)$/);
      if (match) {
        const start = Math.max(1, Number(match[1]));
        const end = Math.min(pageCount, Number(match[2]));
        return Array.from(
          { length: Math.max(0, end - start + 1) },
          (_, index) => start - 1 + index,
        );
      }
      const page = Number(range);
      if (!Number.isInteger(page) || page < 1 || page > pageCount)
        throw new Error(`Page ${range} is outside this PDF (1–${pageCount}).`);
      return [page - 1];
    })
    .filter((indices) => indices.length > 0);
}

function parsePageList(input: string, pageCount: number): number[] {
  const indices = parseRanges(input, pageCount).flat();
  return [...new Set(indices)];
}

function pdfBlob(bytes: Uint8Array): Blob {
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

async function imageToPng(file: File): Promise<{
  bytes: ArrayBuffer;
  width: number;
  height: number;
  type: "png" | "jpg";
}> {
  if (/\.(jpe?g)$/i.test(file.name) || file.type === "image/jpeg") {
    const image = await loadImage(file);
    return {
      bytes: await file.arrayBuffer(),
      width: image.naturalWidth,
      height: image.naturalHeight,
      type: "jpg",
    };
  }
  if (file.type === "image/png" || /\.png$/i.test(file.name)) {
    const image = await loadImage(file);
    return {
      bytes: await file.arrayBuffer(),
      width: image.naturalWidth,
      height: image.naturalHeight,
      type: "png",
    };
  }
  const image = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable.");
  context.drawImage(image, 0, 0);
  const blob = await canvasToBlob(canvas, "image/png");
  return {
    bytes: await blob.arrayBuffer(),
    width: image.naturalWidth,
    height: image.naturalHeight,
    type: "png",
  };
}

export async function processPdf(
  op: string,
  files: File[],
  options: Options = {},
  textInput = "",
): Promise<PdfOutput> {
  if (op === "from-base64") {
    const source = textInput.trim();
    if (!source) throw new Error("Paste a Base64 PDF string first.");
    const base64 = source
      .replace(/^data:application\/pdf;base64,/, "")
      .replace(/\s/g, "");
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return { blob: pdfBlob(bytes), filename: "decoded.pdf" };
  }

  if (op === "text-to-pdf") {
    if (!textInput.trim()) throw new Error("Enter some text to convert.");
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const fontSize = toNumber(options.fontSize, 11);
    const margin = toNumber(options.margin, 54);
    const pageWidth = 595.28;
    const pageHeight = 841.89;
    const maxWidth = pageWidth - margin * 2;
    const lines: string[] = [];
    for (const paragraph of textInput.split(/\r?\n/)) {
      if (!paragraph.trim()) {
        lines.push("");
        continue;
      }
      const words = paragraph.split(/\s+/);
      let line = "";
      for (const word of words) {
        const test = `${line} ${word}`.trim();
        if (font.widthOfTextAtSize(test, fontSize) > maxWidth && line) {
          lines.push(line);
          line = word;
        } else line = test;
      }
      if (line) lines.push(line);
    }
    const lineHeight = fontSize * 1.55;
    let page = pdf.addPage([pageWidth, pageHeight]);
    let y = pageHeight - margin;
    for (const line of lines) {
      if (y < margin) {
        page = pdf.addPage([pageWidth, pageHeight]);
        y = pageHeight - margin;
      }
      if (line)
        page.drawText(line, {
          x: margin,
          y,
          size: fontSize,
          font,
          color: rgb(0.08, 0.08, 0.07),
        });
      y -= lineHeight;
    }
    const bytes = await pdf.save();
    return {
      blob: pdfBlob(bytes),
      filename: "document.pdf",
      meta: `${lines.length} lines`,
    };
  }

  if (!files.length) throw new Error("Choose a PDF first.");
  const file = files[0];

  if (op === "to-base64") {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    return { text: dataUrl };
  }

  if (op === "to-images" || op === "to-text") {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    const doc = await pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
    }).promise;
    if (op === "to-text") {
      const pages: string[] = [];
      for (let index = 1; index <= doc.numPages; index++) {
        const page = await doc.getPage(index);
        const content = await page.getTextContent();
        const text = content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ");
        pages.push(`--- Page ${index} ---\n${text}`);
      }
      return { text: pages.join("\n\n"), meta: `${doc.numPages} pages` };
    }
    const scale = toNumber(options.scale, 2);
    const zip = new JSZip();
    for (let index = 1; index <= doc.numPages; index++) {
      const page = await doc.getPage(index);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable.");
      await page.render({ canvas, canvasContext: context, viewport }).promise;
      const blob = await canvasToBlob(canvas, "image/png");
      zip.file(`page-${String(index).padStart(3, "0")}.png`, blob);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    return { blob, filename: "pdf-pages.zip", meta: `${doc.numPages} pages` };
  }

  if (op === "images-to-pdf") {
    const pdf = await PDFDocument.create();
    for (const imageFile of files) {
      const image = await imageToPng(imageFile);
      const maxWidth = 595;
      const maxHeight = 842;
      const scale = Math.min(
        maxWidth / image.width,
        maxHeight / image.height,
        1,
      );
      const width = image.width * scale;
      const height = image.height * scale;
      const page = pdf.addPage([595, 842]);
      const embedded =
        image.type === "png"
          ? await pdf.embedPng(image.bytes)
          : await pdf.embedJpg(image.bytes);
      page.drawImage(embedded, {
        x: (595 - width) / 2,
        y: (842 - height) / 2,
        width,
        height,
      });
    }
    return {
      blob: pdfBlob(await pdf.save()),
      filename: "images.pdf",
      meta: `${files.length} images`,
    };
  }

  const pdf = await PDFDocument.load(await file.arrayBuffer(), {
    ignoreEncryption: true,
  });
  const pageCount = pdf.getPageCount();

  if (op === "page-count") {
    return {
      text: `File: ${file.name}\nPages: ${pageCount}\nFile size: ${(file.size / 1024 / 1024).toFixed(2)} MB\nTitle: ${pdf.getTitle() || "(none)"}\nAuthor: ${pdf.getAuthor() || "(none)"}\nCreator: ${pdf.getCreator() || "(none)"}\nProducer: ${pdf.getProducer() || "(none)"}`,
      meta: `${pageCount} pages`,
    };
  }

  if (op === "metadata") {
    if (options.title !== undefined) pdf.setTitle(String(options.title));
    if (options.author !== undefined) pdf.setAuthor(String(options.author));
    if (options.subject !== undefined) pdf.setSubject(String(options.subject));
    if (options.keywords !== undefined)
      pdf.setKeywords(
        String(options.keywords)
          .split(",")
          .map((keyword) => keyword.trim())
          .filter(Boolean),
      );
    pdf.setModificationDate(new Date());
    return {
      blob: pdfBlob(await pdf.save()),
      filename: `${file.name.replace(/\.pdf$/i, "")}-metadata.pdf`,
    };
  }

  if (op === "forms") {
    const form = pdf.getForm();
    const fields = form.getFields();
    if (!fields.length)
      return { text: "This PDF has no interactive form fields." };
    return {
      text: fields
        .map((field) => {
          const name = field.getName();
          const type = field.constructor.name;
          let value = "";
          try {
            if ("getText" in field)
              value = (field as { getText: () => string }).getText() ?? "";
            else if ("isChecked" in field)
              value = String(
                (field as { isChecked: () => boolean }).isChecked(),
              );
          } catch {
            value = "";
          }
          return `${name}\n  Type: ${type}\n  Value: ${value || "(empty)"}`;
        })
        .join("\n\n"),
      meta: `${fields.length} fields`,
    };
  }

  if (op === "text") {
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const text = String(options.text ?? "Text");
    const hex = String(options.color ?? "#1c1813").replace("#", "");
    const red = parseInt(hex.slice(0, 2), 16) / 255 || 0.1;
    const green = parseInt(hex.slice(2, 4), 16) / 255 || 0.1;
    const blue = parseInt(hex.slice(4, 6), 16) / 255 || 0.1;
    const pageIndex = Math.min(
      pageCount - 1,
      Math.max(0, toNumber(options.page, 1) - 1),
    );
    pdf.getPage(pageIndex).drawText(text, {
      x: toNumber(options.x, 72),
      y: toNumber(options.y, 72),
      size: toNumber(options.size, 18),
      font,
      color: rgb(red, green, blue),
    });
    return {
      blob: pdfBlob(await pdf.save()),
      filename: `${file.name.replace(/\.pdf$/i, "")}-text.pdf`,
    };
  }

  if (op === "merge") {
    const merged = await PDFDocument.create();
    for (const item of files) {
      const source = await PDFDocument.load(await item.arrayBuffer(), {
        ignoreEncryption: true,
      });
      const pages = await merged.copyPages(source, source.getPageIndices());
      pages.forEach((page) => merged.addPage(page));
    }
    return {
      blob: pdfBlob(await merged.save()),
      filename: "merged.pdf",
      meta: `${files.length} files`,
    };
  }

  if (op === "split" || op === "split-zip" || op === "extract") {
    if (op === "split-zip") {
      const zip = new JSZip();
      for (let index = 0; index < pageCount; index++) {
        const output = await PDFDocument.create();
        const [page] = await output.copyPages(pdf, [index]);
        output.addPage(page);
        zip.file(
          `page-${String(index + 1).padStart(3, "0")}.pdf`,
          await output.save(),
        );
      }
      return {
        blob: await zip.generateAsync({ type: "blob" }),
        filename: "pdf-pages.zip",
        meta: `${pageCount} PDFs`,
      };
    }
    const ranges = parseRanges(String(options.ranges ?? ""), pageCount);
    if (op === "split") {
      const zip = new JSZip();
      for (let index = 0; index < ranges.length; index++) {
        const output = await PDFDocument.create();
        const pages = await output.copyPages(pdf, ranges[index]);
        pages.forEach((page) => output.addPage(page));
        zip.file(`part-${index + 1}.pdf`, await output.save());
      }
      return {
        blob: await zip.generateAsync({ type: "blob" }),
        filename: "split-pdf.zip",
        meta: `${ranges.length} parts`,
      };
    }
    const output = await PDFDocument.create();
    const pages = await output.copyPages(pdf, ranges.flat());
    pages.forEach((page) => output.addPage(page));
    return {
      blob: pdfBlob(await output.save()),
      filename: `${file.name.replace(/\.pdf$/i, "")}-extracted.pdf`,
      meta: `${ranges.flat().length} pages`,
    };
  }

  if (op === "delete") {
    const remove = new Set(
      parsePageList(String(options.ranges ?? ""), pageCount),
    );
    const keep = pdf.getPageIndices().filter((index) => !remove.has(index));
    if (!keep.length) throw new Error("You cannot delete every page.");
    const output = await PDFDocument.create();
    const pages = await output.copyPages(pdf, keep);
    pages.forEach((page) => output.addPage(page));
    return {
      blob: pdfBlob(await output.save()),
      filename: `${file.name.replace(/\.pdf$/i, "")}-trimmed.pdf`,
      meta: `${keep.length} pages left`,
    };
  }

  if (op === "reorder") {
    const order = parsePageList(String(options.order ?? ""), pageCount);
    if (order.length !== pageCount)
      throw new Error(`List all ${pageCount} pages exactly once.`);
    const output = await PDFDocument.create();
    const pages = await output.copyPages(pdf, order);
    pages.forEach((page) => output.addPage(page));
    return {
      blob: pdfBlob(await output.save()),
      filename: `${file.name.replace(/\.pdf$/i, "")}-reordered.pdf`,
    };
  }

  if (op === "crop") {
    const percent = (value: unknown) =>
      Math.min(45, Math.max(0, toNumber(value, 0))) / 100;
    const margins = {
      top: percent(options.top),
      right: percent(options.right),
      bottom: percent(options.bottom),
      left: percent(options.left),
    };
    if (!margins.top && !margins.right && !margins.bottom && !margins.left) {
      throw new Error("Set at least one margin to crop the pages.");
    }
    for (const page of pdf.getPages()) {
      const box = page.getCropBox();
      const width = Math.max(1, box.width * (1 - margins.left - margins.right));
      const height = Math.max(
        1,
        box.height * (1 - margins.top - margins.bottom),
      );
      const x = box.x + box.width * margins.left;
      const y = box.y + box.height * margins.bottom;
      page.setCropBox(x, y, width, height);
      page.setMediaBox(x, y, width, height);
    }
    return {
      blob: pdfBlob(await pdf.save()),
      filename: `${file.name.replace(/\.pdf$/i, "")}-cropped.pdf`,
    };
  }

  if (op === "rotate") {
    const angle = toNumber(options.angle, 90);
    const targets = String(options.pages ?? "").trim()
      ? parsePageList(String(options.pages), pageCount)
      : pdf.getPageIndices();
    for (const index of targets) {
      const page = pdf.getPage(index);
      page.setRotation(degrees((page.getRotation().angle + angle) % 360));
    }
    return {
      blob: pdfBlob(await pdf.save()),
      filename: `${file.name.replace(/\.pdf$/i, "")}-rotated.pdf`,
    };
  }

  if (op === "page-numbers") {
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const size = toNumber(options.size, 10);
    const position = String(options.position ?? "bottom-center");
    const start = toNumber(options.start, 1);
    pdf.getPages().forEach((page, index) => {
      const { width, height } = page.getSize();
      const label = String(index + start);
      const textWidth = font.widthOfTextAtSize(label, size);
      const x = position.includes("right")
        ? width - 48 - textWidth
        : position.includes("left")
          ? 48
          : (width - textWidth) / 2;
      const y = position.startsWith("top") ? height - 40 : 28;
      page.drawText(label, { x, y, size, font, color: rgb(0.2, 0.2, 0.2) });
    });
    return {
      blob: pdfBlob(await pdf.save()),
      filename: `${file.name.replace(/\.pdf$/i, "")}-numbered.pdf`,
    };
  }

  if (op === "watermark") {
    const font = await pdf.embedFont(StandardFonts.HelveticaBold);
    const size = toNumber(options.size, 60);
    const opacity = toNumber(options.opacity, 0.18);
    const angle = toNumber(options.angle, 45);
    const text = String(options.text ?? "CONFIDENTIAL");
    for (const page of pdf.getPages()) {
      const { width, height } = page.getSize();
      const textWidth = font.widthOfTextAtSize(text, size);
      page.drawText(text, {
        x: (width - textWidth * Math.cos((angle * Math.PI) / 180)) / 2,
        y: height / 2,
        size,
        font,
        color: rgb(0.45, 0.45, 0.45),
        opacity,
        rotate: degrees(angle),
      });
    }
    return {
      blob: pdfBlob(await pdf.save()),
      filename: `${file.name.replace(/\.pdf$/i, "")}-watermarked.pdf`,
    };
  }

  if (op === "compress") {
    const output = await PDFDocument.load(await pdf.save());
    const bytes = await output.save({
      useObjectStreams: true,
      addDefaultPage: false,
    });
    return {
      blob: pdfBlob(bytes),
      filename: `${file.name.replace(/\.pdf$/i, "")}-optimized.pdf`,
      meta: `${(file.size / 1024).toFixed(0)} KB → ${(bytes.length / 1024).toFixed(0)} KB`,
    };
  }

  if (op === "blank") {
    const count = Math.max(1, toNumber(options.count, 1));
    const last = pdf.getPage(pageCount - 1);
    const { width, height } = last.getSize();
    for (let i = 0; i < count; i++) pdf.addPage([width, height]);
    return {
      blob: pdfBlob(await pdf.save()),
      filename: `${file.name.replace(/\.pdf$/i, "")}-blank.pdf`,
      meta: `${count} pages added`,
    };
  }

  if (op === "sign") {
    if (files.length < 2)
      throw new Error("Add a signature image as the second file.");
    const signature = await imageToPng(files[1]);
    const embedded =
      signature.type === "png"
        ? await pdf.embedPng(signature.bytes)
        : await pdf.embedJpg(signature.bytes);
    const pageOption = String(options.page ?? "last");
    const pageIndex =
      pageOption === "last"
        ? pageCount - 1
        : Math.min(pageCount - 1, Math.max(0, toNumber(pageOption, 1) - 1));
    const page = pdf.getPage(pageIndex);
    const width = toNumber(options.width, 160);
    const height = width * (signature.height / signature.width);
    page.drawImage(embedded, {
      x: toNumber(options.x, 380),
      y: toNumber(options.y, 60),
      width,
      height,
    });
    return {
      blob: pdfBlob(await pdf.save()),
      filename: `${file.name.replace(/\.pdf$/i, "")}-signed.pdf`,
    };
  }

  if (op === "resize") {
    const output = await PDFDocument.create();
    const size = String(options.size ?? "a4");
    const targets: Record<string, [number, number]> = {
      a4: [595.28, 841.89],
      letter: [612, 792],
    };
    for (let index = 0; index < pageCount; index++) {
      const source = pdf.getPage(index);
      const sourceSize = source.getSize();
      const [targetWidth, targetHeight] =
        size === "fit"
          ? [sourceSize.width, sourceSize.height]
          : (targets[size] ?? targets.a4);
      const embedded = await output.embedPage(source);
      const page = output.addPage([targetWidth, targetHeight]);
      const scale = Math.min(
        targetWidth / sourceSize.width,
        targetHeight / sourceSize.height,
      );
      const width = sourceSize.width * scale;
      const height = sourceSize.height * scale;
      page.drawPage(embedded, {
        x: (targetWidth - width) / 2,
        y: (targetHeight - height) / 2,
        width,
        height,
      });
    }
    return {
      blob: pdfBlob(await output.save()),
      filename: `${file.name.replace(/\.pdf$/i, "")}-resized.pdf`,
    };
  }

  return {
    blob: pdfBlob(await pdf.save()),
    filename: `${file.name.replace(/\.pdf$/i, "")}-output.pdf`,
  };
}

export async function textToPdf(
  text: string,
  title = "document",
): Promise<Blob> {
  const result = await processPdf(
    "text-to-pdf",
    [],
    { fontSize: 11, margin: 54 },
    text,
  );
  if (!result.blob) throw new Error("Could not create PDF.");
  const blob = result.blob;
  void title;
  return blob;
}

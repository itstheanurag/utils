import assert from "node:assert/strict";
import test from "node:test";
import { PDFDocument } from "pdf-lib";
import {
  DEFAULT_PDF_SETTINGS,
  annotationBounds,
  formatPageNumberLabel,
  resolvePdfStudioTool,
  type PdfSourceDocument,
  type PdfStudioSnapshot,
} from "./studio-types";
import {
  buildVectorPdfBytes,
  createBlankPdfBytes,
  hexToRgb,
  inspectPdfBytes,
} from "./studio-renderer";
import { groupTextRunsIntoBlocks } from "./text-blocks";
import { encryptPdfBytes } from "./pdf-encrypt";

async function makeTestSource(
  id: string,
  pageCount: number,
): Promise<PdfSourceDocument> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Doc ${id}`);
  doc.setAuthor("Test Author");
  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage([600, 800]);
    page.drawText(`Source ${id} Page ${i + 1}`, { x: 50, y: 740, size: 16 });
  }
  const bytes = await doc.save();
  const file = new File([bytes as BlobPart], `${id}.pdf`, {
    type: "application/pdf",
  });
  return { id, name: `${id}.pdf`, file, bytes, pageCount };
}

test("maps legacy tool ops to studio tool ids", () => {
  assert.equal(resolvePdfStudioTool("reorder"), "organize");
  assert.equal(resolvePdfStudioTool("merge"), "organize");
  assert.equal(resolvePdfStudioTool("split-zip"), "split");
  assert.equal(resolvePdfStudioTool("sign"), "sign");
  assert.equal(resolvePdfStudioTool("redact"), "redact");
  assert.equal(resolvePdfStudioTool("crop"), "crop");
  assert.equal(resolvePdfStudioTool("watermark"), "watermark");
  assert.equal(resolvePdfStudioTool("images-to-pdf"), "create");
  assert.equal(resolvePdfStudioTool(undefined), "select");
});

test("formats page numbers across styles", () => {
  assert.equal(
    formatPageNumberLabel(0, 5, {
      ...DEFAULT_PDF_SETTINGS.pageNumbers,
      format: "number",
      start: 1,
    }),
    "1",
  );
  assert.equal(
    formatPageNumberLabel(1, 5, {
      ...DEFAULT_PDF_SETTINGS.pageNumbers,
      format: "of-total",
      start: 1,
    }),
    "2 / 5",
  );
  assert.equal(
    formatPageNumberLabel(2, 5, {
      ...DEFAULT_PDF_SETTINGS.pageNumbers,
      format: "page-n",
      start: 3,
    }),
    "Page 5",
  );
});

test("parses hex colors accurately", () => {
  assert.deepEqual(hexToRgb("#ff0000"), { r: 1, g: 0, b: 0 });
  assert.deepEqual(hexToRgb("#0f0"), { r: 0, g: 1, b: 0 });
});

test("computes annotation bounds for draw and arrow", () => {
  const drawBounds = annotationBounds({
    id: "d1",
    kind: "draw",
    opacity: 1,
    color: "#000",
    strokeWidth: 2,
    points: [
      { x: 0.1, y: 0.2 },
      { x: 0.5, y: 0.6 },
    ],
  });
  assert.ok(Math.abs(drawBounds.x - 0.1) < 1e-6);
  assert.ok(Math.abs(drawBounds.y - 0.2) < 1e-6);
  assert.ok(Math.abs(drawBounds.width - 0.4) < 1e-6);
  assert.ok(Math.abs(drawBounds.height - 0.4) < 1e-6);
});

test("creates and inspects a blank PDF", async () => {
  const bytes = await createBlankPdfBytes();
  const info = await inspectPdfBytes(bytes);
  assert.equal(info.pageCount, 1);
  assert.equal(info.pageSizes[0].width, 595);
  assert.equal(info.pageSizes[0].height, 842);
});

test("exports reordered, rotated, cropped, merged and annotated PDFs", async () => {
  const srcA = await makeTestSource("a", 2);
  const srcB = await makeTestSource("b", 1);
  const sources = new Map<string, PdfSourceDocument>([
    [srcA.id, srcA],
    [srcB.id, srcB],
  ]);

  const snapshot: PdfStudioSnapshot = {
    pages: [
      {
        id: "p1",
        sourceId: srcA.id,
        sourcePageIndex: 1,
        rotation: 90,
        annotations: [
          {
            id: "t1",
            kind: "text",
            x: 0.1,
            y: 0.1,
            width: 0.4,
            text: "Hello Studio",
            fontSize: 18,
            color: "#1c1813",
            fontFamily: "helvetica",
            bold: true,
            opacity: 1,
          },
          {
            id: "h1",
            kind: "highlight",
            x: 0.1,
            y: 0.2,
            width: 0.5,
            height: 0.05,
            color: "#facc15",
            opacity: 0.4,
          },
          {
            id: "a1",
            kind: "arrow",
            x1: 0.2,
            y1: 0.3,
            x2: 0.6,
            y2: 0.5,
            color: "#dc2626",
            strokeWidth: 3,
            opacity: 1,
          },
          {
            id: "w1",
            kind: "whiteout",
            x: 0.2,
            y: 0.7,
            width: 0.2,
            height: 0.05,
            color: "#ffffff",
            opacity: 1,
          },
        ],
      },
      {
        id: "p2",
        sourceId: "blank",
        sourcePageIndex: 0,
        rotation: 0,
        blankSize: { width: 595.28, height: 841.89 },
        annotations: [],
      },
      {
        id: "p3",
        sourceId: srcB.id,
        sourcePageIndex: 0,
        rotation: 0,
        crop: { x: 0.1, y: 0.1, width: 0.8, height: 0.8 },
        annotations: [],
      },
    ],
    settings: {
      ...DEFAULT_PDF_SETTINGS,
      watermark: {
        ...DEFAULT_PDF_SETTINGS.watermark,
        enabled: true,
        text: "DRAFT",
      },
      pageNumbers: {
        ...DEFAULT_PDF_SETTINGS.pageNumbers,
        enabled: true,
        format: "of-total",
      },
      headerFooter: {
        ...DEFAULT_PDF_SETTINGS.headerFooter,
        enabled: true,
        headerLeft: "Report",
        footerRight: "Confidential",
      },
      metadata: {
        title: "Merged Export",
        author: "PDF Studio",
        subject: "Unit Test",
        keywords: "pdf, studio",
      },
    },
  };

  const exported = await buildVectorPdfBytes(snapshot, sources, undefined, true);
  const outDoc = await PDFDocument.load(exported);
  assert.equal(outDoc.getPageCount(), 3);
  assert.equal(outDoc.getTitle(), "Merged Export");
  assert.equal(outDoc.getAuthor(), "PDF Studio");
  assert.equal(outDoc.getPage(0).getRotation().angle, 90);
  const p3Box = outDoc.getPage(2).getCropBox();
  assert.equal(Math.round(p3Box.width), 480);
  assert.equal(Math.round(p3Box.height), 640);
});

test("extracts only selected page indices when requested", async () => {
  const srcA = await makeTestSource("a", 3);
  const sources = new Map<string, PdfSourceDocument>([[srcA.id, srcA]]);
  const snapshot: PdfStudioSnapshot = {
    pages: [0, 1, 2].map((i) => ({
      id: `p-${i}`,
      sourceId: srcA.id,
      sourcePageIndex: i,
      rotation: 0,
      annotations: [],
    })),
    settings: { ...DEFAULT_PDF_SETTINGS, pageSize: "a4" },
  };

  const extracted = await buildVectorPdfBytes(snapshot, sources, [0, 2]);
  const outDoc = await PDFDocument.load(extracted);
  assert.equal(outDoc.getPageCount(), 2);
  assert.equal(Math.round(outDoc.getPage(0).getSize().width), 595);
  assert.equal(Math.round(outDoc.getPage(0).getSize().height), 842);
});

test("groups adjacent PDF text runs into editable lines", () => {
  const blocks = groupTextRunsIntoBlocks([
    {
      str: "Invoice",
      x: 0.1,
      y: 0.1,
      width: 0.1,
      height: 0.02,
      fontSize: 16,
      fontFamily: "helvetica",
      bold: true,
      italic: false,
    },
    {
      str: "#1042",
      x: 0.21,
      y: 0.101,
      width: 0.08,
      height: 0.02,
      fontSize: 16,
      fontFamily: "helvetica",
      bold: true,
      italic: false,
    },
    {
      str: "Total: $250.00",
      x: 0.1,
      y: 0.2,
      width: 0.2,
      height: 0.02,
      fontSize: 12,
      fontFamily: "helvetica",
      bold: false,
      italic: false,
    },
  ]);

  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].text, "Invoice #1042");
  assert.equal(blocks[1].text, "Total: $250.00");
});

test("exports direct in-place text edits cleanly", async () => {
  const src = await makeTestSource("edit", 1);
  const sources = new Map<string, PdfSourceDocument>([[src.id, src]]);
  const snapshot: PdfStudioSnapshot = {
    pages: [
      {
        id: "p1",
        sourceId: src.id,
        sourcePageIndex: 0,
        rotation: 0,
        annotations: [
          {
            id: "te1",
            kind: "text-edit",
            blockKey: "83:75:0",
            origX: 0.08,
            origY: 0.07,
            origWidth: 0.3,
            origHeight: 0.03,
            originalText: "Source edit Page 1",
            x: 0.08,
            y: 0.07,
            width: 0.3,
            height: 0.03,
            text: "Updated Title 2026",
            fontSize: 16,
            color: "#1c1813",
            bgColor: "#ffffff",
            fontFamily: "helvetica",
            bold: true,
            opacity: 1,
          },
        ],
      },
    ],
    settings: { ...DEFAULT_PDF_SETTINGS },
  };

  const exported = await buildVectorPdfBytes(snapshot, sources);
  const outDoc = await PDFDocument.load(exported);
  assert.equal(outDoc.getPageCount(), 1);
  assert.ok(exported.byteLength > src.bytes.byteLength);
});

test("encrypts PDF with RC4-128 and verifies unlock round-trip with pdfjs-dist", async () => {
  const doc = await PDFDocument.create();
  const page = doc.addPage([500, 700]);
  page.drawText("Secret Contract 2026", { x: 50, y: 640, size: 18 });
  const plainBytes = await doc.save();

  const encryptedBytes = await encryptPdfBytes(plainBytes, {
    userPassword: "secret-password",
  });

  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

  // 1. Opening without a password must fail with PasswordException (code 1)
  await assert.rejects(
    async () => {
      await pdfjs.getDocument({ data: encryptedBytes.slice() }).promise;
    },
    (err: unknown) =>
      (err as { name?: string; code?: number })?.name === "PasswordException" &&
      (err as { code?: number })?.code === 1,
  );

  // 2. Opening with wrong password must fail with PasswordException (code 2)
  await assert.rejects(
    async () => {
      await pdfjs.getDocument({
        data: encryptedBytes.slice(),
        password: "wrong-password",
      }).promise;
    },
    (err: unknown) =>
      (err as { name?: string; code?: number })?.name === "PasswordException" &&
      (err as { code?: number })?.code === 2,
  );

  // 3. Opening with correct password must unlock and preserve text
  const unlocked = await pdfjs.getDocument({
    data: encryptedBytes.slice(),
    password: "secret-password",
  }).promise;
  assert.equal(unlocked.numPages, 1);
  const p1 = await unlocked.getPage(1);
  const content = await p1.getTextContent();
  const text = content.items
    .map((item) => ("str" in item ? item.str : ""))
    .join(" ");
  assert.ok(
    text.includes("Secret Contract 2026"),
    `Expected decrypted text to include 'Secret Contract 2026', got: ${text}`,
  );
  await unlocked.cleanup();
});

test("exports rich formatted text (lists, underline, alignment, callout) and tables", async () => {
  const snapshot: PdfStudioSnapshot = {
    pages: [
      {
        id: "blank-1",
        sourceId: "blank",
        sourcePageIndex: 0,
        rotation: 0,
        blankSize: { width: 595.28, height: 841.89 },
        annotations: [
          {
            id: "h1",
            kind: "text",
            x: 0.08,
            y: 0.08,
            width: 0.84,
            text: "Quarterly Proposal",
            fontSize: 28,
            color: "#1c1813",
            fontFamily: "helvetica",
            bold: true,
            underline: true,
            align: "center",
            opacity: 1,
          },
          {
            id: "list1",
            kind: "text",
            x: 0.08,
            y: 0.18,
            width: 0.84,
            text: "Item one\nItem two",
            fontSize: 14,
            color: "#1c1813",
            fontFamily: "helvetica",
            listStyle: "numbered",
            lineHeight: 1.6,
            bgColor: "#f8f4ec",
            borderColor: "#d6cfc2",
            opacity: 1,
          },
          {
            id: "tbl1",
            kind: "table",
            x: 0.08,
            y: 0.35,
            width: 0.84,
            height: 0.2,
            rows: [
              ["Item", "Qty", "Price"],
              ["Design", "1", "$1,200"],
              ["Build", "1", "$2,400"],
            ],
            headerRow: true,
            headerBg: "#1c1813",
            headerColor: "#ffffff",
            borderColor: "#cbd5e1",
            textColor: "#1c1813",
            fontSize: 11,
            opacity: 1,
          },
        ],
      },
    ],
    settings: { ...DEFAULT_PDF_SETTINGS },
  };

  const bytes = await buildVectorPdfBytes(snapshot, new Map());
  const outDoc = await PDFDocument.load(bytes);
  assert.equal(outDoc.getPageCount(), 1);
  assert.ok(bytes.byteLength > 1000);
});

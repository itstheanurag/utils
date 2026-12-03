export type PdfToolId =
  | "select"
  | "edit-text"
  | "text"
  | "draw"
  | "highlight"
  | "arrow"
  | "rect"
  | "ellipse"
  | "stamp"
  | "sign"
  | "whiteout"
  | "redact"
  | "organize"
  | "crop"
  | "resize"
  | "watermark"
  | "page-numbers"
  | "header-footer"
  | "metadata"
  | "forms"
  | "split"
  | "to-text"
  | "inspect"
  | "create";

export type PdfFontFamily = "helvetica" | "times" | "courier";
export type PdfTextAlign = "left" | "center" | "right";
export type PdfListStyle = "none" | "bullet" | "numbered";

export type PdfPoint = {
  x: number; // normalized 0..1 from left
  y: number; // normalized 0..1 from top
};

export type PdfCropBox = {
  x: number; // normalized 0..1 from left
  y: number; // normalized 0..1 from top
  width: number; // normalized 0..1
  height: number; // normalized 0..1
};

export type PdfAnnotationBase = {
  id: string;
  opacity: number;
};

export type PdfTextAnnotation = PdfAnnotationBase & {
  kind: "text";
  x: number;
  y: number;
  width: number;
  text: string;
  fontSize: number; // in PDF points (at 1x page height ~792-842pt)
  color: string;
  fontFamily: PdfFontFamily;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: PdfTextAlign;
  lineHeight?: number;
  listStyle?: PdfListStyle;
  bgColor?: string;
  borderColor?: string;
};

export type PdfTableAnnotation = PdfAnnotationBase & {
  kind: "table";
  x: number;
  y: number;
  width: number;
  height: number;
  rows: string[][];
  headerRow: boolean;
  headerBg: string;
  headerColor: string;
  borderColor: string;
  textColor: string;
  fontSize: number;
};

export type PdfDrawAnnotation = PdfAnnotationBase & {
  kind: "draw";
  points: PdfPoint[];
  color: string;
  strokeWidth: number;
};

export type PdfBoxAnnotation = PdfAnnotationBase & {
  kind: "highlight" | "rect" | "ellipse" | "whiteout" | "redact";
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  fillColor?: string;
  strokeWidth?: number;
};

export type PdfLineAnnotation = PdfAnnotationBase & {
  kind: "arrow" | "line";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  strokeWidth: number;
};

export type PdfImageAnnotation = PdfAnnotationBase & {
  kind: "image";
  x: number;
  y: number;
  width: number;
  height: number;
  dataUrl: string;
  name: string;
  isSignature?: boolean;
};

export type PdfTextEditAnnotation = PdfAnnotationBase & {
  kind: "text-edit";
  blockKey: string;
  origX: number;
  origY: number;
  origWidth: number;
  origHeight: number;
  originalText: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  fontSize: number;
  color: string;
  bgColor: string;
  fontFamily: PdfFontFamily;
  bold?: boolean;
  italic?: boolean;
};

export type PdfDetectedTextBlock = {
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  fontSize: number;
  fontFamily: PdfFontFamily;
  bold: boolean;
  italic: boolean;
};

export type PdfAnnotation =
  | PdfTextAnnotation
  | PdfTextEditAnnotation
  | PdfTableAnnotation
  | PdfDrawAnnotation
  | PdfBoxAnnotation
  | PdfLineAnnotation
  | PdfImageAnnotation;

export type PdfRotation = 0 | 90 | 180 | 270;

export type PdfPageItem = {
  id: string;
  sourceId: string | "blank";
  sourcePageIndex: number; // 0-based index in source PDF
  rotation: PdfRotation;
  crop?: PdfCropBox;
  blankSize?: { width: number; height: number };
  annotations: PdfAnnotation[];
};

export type PdfWatermarkSettings = {
  enabled: boolean;
  text: string;
  opacity: number;
  size: number;
  angle: number;
  color: string;
};

export type PdfPageNumberPosition =
  | "bottom-center"
  | "bottom-right"
  | "bottom-left"
  | "top-center"
  | "top-right"
  | "top-left";

export type PdfPageNumberFormat = "number" | "of-total" | "page-n";

export type PdfPageNumberSettings = {
  enabled: boolean;
  position: PdfPageNumberPosition;
  start: number;
  size: number;
  format: PdfPageNumberFormat;
  color: string;
};

export type PdfHeaderFooterSettings = {
  enabled: boolean;
  headerLeft: string;
  headerCenter: string;
  headerRight: string;
  footerLeft: string;
  footerCenter: string;
  footerRight: string;
  size: number;
  color: string;
};

export type PdfPageSizePreset = "original" | "a4" | "letter" | "legal";

export type PdfMetadataSettings = {
  title: string;
  author: string;
  subject: string;
  keywords: string;
};

export type PdfFormFieldInfo = {
  name: string;
  type: "text" | "checkbox" | "dropdown" | "radio" | "other";
  value: string | boolean;
  options?: string[];
};

export type PdfDocumentSettings = {
  watermark: PdfWatermarkSettings;
  pageNumbers: PdfPageNumberSettings;
  headerFooter: PdfHeaderFooterSettings;
  pageSize: PdfPageSizePreset;
  metadata: PdfMetadataSettings;
  formValues: Record<string, string | boolean>;
  flattenForms: boolean;
};

export type PdfStudioSnapshot = {
  pages: PdfPageItem[];
  settings: PdfDocumentSettings;
};

export type PdfSourceDocument = {
  id: string;
  name: string;
  file: File;
  bytes: Uint8Array;
  pageCount: number;
  wasProtected?: boolean;
  password?: string;
};

export const DEFAULT_PDF_SETTINGS: PdfDocumentSettings = {
  watermark: {
    enabled: false,
    text: "CONFIDENTIAL",
    opacity: 0.16,
    size: 56,
    angle: 45,
    color: "#6b7280",
  },
  pageNumbers: {
    enabled: false,
    position: "bottom-center",
    start: 1,
    size: 11,
    format: "number",
    color: "#334155",
  },
  headerFooter: {
    enabled: false,
    headerLeft: "",
    headerCenter: "",
    headerRight: "",
    footerLeft: "",
    footerCenter: "",
    footerRight: "",
    size: 10,
    color: "#475569",
  },
  pageSize: "original",
  metadata: {
    title: "",
    author: "",
    subject: "",
    keywords: "",
  },
  formValues: {},
  flattenForms: false,
};

export const PAGE_SIZE_POINTS: Record<
  Exclude<PdfPageSizePreset, "original">,
  { width: number; height: number; label: string }
> = {
  a4: { width: 595.28, height: 841.89, label: "A4 (210 × 297 mm)" },
  letter: { width: 612, height: 792, label: "US Letter (8.5 × 11 in)" },
  legal: { width: 612, height: 1008, label: "US Legal (8.5 × 14 in)" },
};

export const PRESET_STAMPS = [
  { id: "approved", label: "APPROVED", color: "#15803d" },
  { id: "confidential", label: "CONFIDENTIAL", color: "#b91c1c" },
  { id: "draft", label: "DRAFT", color: "#1d4ed8" },
  { id: "paid", label: "PAID", color: "#047857" },
  { id: "reviewed", label: "REVIEWED", color: "#6d28d9" },
  { id: "urgent", label: "URGENT", color: "#c2410c" },
] as const;

export function createStudioId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Maps legacy /tools/* PDF action slugs onto the new PDF Studio tool IDs.
 */
export function resolvePdfStudioTool(op?: string): PdfToolId {
  switch (op) {
    case "reorder":
    case "rotate":
    case "delete":
    case "blank":
    case "merge":
    case "organize":
      return "organize";
    case "extract":
    case "split":
    case "split-zip":
      return "split";
    case "edit-text":
      return "edit-text";
    case "text":
      return "text";
    case "draw":
      return "draw";
    case "highlight":
      return "highlight";
    case "arrow":
      return "arrow";
    case "rect":
      return "rect";
    case "ellipse":
      return "ellipse";
    case "stamp":
      return "stamp";
    case "sign":
      return "sign";
    case "whiteout":
      return "whiteout";
    case "redact":
      return "redact";
    case "crop":
      return "crop";
    case "resize":
      return "resize";
    case "watermark":
      return "watermark";
    case "page-numbers":
      return "page-numbers";
    case "header-footer":
      return "header-footer";
    case "metadata":
      return "metadata";
    case "forms":
      return "forms";
    case "to-text":
      return "to-text";
    case "page-count":
    case "inspect":
    case "to-base64":
    case "compress":
    case "to-images":
      return "inspect";
    case "images-to-pdf":
    case "text-to-pdf":
    case "from-base64":
    case "create":
      return "create";
    default:
      return "select";
  }
}

export function formatPageNumberLabel(
  index: number,
  total: number,
  settings: PdfPageNumberSettings,
): string {
  const num = index + settings.start;
  if (settings.format === "of-total") {
    return `${num} / ${total + settings.start - 1}`;
  }
  if (settings.format === "page-n") {
    return `Page ${num}`;
  }
  return String(num);
}

export function annotationBounds(ann: PdfAnnotation): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  switch (ann.kind) {
    case "draw": {
      if (!ann.points.length) return { x: 0, y: 0, width: 0, height: 0 };
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const pt of ann.points) {
        if (pt.x < minX) minX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y > maxY) maxY = pt.y;
      }
      return {
        x: minX,
        y: minY,
        width: Math.max(0.02, maxX - minX),
        height: Math.max(0.02, maxY - minY),
      };
    }
    case "arrow":
    case "line": {
      const x = Math.min(ann.x1, ann.x2);
      const y = Math.min(ann.y1, ann.y2);
      return {
        x,
        y,
        width: Math.max(0.02, Math.abs(ann.x2 - ann.x1)),
        height: Math.max(0.02, Math.abs(ann.y2 - ann.y1)),
      };
    }
    case "text": {
      const lines = Math.max(1, ann.text.split(/\r?\n/).length);
      const lh = ann.lineHeight ?? 1.35;
      const estHeight = Math.max(0.035, (ann.fontSize * lh * lines) / 800);
      return {
        x: ann.x,
        y: ann.y,
        width: Math.max(0.08, ann.width),
        height: estHeight,
      };
    }
    case "table":
      return {
        x: ann.x,
        y: ann.y,
        width: ann.width,
        height: ann.height,
      };
    case "text-edit":
      return {
        x: Math.min(ann.origX, ann.x),
        y: Math.min(ann.origY, ann.y),
        width: Math.max(ann.origWidth, ann.width),
        height: Math.max(ann.origHeight, ann.height),
      };
    case "highlight":
    case "rect":
    case "ellipse":
    case "whiteout":
    case "redact":
    case "image":
      return {
        x: ann.x,
        y: ann.y,
        width: ann.width,
        height: ann.height,
      };
  }
}

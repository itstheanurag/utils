import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";

export type InvoicePdfParty = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

export type InvoicePdfInput = {
  logo: string | null;
  logoPosition: "left" | "center" | "right";
  logoSize: number;
  accent: string;
  textColor: string;
  variant: "classic" | "modern" | "minimal";
  title: string;
  from: InvoicePdfParty & { website: string };
  to: InvoicePdfParty;
  number: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  terms: string;
  notes: string;
  taxRate: number;
  discountRate: number;
  items: Array<{
    id: string;
    description: string;
    quantity: number;
    rate: number;
  }>;
};

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 46;

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "").trim();
  const value =
    clean.length === 3
      ? clean
          .split("")
          .map((character) => character + character)
          .join("")
      : clean;
  const parsed = Number.parseInt(value || "1c1813", 16);
  if (Number.isNaN(parsed)) return rgb(0.11, 0.09, 0.08);
  return rgb(
    ((parsed >> 16) & 255) / 255,
    ((parsed >> 8) & 255) / 255,
    (parsed & 255) / 255,
  );
}

const muted = rgb(0.47, 0.44, 0.4);
const hairline = rgb(0.85, 0.82, 0.78);

const safe = (value: string) => (value ?? "").replace(/[^\u0000-\u00ff]/g, "?");

const currencySymbol = (currency: string) => {
  try {
    const symbol = new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
    })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value;
    if (!symbol || !/^[\x20-\x7e]+$/.test(symbol)) {
      return `${currency} `;
    }
    return symbol;
  } catch {
    return `${currency} `;
  }
};

const money = (value: number, currency: string) => {
  const amount = (Number.isFinite(value) ? value : 0).toLocaleString(
    undefined,
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  );
  return `${currencySymbol(currency)}${amount}`;
};

const formatDate = (value: string) => {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

const wrap = (
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string[] => {
  const output: string[] = [];
  for (const rawLine of safe(text).split("\n")) {
    const words = rawLine.split(/\s+/).filter(Boolean);
    if (!words.length) {
      output.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) <= maxWidth) {
        line = next;
      } else {
        if (line) output.push(line);
        line = word;
      }
    }
    if (line) output.push(line);
  }
  return output.length ? output : [""];
};

type Cursor = {
  pdf: PDFDocument;
  page: PDFPage;
  y: number;
  accent: ReturnType<typeof rgb>;
  text: ReturnType<typeof rgb>;
  serif: PDFFont;
  serifBold: PDFFont;
  sans: PDFFont;
  sansBold: PDFFont;
};

function newPage(cursor: Cursor) {
  cursor.page = cursor.pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  cursor.y = PAGE_HEIGHT - MARGIN;
  return cursor.page;
}

function ensureSpace(cursor: Cursor, needed: number, header?: () => void) {
  if (cursor.y - needed >= MARGIN + 28) return;
  newPage(cursor);
  header?.();
}

function text(
  cursor: Cursor,
  value: string,
  options: {
    x: number;
    y: number;
    size: number;
    font: PDFFont;
    color: ReturnType<typeof rgb>;
  },
) {
  cursor.page.drawText(safe(value), options);
}

function paragraph(
  cursor: Cursor,
  value: string,
  options: {
    x: number;
    y: number;
    width: number;
    size: number;
    lineHeight: number;
    font: PDFFont;
    color: ReturnType<typeof rgb>;
  },
): number {
  let y = options.y;
  for (const line of wrap(value, options.font, options.size, options.width)) {
    text(cursor, line, {
      x: options.x,
      y,
      size: options.size,
      font: options.font,
      color: options.color,
    });
    y -= options.lineHeight;
  }
  return y;
}

async function embedLogo(pdf: PDFDocument, dataUrl: string | null) {
  if (!dataUrl) return null;
  const match = /^data:(image\/[a-z0-9.+-]+);base64,(.*)$/i.exec(dataUrl);
  if (!match) return null;
  try {
    if (match[1] === "image/png") {
      return await pdf.embedPng(base64ToBytes(match[2]));
    }
    if (match[1] === "image/jpeg") {
      return await pdf.embedJpg(base64ToBytes(match[2]));
    }
    const png = await rasterize(dataUrl);
    return await pdf.embedPng(png);
  } catch {
    return null;
  }
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value.replace(/\s/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function rasterize(dataUrl: string): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const max = 1200;
      const scale = Math.min(1, max / image.naturalWidth);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Could not prepare the logo."));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(async (blob) => {
        if (!blob) {
          reject(new Error("Could not prepare the logo."));
          return;
        }
        resolve(new Uint8Array(await blob.arrayBuffer()));
      }, "image/png");
    };
    image.onerror = () => reject(new Error("Could not read the logo."));
    image.src = dataUrl;
  });
}

export async function buildInvoicePdf(
  state: InvoicePdfInput,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const serifBold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const sans = await pdf.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const first = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const cursor: Cursor = {
    pdf,
    page: first,
    y: PAGE_HEIGHT - MARGIN,
    accent: hexToRgb(state.accent),
    text: hexToRgb(state.textColor),
    serif,
    serifBold,
    sans,
    sansBold,
  };

  const logo = await embedLogo(pdf, state.logo);
  const logoWidth = Math.min(180, Math.max(36, state.logoSize * 0.72));
  const logoHeight = logo
    ? Math.min(70, (logo.height / logo.width) * logoWidth)
    : 0;
  const align = state.logoPosition;

  const drawBrand = (onBand: boolean) => {
    const color = onBand ? rgb(1, 1, 1) : cursor.text;
    if (logo) {
      const x =
        align === "center"
          ? (PAGE_WIDTH - logoWidth) / 2
          : align === "right"
            ? PAGE_WIDTH - MARGIN - logoWidth
            : MARGIN;
      const y = onBand
        ? PAGE_HEIGHT - 43 - logoHeight / 2
        : cursor.y - logoHeight;
      if (onBand) {
        cursor.page.drawRectangle({
          x: x - 8,
          y: y - 6,
          width: logoWidth + 16,
          height: logoHeight + 12,
          color: rgb(1, 1, 1),
          opacity: 0.92,
        });
      }
      cursor.page.drawImage(logo, {
        x,
        y,
        width: logoWidth,
        height: logoHeight,
      });
      if (!onBand) cursor.y = y - 22;
      return;
    }
    const name = safe(state.from.name || "Your business");
    const width = serif.widthOfTextAtSize(name, 21);
    const x =
      align === "center"
        ? (PAGE_WIDTH - width) / 2
        : align === "right"
          ? PAGE_WIDTH - MARGIN - width
          : MARGIN;
    const y = onBand ? PAGE_HEIGHT - 52 : cursor.y - 20;
    text(cursor, name, { x, y, size: 21, font: serif, color });
    if (!onBand) cursor.y = y - 22;
  };

  if (state.variant === "modern") {
    cursor.page.drawRectangle({
      x: 0,
      y: PAGE_HEIGHT - 86,
      width: PAGE_WIDTH,
      height: 86,
      color: cursor.accent,
    });
    drawBrand(true);
    cursor.y = PAGE_HEIGHT - 86 - 42;
  } else {
    if (logo) drawBrand(false);
    else drawBrand(false);
    cursor.y -= 8;
  }

  // Title + meta
  const titleSize = state.variant === "minimal" ? 30 : 36;
  text(cursor, (state.title || "Invoice").toUpperCase(), {
    x: MARGIN,
    y: cursor.y - titleSize,
    size: titleSize,
    font: serifBold,
    color: cursor.accent,
  });
  text(cursor, state.number || "INV-001", {
    x: MARGIN,
    y: cursor.y - titleSize - 14,
    size: 7.5,
    font: sans,
    color: muted,
  });

  const metaRight = PAGE_WIDTH - MARGIN;
  const metaRows: Array<[string, string]> = [
    ["Issued", formatDate(state.issueDate)],
    ["Due", formatDate(state.dueDate)],
    ["Currency", state.currency],
  ];
  let metaY = cursor.y - 10;
  for (const [label, value] of metaRows) {
    text(cursor, label.toUpperCase(), {
      x: metaRight - 70,
      y: metaY,
      size: 6.5,
      font: sans,
      color: muted,
    });
    const width = sansBold.widthOfTextAtSize(safe(value), 9);
    text(cursor, value, {
      x: metaRight - width,
      y: metaY - 11,
      size: 9,
      font: sansBold,
      color: cursor.text,
    });
    metaY -= 24;
  }

  cursor.y -= titleSize + 34;
  if (state.variant !== "minimal") {
    cursor.page.drawLine({
      start: { x: MARGIN, y: cursor.y },
      end: { x: PAGE_WIDTH - MARGIN, y: cursor.y },
      thickness: state.variant === "modern" ? 1 : 1.6,
      color: cursor.accent,
    });
  } else {
    cursor.page.drawLine({
      start: { x: MARGIN, y: cursor.y },
      end: { x: PAGE_WIDTH - MARGIN, y: cursor.y },
      thickness: 0.6,
      color: hairline,
    });
  }

  cursor.y -= 26;

  // Parties
  const columnWidth = (PAGE_WIDTH - MARGIN * 2 - 28) / 2;
  const partiesTop = cursor.y;
  const drawParty = (
    x: number,
    label: string,
    party: InvoicePdfParty & { website?: string },
  ) => {
    let y = partiesTop;
    text(cursor, label.toUpperCase(), {
      x,
      y,
      size: 6.5,
      font: sans,
      color: muted,
    });
    y -= 14;
    text(
      cursor,
      party.name || (label === "From" ? "Your business" : "Client"),
      {
        x,
        y,
        size: 10.5,
        font: sansBold,
        color: cursor.text,
      },
    );
    y -= 13;
    const lines = [party.address, party.email, party.phone, party.website]
      .filter(Boolean)
      .join("\n");
    y = paragraph(cursor, lines, {
      x,
      y: y - 2,
      width: columnWidth,
      size: 8.5,
      lineHeight: 11,
      font: sans,
      color: muted,
    });
    return y;
  };
  const leftBottom = drawParty(MARGIN, "From", state.from);
  drawParty(MARGIN + columnWidth + 28, "Bill to", state.to);
  cursor.y = Math.min(cursor.y - 84, leftBottom) - 20;

  // Table header
  const colAmount = PAGE_WIDTH - MARGIN;
  const colRate = colAmount - 82;
  const colQty = colRate - 54;
  const descWidth = colQty - MARGIN - 30;

  const drawTableHeader = () => {
    if (state.variant === "modern") {
      cursor.page.drawRectangle({
        x: MARGIN,
        y: cursor.y - 6,
        width: PAGE_WIDTH - MARGIN * 2,
        height: 20,
        color: cursor.accent,
      });
    }
    const color =
      state.variant === "modern"
        ? rgb(1, 1, 1)
        : state.variant === "minimal"
          ? muted
          : cursor.accent;
    const labels: Array<[string, number, "left" | "right"]> = [
      ["Description", MARGIN, "left"],
      ["Qty", colQty, "right"],
      ["Rate", colRate, "right"],
      ["Amount", colAmount, "right"],
    ];
    for (const [label, x, align] of labels) {
      const width = sans.widthOfTextAtSize(label.toUpperCase(), 6.5);
      text(cursor, label.toUpperCase(), {
        x: align === "right" ? x - width : x,
        y: cursor.y,
        size: 6.5,
        font: sans,
        color,
      });
    }
    cursor.y -= 16;
    if (state.variant !== "modern") {
      cursor.page.drawLine({
        start: { x: MARGIN, y: cursor.y },
        end: { x: colAmount, y: cursor.y },
        thickness: 0.7,
        color: hairline,
      });
      cursor.y -= 6;
    }
  };

  drawTableHeader();

  // Items
  for (const item of state.items) {
    const lines = wrap(item.description || "Line item", sans, 9, descWidth);
    const rowHeight = Math.max(22, lines.length * 11 + 10);
    ensureSpace(cursor, rowHeight + 20, () => {
      drawTableHeader();
    });
    let lineY = cursor.y - 11;
    for (const line of lines) {
      text(cursor, line, {
        x: MARGIN,
        y: lineY,
        size: 9,
        font: sansBold,
        color: cursor.text,
      });
      lineY -= 11;
    }
    const qty = String(item.quantity);
    const qtyWidth = sans.widthOfTextAtSize(qty, 9);
    text(cursor, qty, {
      x: colQty - qtyWidth,
      y: cursor.y - 11,
      size: 9,
      font: sans,
      color: cursor.text,
    });
    const rate = money(item.rate, state.currency);
    const rateWidth = sans.widthOfTextAtSize(safe(rate), 9);
    text(cursor, rate, {
      x: colRate - rateWidth,
      y: cursor.y - 11,
      size: 9,
      font: sans,
      color: cursor.text,
    });
    const amount = money(item.quantity * item.rate, state.currency);
    const amountWidth = sansBold.widthOfTextAtSize(safe(amount), 9);
    text(cursor, amount, {
      x: colAmount - amountWidth,
      y: cursor.y - 11,
      size: 9,
      font: sansBold,
      color: cursor.text,
    });
    cursor.y -= rowHeight;
    cursor.page.drawLine({
      start: { x: MARGIN, y: cursor.y + 4 },
      end: { x: colAmount, y: cursor.y + 4 },
      thickness: 0.4,
      color: hairline,
    });
  }

  const subtotal = state.items.reduce(
    (sum, item) => sum + item.quantity * item.rate,
    0,
  );
  const discount = subtotal * (state.discountRate / 100);
  const taxable = subtotal - discount;
  const tax = taxable * (state.taxRate / 100);
  const total = taxable + tax;

  cursor.y -= 18;
  ensureSpace(cursor, 92);
  const totalsX = PAGE_WIDTH - MARGIN - 190;
  const drawTotalRow = (label: string, value: string, strong = false) => {
    text(cursor, label, {
      x: totalsX,
      y: cursor.y,
      size: strong ? 9 : 8.5,
      font: strong ? sansBold : sans,
      color: strong ? cursor.accent : muted,
    });
    const width = (strong ? sansBold : sans).widthOfTextAtSize(
      safe(value),
      strong ? 12 : 8.5,
    );
    text(cursor, value, {
      x: PAGE_WIDTH - MARGIN - width,
      y: cursor.y,
      size: strong ? 12 : 8.5,
      font: strong ? sansBold : sans,
      color: strong ? cursor.accent : cursor.text,
    });
    cursor.y -= strong ? 18 : 14;
  };
  drawTotalRow("Subtotal", money(subtotal, state.currency));
  if (state.discountRate > 0) {
    drawTotalRow(
      `Discount (${state.discountRate}%)`,
      `-${money(discount, state.currency)}`,
    );
  }
  if (state.taxRate > 0) {
    drawTotalRow(`Tax (${state.taxRate}%)`, money(tax, state.currency));
  }
  cursor.page.drawLine({
    start: { x: totalsX, y: cursor.y + 6 },
    end: { x: PAGE_WIDTH - MARGIN, y: cursor.y + 6 },
    thickness: 1.2,
    color: cursor.accent,
  });
  cursor.y -= 4;
  drawTotalRow("Total", money(total, state.currency), true);

  // Notes + terms
  if (state.notes || state.terms) {
    cursor.y -= 16;
    ensureSpace(cursor, 70);
    const colWidth = (PAGE_WIDTH - MARGIN * 2 - 28) / 2;
    const notesTop = cursor.y;
    let notesBottom = notesTop;
    if (state.notes) {
      text(cursor, "NOTES", {
        x: MARGIN,
        y: notesTop,
        size: 6.5,
        font: sans,
        color: muted,
      });
      notesBottom = paragraph(cursor, state.notes, {
        x: MARGIN,
        y: notesTop - 14,
        width: colWidth,
        size: 8.5,
        lineHeight: 11,
        font: sans,
        color: muted,
      });
    }
    if (state.terms) {
      const x = MARGIN + colWidth + 28;
      text(cursor, "TERMS", {
        x,
        y: notesTop,
        size: 6.5,
        font: sans,
        color: muted,
      });
      notesBottom = Math.min(
        notesBottom,
        paragraph(cursor, state.terms, {
          x,
          y: notesTop - 14,
          width: colWidth,
          size: 8.5,
          lineHeight: 11,
          font: sans,
          color: muted,
        }),
      );
    }
    cursor.y = notesBottom;
  }

  // Small credit on the last page, above the margin.
  const credit = "CREATED WITH UTILS.SBS";
  const creditWidth = sans.widthOfTextAtSize(credit, 6.5);
  text(cursor, credit, {
    x: (PAGE_WIDTH - creditWidth) / 2,
    y: 28,
    size: 6.5,
    font: sans,
    color: rgb(0.72, 0.7, 0.66),
  });

  return pdf.save();
}

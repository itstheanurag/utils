export type Confidence = "high" | "medium" | "low";

export type FileTypeMatch = {
  label: string;
  mime: string;
  extension: string;
  category: string;
  confidence: Confidence;
  note?: string;
};

export type TextEncoding =
  | "auto"
  | "utf-8"
  | "utf-16le"
  | "utf-16be"
  | "windows-1252"
  | "iso-8859-1"
  | "windows-1251"
  | "shift_jis"
  | "gbk"
  | "big5"
  | "euc-kr";

export type TargetEncoding = "utf-8" | "utf-8-bom" | "utf-16le" | "utf-16be";

export type LineEnding = "lf" | "crlf" | "cr";

const decoderLabels: Record<Exclude<TextEncoding, "auto">, string> = {
  "utf-8": "utf-8",
  "utf-16le": "utf-16le",
  "utf-16be": "utf-16be",
  "windows-1252": "windows-1252",
  "iso-8859-1": "iso-8859-1",
  "windows-1251": "windows-1251",
  shift_jis: "shift_jis",
  gbk: "gbk",
  big5: "big5",
  "euc-kr": "euc-kr",
};

export const textEncodingOptions: Array<{
  value: TextEncoding;
  label: string;
}> = [
  { value: "auto", label: "Detect automatically" },
  { value: "utf-8", label: "UTF-8" },
  { value: "utf-16le", label: "UTF-16 LE" },
  { value: "utf-16be", label: "UTF-16 BE" },
  { value: "windows-1252", label: "Windows-1252" },
  { value: "iso-8859-1", label: "ISO-8859-1" },
  { value: "windows-1251", label: "Windows-1251 (Cyrillic)" },
  { value: "shift_jis", label: "Shift JIS" },
  { value: "gbk", label: "GBK" },
  { value: "big5", label: "Big5" },
  { value: "euc-kr", label: "EUC-KR" },
];

export const targetEncodingOptions: Array<{
  value: TargetEncoding;
  label: string;
}> = [
  { value: "utf-8", label: "UTF-8" },
  { value: "utf-8-bom", label: "UTF-8 with BOM" },
  { value: "utf-16le", label: "UTF-16 LE (with BOM)" },
  { value: "utf-16be", label: "UTF-16 BE (with BOM)" },
];

function ascii(bytes: Uint8Array, start: number, length: number): string {
  let value = "";
  for (
    let index = start;
    index < start + length && index < bytes.length;
    index++
  )
    value += String.fromCharCode(bytes[index]);
  return value;
}

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) return false;
  return signature.every((byte, index) => bytes[index] === byte);
}

function startsWithAscii(bytes: Uint8Array, value: string): boolean {
  if (bytes.length < value.length) return false;
  for (let index = 0; index < value.length; index++)
    if (bytes[index] !== value.charCodeAt(index)) return false;
  return true;
}

function brand(bytes: Uint8Array, offset: number, value: string): boolean {
  return ascii(bytes, offset, value.length) === value;
}

function looksLikeText(bytes: Uint8Array): boolean {
  if (!bytes.length) return true;
  if (startsWith(bytes, [0xff, 0xfe]) || startsWith(bytes, [0xfe, 0xff]))
    return true;
  const sample = bytes.subarray(0, Math.min(bytes.length, 8192));
  let printable = 0;
  let suspicious = 0;
  for (const byte of sample) {
    if (byte === 0) return false;
    if (byte === 9 || byte === 10 || byte === 13) printable++;
    else if (byte >= 32 && byte !== 127) printable++;
    else suspicious++;
  }
  return suspicious === 0 && printable / sample.length > 0.85;
}

/**
 * Sniff a file from its first bytes. Extension and declared MIME are only used
 * as hints when the signature is generic (for example, ZIP-based documents).
 */
export function detectFileType(
  bytes: Uint8Array,
  fileName = "",
  declaredType = "",
): FileTypeMatch | null {
  const extension = extensionOf(fileName);
  const office = officeFromExtension(extension);

  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    return match("PNG image", "image/png", "png", "Image");
  if (startsWith(bytes, [0xff, 0xd8, 0xff]))
    return match("JPEG image", "image/jpeg", "jpg", "Image");
  if (startsWithAscii(bytes, "GIF87a") || startsWithAscii(bytes, "GIF89a"))
    return match("GIF image", "image/gif", "gif", "Image");
  if (brand(bytes, 0, "RIFF") && brand(bytes, 8, "WEBP"))
    return match("WebP image", "image/webp", "webp", "Image");
  if (brand(bytes, 0, "RIFF") && brand(bytes, 8, "WAVE"))
    return match("WAV audio", "audio/wav", "wav", "Audio");
  if (brand(bytes, 0, "RIFF") && brand(bytes, 8, "AVI "))
    return match("AVI video", "video/x-msvideo", "avi", "Video");
  if (startsWithAscii(bytes, "BM"))
    return match("BMP image", "image/bmp", "bmp", "Image");
  if (
    startsWith(bytes, [0x49, 0x49, 0x2a, 0x00]) ||
    startsWith(bytes, [0x4d, 0x4d, 0x00, 0x2a])
  )
    return match("TIFF image", "image/tiff", "tiff", "Image");
  if (startsWith(bytes, [0x00, 0x00, 0x01, 0x00]))
    return match("ICO icon", "image/x-icon", "ico", "Image");
  if (brand(bytes, 4, "ftyp")) {
    if (brand(bytes, 8, "avif") || brand(bytes, 8, "avis"))
      return match("AVIF image", "image/avif", "avif", "Image");
    if (
      brand(bytes, 8, "heic") ||
      brand(bytes, 8, "heix") ||
      brand(bytes, 8, "hevc") ||
      brand(bytes, 8, "hevx") ||
      brand(bytes, 8, "mif1") ||
      brand(bytes, 8, "msf1")
    )
      return match("HEIC/HEIF image", "image/heic", "heic", "Image");
    if (brand(bytes, 8, "qt  "))
      return match("QuickTime video", "video/quicktime", "mov", "Video");
    if (brand(bytes, 8, "M4A ") || brand(bytes, 8, "M4B "))
      return match("M4A audio", "audio/mp4", "m4a", "Audio");
    return match("MP4 video", "video/mp4", "mp4", "Video");
  }
  if (startsWith(bytes, [0x1a, 0x45, 0xdf, 0xa3])) {
    const head = ascii(bytes, 0, Math.min(bytes.length, 512));
    if (head.includes("webm"))
      return match("WebM video", "video/webm", "webm", "Video");
    return match("Matroska video", "video/x-matroska", "mkv", "Video");
  }
  if (startsWithAscii(bytes, "OggS"))
    return match("Ogg media", "application/ogg", "ogg", "Audio");
  if (startsWithAscii(bytes, "fLaC"))
    return match("FLAC audio", "audio/flac", "flac", "Audio");
  if (startsWithAscii(bytes, "ID3") || startsWith(bytes, [0xff, 0xfb]))
    return match("MP3 audio", "audio/mpeg", "mp3", "Audio");
  if (startsWithAscii(bytes, "%PDF"))
    return match("PDF document", "application/pdf", "pdf", "Document");
  if (startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
    if (extension === "doc")
      return match("Word document", "application/msword", "doc", "Document");
    if (extension === "xls")
      return match(
        "Excel workbook",
        "application/vnd.ms-excel",
        "xls",
        "Spreadsheet",
      );
    if (extension === "ppt")
      return match(
        "PowerPoint presentation",
        "application/vnd.ms-powerpoint",
        "ppt",
        "Presentation",
      );
    return match(
      "Legacy Microsoft Office file",
      "application/x-ole-storage",
      "ole",
      "Document",
      "high",
      "An OLE container used by older Word, Excel and PowerPoint files.",
    );
  }
  if (
    startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]) ||
    startsWith(bytes, [0x50, 0x4b, 0x05, 0x06]) ||
    startsWith(bytes, [0x50, 0x4b, 0x07, 0x08])
  ) {
    if (office) return office;
    return match("ZIP archive", "application/zip", "zip", "Archive");
  }
  if (startsWith(bytes, [0x1f, 0x8b]))
    return match("GZIP archive", "application/gzip", "gz", "Archive");
  if (startsWith(bytes, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c]))
    return match(
      "7-Zip archive",
      "application/x-7z-compressed",
      "7z",
      "Archive",
    );
  if (
    startsWith(bytes, [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07]) ||
    startsWith(bytes, [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x01, 0x00])
  )
    return match("RAR archive", "application/vnd.rar", "rar", "Archive");
  if (ascii(bytes, 257, 5) === "ustar")
    return match("TAR archive", "application/x-tar", "tar", "Archive");
  if (startsWithAscii(bytes, "BZh"))
    return match("Bzip2 archive", "application/x-bzip2", "bz2", "Archive");
  if (startsWith(bytes, [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00]))
    return match("XZ archive", "application/x-xz", "xz", "Archive");
  if (startsWith(bytes, [0x00, 0x61, 0x73, 0x6d]))
    return match("WebAssembly module", "application/wasm", "wasm", "Code");
  if (startsWith(bytes, [0x7f, 0x45, 0x4c, 0x46]))
    return match("ELF executable", "application/x-elf", "elf", "Binary");
  if (startsWithAscii(bytes, "MZ"))
    return match(
      "Windows executable",
      "application/vnd.microsoft.portable-executable",
      "exe",
      "Binary",
    );
  if (startsWithAscii(bytes, "SQLite format 3"))
    return match(
      "SQLite database",
      "application/vnd.sqlite3",
      "sqlite",
      "Database",
    );
  if (startsWithAscii(bytes, "8BPS"))
    return match(
      "Photoshop document",
      "image/vnd.adobe.photoshop",
      "psd",
      "Image",
    );
  if (startsWithAscii(bytes, "{\\rtf"))
    return match("Rich Text document", "application/rtf", "rtf", "Document");
  if (startsWithAscii(bytes, "OTTO"))
    return match("OpenType font", "font/otf", "otf", "Font");
  if (startsWith(bytes, [0x00, 0x01, 0x00, 0x00, 0x00]))
    return match("TrueType font", "font/ttf", "ttf", "Font");
  if (startsWithAscii(bytes, "wOFF"))
    return match("WOFF font", "font/woff", "woff", "Font");
  if (startsWithAscii(bytes, "wOF2"))
    return match("WOFF2 font", "font/woff2", "woff2", "Font");

  if (startsWith(bytes, [0xef, 0xbb, 0xbf]))
    return match(
      "UTF-8 text",
      "text/plain",
      "txt",
      "Text",
      "high",
      "The file begins with a UTF-8 byte-order mark.",
    );

  if (looksLikeText(bytes)) {
    const sample = ascii(bytes, 0, Math.min(bytes.length, 1024)).trimStart();
    const lower = sample.toLowerCase();
    if (lower.startsWith("<!doctype html") || lower.startsWith("<html"))
      return match("HTML document", "text/html", "html", "Document", "medium");
    if (lower.startsWith("<svg"))
      return match("SVG image", "image/svg+xml", "svg", "Image", "medium");
    if (lower.startsWith("<?xml"))
      return match(
        "XML document",
        "application/xml",
        "xml",
        "Document",
        "medium",
      );
    if (lower.startsWith("{") || lower.startsWith("["))
      return match(
        "JSON text",
        "application/json",
        "json",
        "Data",
        "medium",
        "The file starts like a JSON object or array.",
      );
    const firstLine = sample.split(/\r?\n/)[0] ?? "";
    if ((firstLine.match(/,/g) ?? []).length >= 2)
      return match(
        "Delimited text",
        "text/csv",
        "csv",
        "Data",
        "low",
        "Several commas on the first line suggest CSV.",
      );
    return match(
      "Plain text",
      "text/plain",
      "txt",
      "Text",
      "medium",
      "The bytes contain printable text and no binary signatures.",
    );
  }

  if (declaredType)
    return match(
      declaredType,
      declaredType,
      extension || "bin",
      "Binary",
      "low",
      "No known signature was found; the browser-reported type is shown.",
    );
  return null;
}

function match(
  label: string,
  mime: string,
  extension: string,
  category: string,
  confidence: Confidence = "high",
  note?: string,
): FileTypeMatch {
  return { label, mime, extension, category, confidence, note };
}

function officeFromExtension(extension: string): FileTypeMatch | null {
  if (extension === "docx")
    return match(
      "Word document (DOCX)",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "docx",
      "Document",
      "high",
      "A ZIP container identified by its .docx extension.",
    );
  if (extension === "xlsx")
    return match(
      "Excel workbook (XLSX)",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "xlsx",
      "Spreadsheet",
      "high",
      "A ZIP container identified by its .xlsx extension.",
    );
  if (extension === "pptx")
    return match(
      "PowerPoint presentation (PPTX)",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "pptx",
      "Presentation",
      "high",
      "A ZIP container identified by its .pptx extension.",
    );
  if (extension === "epub")
    return match(
      "EPUB book",
      "application/epub+zip",
      "epub",
      "Document",
      "high",
      "A ZIP container identified by its .epub extension.",
    );
  if (extension === "jar")
    return match(
      "Java archive",
      "application/java-archive",
      "jar",
      "Archive",
      "high",
      "A ZIP container identified by its .jar extension.",
    );
  if (extension === "apk")
    return match(
      "Android package",
      "application/vnd.android.package-archive",
      "apk",
      "Archive",
      "high",
      "A ZIP container identified by its .apk extension.",
    );
  return null;
}

export function extensionOf(name: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(name.trim());
  return match ? match[1].toLowerCase() : "";
}

export function isProbablyText(bytes: Uint8Array): boolean {
  return looksLikeText(bytes);
}

export function hexDump(
  bytes: Uint8Array,
  baseOffset = 0,
  bytesPerRow = 16,
): string {
  if (!bytes.length) return "";
  const lines: string[] = [];
  for (let index = 0; index < bytes.length; index += bytesPerRow) {
    const slice = bytes.subarray(index, index + bytesPerRow);
    const hex: string[] = [];
    const text: string[] = [];
    for (let column = 0; column < bytesPerRow; column++) {
      const byte = slice[column];
      if (byte === undefined) {
        hex.push("  ");
        text.push(" ");
      } else {
        hex.push(byte.toString(16).padStart(2, "0"));
        text.push(byte >= 32 && byte < 127 ? String.fromCharCode(byte) : ".");
      }
    }
    lines.push(
      `${(baseOffset + index).toString(16).padStart(8, "0")}  ${hex
        .slice(0, 8)
        .join(" ")}  ${hex.slice(8).join(" ")}  |${text.join("")}|`,
    );
  }
  return lines.join("\n");
}

export function wrapBase64(value: string, width = 0): string {
  if (!width || width <= 0) return value;
  const lines: string[] = [];
  for (let index = 0; index < value.length; index += width)
    lines.push(value.slice(index, index + width));
  return lines.join("\n");
}

export function dataUri(mime: string, base64: string): string {
  return `data:${mime || "application/octet-stream"};base64,${base64}`;
}

export function detectBom(bytes: Uint8Array): {
  encoding: "utf-8" | "utf-16le" | "utf-16be";
  length: number;
} | null {
  if (startsWith(bytes, [0xef, 0xbb, 0xbf]))
    return { encoding: "utf-8", length: 3 };
  if (startsWith(bytes, [0xff, 0xfe]))
    return { encoding: "utf-16le", length: 2 };
  if (startsWith(bytes, [0xfe, 0xff]))
    return { encoding: "utf-16be", length: 2 };
  return null;
}

export function decodeTextBytes(
  bytes: Uint8Array,
  source: TextEncoding,
): {
  text: string;
  encoding: Exclude<TextEncoding, "auto">;
  replacements: number;
  bom: boolean;
} {
  if (source !== "auto") {
    const bom = detectBom(bytes);
    const body =
      bom && bom.encoding === source ? bytes.subarray(bom.length) : bytes;
    return finishDecode(body, source, Boolean(bom));
  }

  const bom = detectBom(bytes);
  if (bom) {
    const encoding = bom.encoding;
    return finishDecode(bytes.subarray(bom.length), encoding, true);
  }

  const utf16 = guessUtf16(bytes);
  if (utf16) return finishDecode(bytes, utf16, false);

  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return {
      text,
      encoding: "utf-8",
      replacements: 0,
      bom: false,
    };
  } catch {
    return finishDecode(bytes, "windows-1252", false);
  }
}

function guessUtf16(bytes: Uint8Array): "utf-16le" | "utf-16be" | null {
  if (bytes.length < 4) return null;
  const sample = bytes.subarray(0, Math.min(bytes.length, 4096));
  let evenZeros = 0;
  let oddZeros = 0;
  let pairs = 0;
  for (let index = 0; index + 1 < sample.length; index += 2) {
    pairs++;
    if (sample[index] === 0) evenZeros++;
    if (sample[index + 1] === 0) oddZeros++;
  }
  if (pairs < 4) return null;
  if (oddZeros / pairs > 0.4 && evenZeros / pairs < 0.1) return "utf-16le";
  if (evenZeros / pairs > 0.4 && oddZeros / pairs < 0.1) return "utf-16be";
  return null;
}

function finishDecode(
  bytes: Uint8Array,
  encoding: Exclude<TextEncoding, "auto">,
  bom: boolean,
) {
  const text = new TextDecoder(decoderLabels[encoding]).decode(bytes);
  let replacements = 0;
  for (const character of text) if (character === "\uFFFD") replacements++;
  return { text, encoding, replacements, bom };
}

export function encodeTextBytes(
  text: string,
  target: TargetEncoding,
): Uint8Array {
  if (target === "utf-8") return new TextEncoder().encode(text);
  if (target === "utf-8-bom") {
    const body = new TextEncoder().encode(text);
    const bytes = new Uint8Array(body.length + 3);
    bytes.set([0xef, 0xbb, 0xbf]);
    bytes.set(body, 3);
    return bytes;
  }
  const littleEndian = target === "utf-16le";
  const bytes = new Uint8Array(2 + text.length * 2);
  bytes[0] = littleEndian ? 0xff : 0xfe;
  bytes[1] = littleEndian ? 0xfe : 0xff;
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index);
    const offset = 2 + index * 2;
    if (littleEndian) {
      bytes[offset] = code & 0xff;
      bytes[offset + 1] = code >> 8;
    } else {
      bytes[offset] = code >> 8;
      bytes[offset + 1] = code & 0xff;
    }
  }
  return bytes;
}

export function countLineEndings(text: string): {
  crlf: number;
  lf: number;
  cr: number;
  total: number;
} {
  const crlf = (text.match(/\r\n/g) ?? []).length;
  const withoutCrlf = text.replace(/\r\n/g, "");
  const cr = (withoutCrlf.match(/\r/g) ?? []).length;
  const lf = (withoutCrlf.match(/\n/g) ?? []).length;
  return { crlf, lf, cr, total: crlf + lf + cr };
}

export function convertLineEndings(
  text: string,
  ending: LineEnding,
  ensureFinalNewline: boolean,
): string {
  if (!text) return "";
  const newline = ending === "crlf" ? "\r\n" : ending === "cr" ? "\r" : "\n";
  let normalized = text.replace(/\r\n|\r|\n/g, newline);
  if (ensureFinalNewline && !normalized.endsWith(newline))
    normalized += newline;
  return normalized;
}

export function lineEndingLabel(ending: LineEnding): string {
  if (ending === "crlf") return "Windows (CRLF)";
  if (ending === "cr") return "Classic Mac (CR)";
  return "Unix (LF)";
}

export function sniffDelimiter(text: string): string {
  const lines = text.split(/\r?\n/).slice(0, 12).filter(Boolean);
  const candidates = [",", "\t", ";", "|"];
  let best = ",";
  let bestScore = -1;
  for (const candidate of candidates) {
    const counts = lines.map((line) => line.split(candidate).length - 1);
    const score = counts.reduce((sum, count) => sum + count, 0);
    const consistent = counts.every((count) => count === counts[0]);
    const weighted = score + (consistent ? score * 0.5 : 0);
    if (weighted > bestScore) {
      best = candidate;
      bestScore = weighted;
    }
  }
  return best;
}

export function parseDelimited(text: string, delimiter?: string): string[][] {
  const separator = delimiter || sniffDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const source = text.replace(/^\uFEFF/, "");

  for (let index = 0; index < source.length; index++) {
    const character = source[index];
    if (quoted) {
      if (character === '"') {
        if (source[index + 1] === '"') {
          cell += '"';
          index++;
        } else quoted = false;
      } else cell += character;
      continue;
    }
    if (character === '"' && cell === "") {
      quoted = true;
    } else if (character === separator) {
      row.push(cell);
      cell = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && source[index + 1] === "\n") index++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += character;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

export type XlsxSheet = {
  name: string;
  rows: string[][];
};

export async function parseXlsx(
  buffer: ArrayBuffer,
  limits: { rows?: number; columns?: number } = {},
): Promise<{ sheets: XlsxSheet[]; truncated: boolean }> {
  const JSZip = (await import("jszip")).default;
  const zip = await JSZip.loadAsync(buffer);
  const workbookFile = zip.file("xl/workbook.xml");
  if (!workbookFile)
    throw new Error(
      "This does not look like an XLSX workbook. Older .xls files are not supported.",
    );
  const workbookXml = await workbookFile.async("text");
  const relsFile = zip.file("xl/_rels/workbook.xml.rels");
  const relsXml = relsFile ? await relsFile.async("text") : "";

  const parser = new DOMParser();
  const workbook = parser.parseFromString(workbookXml, "application/xml");
  if (workbook.querySelector("parsererror"))
    throw new Error("The workbook metadata is damaged or unsupported.");

  const relTargets = new Map<string, string>();
  if (relsXml) {
    const rels = parser.parseFromString(relsXml, "application/xml");
    for (const relation of Array.from(
      rels.getElementsByTagName("Relationship"),
    )) {
      const id = relation.getAttribute("Id");
      const target = relation.getAttribute("Target");
      if (id && target) relTargets.set(id, target);
    }
  }

  const sharedFile = zip.file("xl/sharedStrings.xml");
  const shared: string[] = [];
  if (sharedFile) {
    const sharedXml = await sharedFile.async("text");
    const strings = parser.parseFromString(sharedXml, "application/xml");
    for (const item of Array.from(strings.getElementsByTagName("si"))) {
      shared.push(
        Array.from(item.getElementsByTagName("t"))
          .map((node) => node.textContent ?? "")
          .join(""),
      );
    }
  }

  const rowLimit = Math.max(1, limits.rows ?? 2000);
  const columnLimit = Math.max(1, limits.columns ?? 120);
  let truncated = false;
  const sheets: XlsxSheet[] = [];

  for (const sheetNode of Array.from(workbook.getElementsByTagName("sheet"))) {
    const name = sheetNode.getAttribute("name") ?? `Sheet ${sheets.length + 1}`;
    const relationshipId =
      sheetNode.getAttribute("r:id") ??
      sheetNode.getAttributeNS(
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
        "id",
      );
    const target = relationshipId ? relTargets.get(relationshipId) : undefined;
    if (!target) continue;
    const path = normalizeZipPath(target);
    const sheetFile = zip.file(path);
    if (!sheetFile) continue;
    const sheetXml = await sheetFile.async("text");
    const document = parser.parseFromString(sheetXml, "application/xml");
    const rows: string[][] = [];

    for (const rowNode of Array.from(document.getElementsByTagName("row"))) {
      if (rows.length >= rowLimit) {
        truncated = true;
        break;
      }
      const cells: string[] = [];
      for (const cellNode of Array.from(rowNode.getElementsByTagName("c"))) {
        const reference = cellNode.getAttribute("r") ?? "";
        const column = columnIndex(reference);
        if (column >= columnLimit) {
          truncated = true;
          continue;
        }
        while (cells.length < column) cells.push("");
        cells.push(cellValue(cellNode, shared));
      }
      while (cells.length && cells[cells.length - 1] === "") cells.pop();
      rows.push(cells);
    }
    while (rows.length && rows[rows.length - 1].every((cell) => !cell))
      rows.pop();
    sheets.push({ name, rows });
  }

  if (!sheets.length)
    throw new Error("No readable worksheets were found in this workbook.");
  return { sheets, truncated };
}

function normalizeZipPath(target: string): string {
  if (target.startsWith("/")) return target.slice(1);
  if (target.startsWith("xl/")) return target;
  const parts = `xl/${target}`.split("/");
  const stack: string[] = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") stack.pop();
    else stack.push(part);
  }
  return stack.join("/");
}

function columnIndex(reference: string): number {
  const letters = /^[A-Z]+/i.exec(reference)?.[0]?.toUpperCase() ?? "";
  let value = 0;
  for (const letter of letters) value = value * 26 + letter.charCodeAt(0) - 64;
  return Math.max(0, value - 1);
}

function cellValue(cell: Element, shared: string[]): string {
  const type = cell.getAttribute("t") ?? "";
  if (type === "inlineStr") {
    const inline = cell.getElementsByTagName("is")[0];
    return inline ? textOfAll(inline) : "";
  }
  const value = cell.getElementsByTagName("v")[0]?.textContent ?? "";
  if (type === "s") {
    const index = Number(value);
    return Number.isFinite(index) ? (shared[index] ?? "") : "";
  }
  if (type === "b") return value === "1" ? "TRUE" : "FALSE";
  return value;
}

function textOfAll(node: Element): string {
  return Array.from(node.getElementsByTagName("t"))
    .map((item) => item.textContent ?? "")
    .join("");
}

export type RenamePlan = {
  original: string;
  renamed: string;
  extension: string;
};

/**
 * Expand a rename pattern. Supported tokens: {name}, {ext}, {n}, {date}.
 */
export function buildRenamePlan(
  names: string[],
  pattern: string,
  start = 1,
  digits = 2,
): RenamePlan[] {
  const date = new Date().toISOString().slice(0, 10);
  const used = new Set<string>();
  const hasExtensionToken = pattern.includes("{ext}");

  return names.map((original, index) => {
    const extension = extensionOf(original);
    const stem = extension
      ? original.slice(0, -(extension.length + 1))
      : original;
    const number = String(start + index).padStart(Math.max(1, digits), "0");
    let next = (pattern || "{name}")
      .replaceAll("{name}", stem)
      .replaceAll("{ext}", extension)
      .replaceAll("{n}", number)
      .replaceAll("{date}", date);
    next = sanitizeName(next);
    if (!hasExtensionToken && extension) next = `${next}.${extension}`;
    const dot = next.lastIndexOf(".");
    const base = dot > 0 ? next.slice(0, dot) : next;
    const suffix = dot > 0 ? next.slice(dot) : "";
    let candidate = next || `file-${number}${suffix}`;
    let counter = 2;
    while (used.has(candidate.toLowerCase())) {
      candidate = `${base || `file-${number}`}-${counter}${suffix}`;
      counter++;
    }
    used.add(candidate.toLowerCase());
    return { original, renamed: candidate, extension };
  });
}

function sanitizeName(value: string): string {
  return value
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+$/, "");
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeCsvCell(value: string, delimiter: string): string {
  if (
    value.includes(delimiter) ||
    value.includes('"') ||
    value.includes("\n") ||
    value.includes("\r")
  )
    return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function rowsToDelimited(rows: string[][], delimiter = ","): string {
  return rows
    .map((row) =>
      row.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter),
    )
    .join("\r\n");
}

export type SheetInput = {
  name: string;
  rows: string[][];
};

/** Write a small, dependency-light XLSX workbook using inline strings. */
export async function writeXlsx(sheets: SheetInput[]): Promise<Blob> {
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  const safeSheets = sheets.length
    ? sheets
    : [{ name: "Sheet1", rows: [[""]] }];

  const sheetNames = new Set<string>();
  const normalized = safeSheets.map((sheet, index) => {
    let name = (sheet.name || `Sheet${index + 1}`)
      .replace(/[\[\]:*?/\\]/g, "-")
      .slice(0, 31);
    if (!name) name = `Sheet${index + 1}`;
    let candidate = name;
    let suffix = 2;
    while (sheetNames.has(candidate.toLowerCase()))
      candidate = `${name.slice(0, 28)}-${suffix++}`;
    sheetNames.add(candidate.toLowerCase());
    return { name: candidate, rows: sheet.rows };
  });

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
${normalized
  .map(
    (_, index) =>
      `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
  )
  .join("\n")}
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets>
${normalized
  .map(
    (sheet, index) =>
      `<sheet name="${escapeXml(sheet.name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`,
  )
  .join("\n")}
</sheets>
</workbook>`;

  const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
${normalized
  .map(
    (_, index) =>
      `<Relationship Id="rId${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`,
  )
  .join("\n")}
<Relationship Id="rId${normalized.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>
</styleSheet>`;

  zip.file("[Content_Types].xml", contentTypes);
  zip.file("_rels/.rels", rootRels);
  zip.file("xl/workbook.xml", workbook);
  zip.file("xl/_rels/workbook.xml.rels", workbookRels);
  zip.file("xl/styles.xml", styles);

  normalized.forEach((sheet, sheetIndex) => {
    const rows = sheet.rows
      .map((row, rowIndex) => {
        const cells = row
          .map((cell, columnIndex) => {
            if (cell === "") return "";
            const reference = `${columnName(columnIndex)}${rowIndex + 1}`;
            return `<c r="${reference}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(cell)}</t></is></c>`;
          })
          .join("");
        return `<row r="${rowIndex + 1}">${cells}</row>`;
      })
      .join("");
    const worksheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetData>${rows}</sheetData>
</worksheet>`;
    zip.file(`xl/worksheets/sheet${sheetIndex + 1}.xml`, worksheet);
  });

  const bytes = await zip.generateAsync({
    type: "uint8array",
    compression: "DEFLATE",
  });
  return new Blob([bytes as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

export function columnName(index: number): string {
  let value = index + 1;
  let label = "";
  while (value > 0) {
    const remainder = (value - 1) % 26;
    label = String.fromCharCode(65 + remainder) + label;
    value = Math.floor((value - 1) / 26);
  }
  return label;
}

export function rowsFromJson(value: unknown): string[][] {
  if (Array.isArray(value)) {
    if (!value.length) return [[""]];
    if (value.every((item) => Array.isArray(item)))
      return value.map((item) => (item as unknown[]).map(String));
    if (value.every((item) => item && typeof item === "object")) {
      const keys: string[] = [];
      for (const item of value)
        for (const key of Object.keys(item as Record<string, unknown>))
          if (!keys.includes(key)) keys.push(key);
      return [
        keys,
        ...value.map((item) =>
          keys.map((key) => {
            const cell = (item as Record<string, unknown>)[key];
            if (cell === null || cell === undefined) return "";
            if (typeof cell === "object") return JSON.stringify(cell);
            return String(cell);
          }),
        ),
      ];
    }
    return [["Value"], ...value.map((item) => [String(item)])];
  }
  if (value && typeof value === "object")
    return [
      ["Key", "Value"],
      ...Object.entries(value as Record<string, unknown>).map(([key, cell]) => [
        key,
        cell && typeof cell === "object" ? JSON.stringify(cell) : String(cell),
      ]),
    ];
  return [["Value"], [String(value)]];
}

export function guessMimeFromName(name: string): string {
  const extension = extensionOf(name);
  const map: Record<string, string> = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    svg: "image/svg+xml",
    pdf: "application/pdf",
    zip: "application/zip",
    gz: "application/gzip",
    tar: "application/x-tar",
    txt: "text/plain",
    csv: "text/csv",
    tsv: "text/tab-separated-values",
    json: "application/json",
    xml: "application/xml",
    html: "text/html",
    md: "text/markdown",
    mp3: "audio/mpeg",
    wav: "audio/wav",
    mp4: "video/mp4",
    webm: "video/webm",
    mov: "video/quicktime",
    ttf: "font/ttf",
    otf: "font/otf",
    woff: "font/woff",
    woff2: "font/woff2",
  };
  return map[extension] ?? "application/octet-stream";
}

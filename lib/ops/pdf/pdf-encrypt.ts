import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFString,
} from "pdf-lib";

// ISO 32000-1 Section 7.6.3.3 standard 32-byte password padding string
const PADDING = new Uint8Array([
  0x28, 0xbf, 0x4e, 0x5e, 0x4e, 0x75, 0x8a, 0x41, 0x64, 0x00, 0x4e, 0x56, 0xff,
  0xfa, 0x01, 0x08, 0x2e, 0x2e, 0x00, 0xb6, 0xd0, 0x68, 0x3e, 0x80, 0x2f, 0x0c,
  0xa9, 0xfe, 0x64, 0x53, 0x69, 0x7a,
]);

// Standard MD5 (RFC 1321) — pure JS, browser-native, zero dependencies
const MD5_S = [
  7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5,
  9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11,
  16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10,
  15, 21,
];

const MD5_K = Array.from({ length: 64 }, (_, i) =>
  Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0,
);

function md5(input: Uint8Array): Uint8Array {
  const bitLen = input.length * 8;
  const paddedLen = ((input.length + 8) >> 6) * 64 + 64;
  const msg = new Uint8Array(paddedLen);
  msg.set(input);
  msg[input.length] = 0x80;
  const view = new DataView(msg.buffer);
  view.setUint32(paddedLen - 8, bitLen >>> 0, true);
  view.setUint32(paddedLen - 4, Math.floor(bitLen / 0x100000000) >>> 0, true);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  for (let offset = 0; offset < paddedLen; offset += 64) {
    const M = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      M[i] = view.getUint32(offset + i * 4, true);
    }

    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;

    for (let i = 0; i < 64; i++) {
      let F: number;
      let g: number;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }
      const sum = (F + A + MD5_K[i] + M[g]) >>> 0;
      A = D;
      D = C;
      C = B;
      const rot = MD5_S[i];
      B = (B + ((sum << rot) | (sum >>> (32 - rot)))) >>> 0;
    }

    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const out = new Uint8Array(16);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, a0, true);
  outView.setUint32(4, b0, true);
  outView.setUint32(8, c0, true);
  outView.setUint32(12, d0, true);
  return out;
}

function rc4(key: Uint8Array, data: Uint8Array): Uint8Array {
  const S = new Uint8Array(256);
  for (let i = 0; i < 256; i++) S[i] = i;
  let j = 0;
  for (let i = 0; i < 256; i++) {
    j = (j + S[i] + key[i % key.length]) & 0xff;
    const tmp = S[i];
    S[i] = S[j];
    S[j] = tmp;
  }
  const out = new Uint8Array(data.length);
  let i = 0;
  j = 0;
  for (let k = 0; k < data.length; k++) {
    i = (i + 1) & 0xff;
    j = (j + S[i]) & 0xff;
    const tmp = S[i];
    S[i] = S[j];
    S[j] = tmp;
    out[k] = data[k] ^ S[(S[i] + S[j]) & 0xff];
  }
  return out;
}

function padPassword(password: string): Uint8Array {
  const encoded = new TextEncoder().encode(password);
  const out = new Uint8Array(32);
  const len = Math.min(32, encoded.length);
  out.set(encoded.subarray(0, len), 0);
  if (len < 32) {
    out.set(PADDING.subarray(0, 32 - len), len);
  }
  return out;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

function concatBytes(...chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

function randomBytes16(): Uint8Array {
  const out = new Uint8Array(16);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(out);
  } else {
    for (let i = 0; i < 16; i++) out[i] = Math.floor(Math.random() * 256);
  }
  return out;
}

function encryptObjectValue(
  obj: unknown,
  objKey: Uint8Array,
): unknown {
  if (obj instanceof PDFRawStream) {
    const encrypted = rc4(objKey, obj.contents);
    encryptObjectValue(obj.dict, objKey);
    return PDFRawStream.of(obj.dict, encrypted);
  }
  if (obj instanceof PDFString) {
    return PDFHexString.of(bytesToHex(rc4(objKey, obj.asBytes())));
  }
  if (obj instanceof PDFHexString) {
    return PDFHexString.of(bytesToHex(rc4(objKey, obj.asBytes())));
  }
  if (obj instanceof PDFDict) {
    for (const [key, value] of obj.entries()) {
      const next = encryptObjectValue(value, objKey);
      if (next !== value) {
        obj.set(key, next as typeof value);
      }
    }
    return obj;
  }
  if (obj instanceof PDFArray) {
    for (let i = 0; i < obj.size(); i++) {
      const value = obj.get(i);
      const next = encryptObjectValue(value, objKey);
      if (next !== value) {
        obj.set(i, next as typeof value);
      }
    }
    return obj;
  }
  return obj;
}

export type PdfEncryptionOptions = {
  userPassword: string;
  ownerPassword?: string;
  allowPrinting?: boolean;
  allowCopying?: boolean;
};

/**
 * Applies standard ISO 32000-1 RC4-128 (V=2, R=3) password encryption to a
 * serialized PDF and returns the encrypted PDF bytes.
 */
export async function encryptPdfBytes(
  pdfBytes: Uint8Array,
  options: PdfEncryptionOptions,
): Promise<Uint8Array> {
  const userPassword = options.userPassword;
  const ownerPassword = options.ownerPassword?.trim() || userPassword;
  if (!userPassword) {
    throw new Error("Enter a password to protect the PDF.");
  }

  const pdf = await PDFDocument.load(pdfBytes);

  // Permissions bitmask (ISO 32000-1 Table 22): bits 1-2 = 0, bits 7-8 = 1, bits 13-32 = 1
  // Base -3904 = 0xFFFFF0C0 (all restricted); enable printing (bits 3 & 12) and copying (bits 5 & 10)
  let permissions = -3904;
  if (options.allowPrinting !== false) {
    permissions |= (1 << 2) | (1 << 11);
  }
  if (options.allowCopying !== false) {
    permissions |= (1 << 4) | (1 << 9);
  }

  const fileId = randomBytes16();
  const paddedUser = padPassword(userPassword);
  const paddedOwner = padPassword(ownerPassword);

  // Algorithm 3: Owner password hash O (32 bytes)
  let ownerHash = md5(paddedOwner);
  for (let i = 0; i < 50; i++) {
    ownerHash = md5(ownerHash);
  }
  let O = rc4(ownerHash, paddedUser);
  for (let i = 1; i <= 19; i++) {
    const iterKey = ownerHash.map((b) => b ^ i);
    O = rc4(iterKey, O);
  }

  // Algorithm 2: File encryption key (16 bytes)
  const pBytes = new Uint8Array(4);
  new DataView(pBytes.buffer).setInt32(0, permissions, true);
  let fileKey = md5(concatBytes(paddedUser, O, pBytes, fileId));
  for (let i = 0; i < 50; i++) {
    fileKey = md5(fileKey);
  }

  // Algorithm 5: User password hash U (32 bytes)
  const uHash = md5(concatBytes(PADDING, fileId));
  let U16 = rc4(fileKey, uHash);
  for (let i = 1; i <= 19; i++) {
    const iterKey = fileKey.map((b) => b ^ i);
    U16 = rc4(iterKey, U16);
  }
  const U = concatBytes(U16, new Uint8Array(16));

  // Encrypt every indirect object in the document
  const entries = pdf.context.enumerateIndirectObjects();
  for (const [ref, obj] of entries) {
    const objNum = ref.objectNumber;
    const genNum = ref.generationNumber;
    const suffix = new Uint8Array([
      objNum & 0xff,
      (objNum >> 8) & 0xff,
      (objNum >> 16) & 0xff,
      genNum & 0xff,
      (genNum >> 8) & 0xff,
    ]);
    const objKey = md5(concatBytes(fileKey, suffix));
    const encrypted = encryptObjectValue(obj, objKey);
    if (encrypted !== obj) {
      pdf.context.assign(ref, encrypted as typeof obj);
    }
  }

  // Register /Encrypt dictionary and trailer ID
  const encryptDict = pdf.context.obj({
    Filter: PDFName.of("Standard"),
    V: PDFNumber.of(2),
    R: PDFNumber.of(3),
    Length: PDFNumber.of(128),
    P: PDFNumber.of(permissions),
    O: PDFHexString.of(bytesToHex(O)),
    U: PDFHexString.of(bytesToHex(U)),
  });
  const encryptRef = pdf.context.register(encryptDict);
  const idHex = PDFHexString.of(bytesToHex(fileId));
  pdf.context.trailerInfo.ID = pdf.context.obj([idHex, idHex]);
  pdf.context.trailerInfo.Encrypt = encryptRef;

  // Must save without object streams so encrypted indirect objects stay standard
  return pdf.save({ useObjectStreams: false });
}

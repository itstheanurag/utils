export type TarEntry = {
  name: string;
  data: Uint8Array;
};

const BLOCK = 512;

function encode(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

function writeAscii(
  target: Uint8Array,
  offset: number,
  length: number,
  value: string,
) {
  const bytes = encode(value).subarray(0, length);
  target.set(bytes, offset);
}

function writeOctal(
  target: Uint8Array,
  offset: number,
  length: number,
  value: number,
) {
  const octal = Math.max(0, Math.floor(value)).toString(8);
  const text = octal.padStart(length - 1, "0").slice(-(length - 1));
  writeAscii(target, offset, length, `${text}\0`);
}

function readString(bytes: Uint8Array, offset: number, length: number): string {
  const slice = bytes.subarray(offset, offset + length);
  const end = slice.indexOf(0);
  const body = end >= 0 ? slice.subarray(0, end) : slice;
  return new TextDecoder().decode(body);
}

function readOctal(bytes: Uint8Array, offset: number, length: number): number {
  const text = readString(bytes, offset, length).trim();
  if (!text) return 0;
  const value = Number.parseInt(text, 8);
  return Number.isFinite(value) ? value : 0;
}

function pad(length: number): number {
  return Math.ceil(length / BLOCK) * BLOCK;
}

function splitName(name: string): { name: string; prefix: string } {
  const clean = name.replace(/^\/+/, "").replace(/\\/g, "/");
  const bytes = encode(clean);
  if (bytes.length <= 100) return { name: clean, prefix: "" };
  const slash = clean.lastIndexOf("/");
  if (slash > 0) {
    const prefix = clean.slice(0, slash);
    const suffix = clean.slice(slash + 1);
    if (encode(prefix).length <= 155 && encode(suffix).length <= 100)
      return { name: suffix, prefix };
  }
  return { name: clean.split("/").pop()?.slice(0, 100) || "file", prefix: "" };
}

/** Build an uncompressed ustar archive from flat file entries. */
export function createTar(entries: TarEntry[]): Uint8Array {
  const chunks: Uint8Array[] = [];
  for (const entry of entries) {
    if (!entry.data.length && !entry.name) continue;
    const { name, prefix } = splitName(entry.name);
    const header = new Uint8Array(BLOCK);
    writeAscii(header, 0, 100, name);
    writeOctal(header, 100, 8, 0o644);
    writeOctal(header, 108, 8, 0);
    writeOctal(header, 116, 8, 0);
    writeOctal(header, 124, 12, entry.data.length);
    writeOctal(header, 136, 12, Math.floor(Date.now() / 1000));
    header.fill(0x20, 148, 156);
    header[156] = 0x30;
    writeAscii(header, 257, 6, "ustar");
    header[262] = 0;
    writeAscii(header, 263, 2, "00");
    writeAscii(header, 345, 155, prefix);

    let checksum = 0;
    for (const byte of header) checksum += byte;
    const checksumText = checksum.toString(8).padStart(6, "0").slice(-6);
    writeAscii(header, 148, 8, `${checksumText}\0 `);

    chunks.push(header);
    chunks.push(entry.data);
    const remainder = entry.data.length % BLOCK;
    if (remainder) chunks.push(new Uint8Array(BLOCK - remainder));
  }
  chunks.push(new Uint8Array(BLOCK * 2));

  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const output = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.length;
  }
  return output;
}

/** Parse a basic ustar archive. Directories and unsupported entries are skipped. */
export function parseTar(bytes: Uint8Array): TarEntry[] {
  const entries: TarEntry[] = [];
  let offset = 0;
  let pendingName = "";
  while (offset + BLOCK <= bytes.length) {
    const header = bytes.subarray(offset, offset + BLOCK);
    if (header.every((byte) => byte === 0)) break;
    const name = readString(header, 0, 100);
    const prefix = readString(header, 345, 155);
    const size = readOctal(header, 124, 12);
    const type = String.fromCharCode(header[156] || 0x30);
    const dataStart = offset + BLOCK;
    const data = bytes.subarray(dataStart, dataStart + size);
    if (type === "L") {
      pendingName = new TextDecoder().decode(data).replace(/\0+$/, "");
    } else if (type === "x" || type === "g") {
      // PAX metadata is ignored; the following entry still has a usable name.
    } else if (type === "5") {
      // Directory entry.
    } else if (type === "0" || type === "\0") {
      const full = prefix ? `${prefix}/${name}` : name;
      entries.push({
        name: pendingName || full,
        data: data.slice(),
      });
      pendingName = "";
    }
    offset = dataStart + pad(size);
  }
  return entries;
}

export async function gzipBytes(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof CompressionStream === "undefined")
    throw new Error("GZIP compression is not supported by this browser.");
  const stream = new Blob([bytes as BlobPart])
    .stream()
    .pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export async function gunzipBytes(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined")
    throw new Error("GZIP decompression is not supported by this browser.");
  const stream = new Blob([bytes as BlobPart])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export function isGzip(bytes: Uint8Array): boolean {
  return bytes.length > 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
}

export async function readTarBytes(bytes: Uint8Array): Promise<TarEntry[]> {
  return parseTar(isGzip(bytes) ? await gunzipBytes(bytes) : bytes);
}

import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import {
  buildRenamePlan,
  convertLineEndings,
  countLineEndings,
  decodeTextBytes,
  detectFileType,
  encodeTextBytes,
  hexDump,
  parseDelimited,
  rowsFromJson,
  rowsToDelimited,
  sniffDelimiter,
  wrapBase64,
  writeXlsx,
} from "./file-ops";
import JSZip from "jszip";

const bytes = (...values: number[]) => new Uint8Array(values);

describe("detectFileType", () => {
  test("detects common magic bytes", () => {
    assert.equal(
      detectFileType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))
        ?.label,
      "PNG image",
    );
    assert.equal(
      detectFileType(new TextEncoder().encode("%PDF-1.7"))?.mime,
      "application/pdf",
    );
    assert.equal(
      detectFileType(bytes(0x50, 0x4b, 0x03, 0x04))?.label,
      "ZIP archive",
    );
    assert.equal(
      detectFileType(bytes(0x1f, 0x8b, 0x08, 0x00))?.label,
      "GZIP archive",
    );
  });

  test("uses the extension for ZIP-based office files", () => {
    assert.equal(
      detectFileType(bytes(0x50, 0x4b, 0x03, 0x04), "report.xlsx")?.label,
      "Excel workbook (XLSX)",
    );
  });

  test("recognises text-like files", () => {
    const text = detectFileType(
      new TextEncoder().encode('{"hello":"world"}'),
      "data.json",
    );
    assert.equal(text?.label, "JSON text");
    assert.equal(
      detectFileType(new TextEncoder().encode("<svg></svg>"), "icon.svg")
        ?.label,
      "SVG image",
    );
  });
});

describe("hexDump", () => {
  test("formats offsets, hex and ASCII", () => {
    const dump = hexDump(new Uint8Array([0x48, 0x69, 0x00, 0xff]), 0x10, 8);
    assert.ok(dump.includes("00000010"));
    assert.ok(dump.includes("48 69 00 ff"));
    assert.ok(dump.includes("|Hi..    |"));
  });
});

describe("delimited text", () => {
  test("handles quoted commas and escaped quotes", () => {
    const rows = parseDelimited(
      'name,note\nAlice,"hello, world"\nBob,"a ""quote"""',
    );
    assert.deepEqual(rows, [
      ["name", "note"],
      ["Alice", "hello, world"],
      ["Bob", 'a "quote"'],
    ]);
  });

  test("sniffs the likely delimiter", () => {
    assert.equal(sniffDelimiter("a;b;c\n1;2;3"), ";");
    assert.equal(sniffDelimiter("a\tb\n1\t2"), "\t");
  });
});

describe("line endings", () => {
  test("counts mixed endings", () => {
    assert.deepEqual(countLineEndings("a\r\nb\nc\rd"), {
      crlf: 1,
      lf: 1,
      cr: 1,
      total: 3,
    });
  });

  test("converts and optionally adds a final newline", () => {
    assert.equal(convertLineEndings("a\nb", "crlf", false), "a\r\nb");
    assert.equal(convertLineEndings("a\rb", "lf", true), "a\nb\n");
    assert.equal(convertLineEndings("", "crlf", true), "");
  });
});

describe("encoding", () => {
  test("round-trips UTF-16 LE and BE", () => {
    const source = "Hello, 世界";
    const le = encodeTextBytes(source, "utf-16le");
    const be = encodeTextBytes(source, "utf-16be");
    assert.equal(decodeTextBytes(le, "auto").text, source);
    assert.equal(decodeTextBytes(be, "auto").text, source);
    assert.equal(le[0], 0xff);
    assert.equal(be[0], 0xfe);
  });

  test("adds a UTF-8 BOM", () => {
    const encoded = encodeTextBytes("hi", "utf-8-bom");
    assert.deepEqual(Array.from(encoded.subarray(0, 3)), [0xef, 0xbb, 0xbf]);
    const decoded = decodeTextBytes(encoded, "auto");
    assert.equal(decoded.text, "hi");
    assert.equal(decoded.encoding, "utf-8");
    assert.equal(decoded.bom, true);
  });
});

describe("bulk rename", () => {
  test("expands tokens and preserves extensions", () => {
    const plan = buildRenamePlan(
      ["photo.jpg", "notes.txt"],
      "{name}-{n}",
      1,
      3,
    );
    assert.deepEqual(
      plan.map((item) => item.renamed),
      ["photo-001.jpg", "notes-002.txt"],
    );
  });

  test("respects an explicit extension token and avoids collisions", () => {
    const plan = buildRenamePlan(["a.png", "b.png"], "same-{n}.{ext}", 1, 1);
    assert.equal(plan[0].renamed, "same-1.png");
    assert.equal(plan[1].renamed, "same-2.png");
    const collision = buildRenamePlan(["a.png", "b.png"], "same.{ext}");
    assert.equal(new Set(collision.map((item) => item.renamed)).size, 2);
  });
});

test("wraps Base64 at a fixed width", () => {
  assert.equal(wrapBase64("abcdefgh", 4), "abcd\nefgh");
  assert.equal(wrapBase64("abcdefgh", 0), "abcdefgh");
});

test("serialises CSV with quoting", () => {
  assert.equal(
    rowsToDelimited([
      ["a", "b"],
      ["1,2", 'say "hi"'],
    ]),
    'a,b\r\n"1,2","say ""hi"""',
  );
});

test("turns JSON records into rows", () => {
  assert.deepEqual(
    rowsFromJson([
      { a: 1, b: true },
      { a: 2, b: false },
    ]),
    [
      ["a", "b"],
      ["1", "true"],
      ["2", "false"],
    ],
  );
});

test("writes a small XLSX package", async () => {
  const blob = await writeXlsx([
    {
      name: "Report",
      rows: [
        ["Name", "Score"],
        ["A & B", "10"],
      ],
    },
  ]);
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  assert.ok(zip.file("[Content_Types].xml"));
  assert.ok(zip.file("xl/workbook.xml"));
  const sheet = await zip.file("xl/worksheets/sheet1.xml")?.async("text");
  assert.ok(sheet);
  assert.ok(sheet!.includes("A &amp; B"));
  assert.ok(sheet!.includes('t="inlineStr"'));
});

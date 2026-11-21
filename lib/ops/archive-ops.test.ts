import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import {
  createTar,
  gunzipBytes,
  gzipBytes,
  isGzip,
  parseTar,
  readTarBytes,
} from "./archive-ops";

const encoder = new TextEncoder();

describe("tar", () => {
  test("round-trips file names and bytes", () => {
    const entries = [
      { name: "hello.txt", data: encoder.encode("hello world") },
      { name: "nested/data.bin", data: new Uint8Array([0, 1, 2, 255]) },
    ];
    const archive = createTar(entries);
    assert.equal(archive.length % 512, 0);
    const parsed = parseTar(archive);
    assert.equal(parsed.length, 2);
    assert.equal(parsed[0].name, "hello.txt");
    assert.equal(new TextDecoder().decode(parsed[0].data), "hello world");
    assert.deepEqual(Array.from(parsed[1].data), [0, 1, 2, 255]);
  });

  test("handles a long path with the ustar prefix", () => {
    const name = `${"a".repeat(80)}/${"b".repeat(60)}/file.txt`;
    const parsed = parseTar(createTar([{ name, data: encoder.encode("x") }]));
    assert.equal(parsed[0].name, name);
  });
});

describe("gzip", () => {
  test("round-trips bytes", async () => {
    const source = encoder.encode("compress me ".repeat(200));
    const compressed = await gzipBytes(source);
    assert.equal(isGzip(compressed), true);
    const restored = await gunzipBytes(compressed);
    assert.deepEqual(Array.from(restored), Array.from(source));
  });

  test("reads a gzipped tar", async () => {
    const source = createTar([
      { name: "inside.txt", data: encoder.encode("inside") },
    ]);
    const gz = await gzipBytes(source);
    const parsed = await readTarBytes(gz);
    assert.equal(parsed[0].name, "inside.txt");
  });
});

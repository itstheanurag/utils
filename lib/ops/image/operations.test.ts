import { test } from "node:test";
import { strict as assert } from "node:assert";
import { processImage } from "../image-ops";

const pixel =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==";

test("Base64 decoding does not require an uploaded file or canvas", async () => {
  for (const input of [pixel, `data:image/png;base64,${pixel}`]) {
    const result = await processImage("from-base64", [], {}, input);
    try {
      assert.equal(result.filename, "decoded-image.png");
      assert.ok(result.blob);
      assert.deepEqual(
        Buffer.from(await result.blob.arrayBuffer()),
        Buffer.from(pixel, "base64"),
      );
      assert.match(result.previewUrl ?? "", /^blob:/);
    } finally {
      if (result.previewUrl) URL.revokeObjectURL(result.previewUrl);
    }
  }
});

test("Base64 input may come from options and reports missing content", async () => {
  const result = await processImage("from-base64", [], { base64: pixel });
  try {
    assert.deepEqual(
      Buffer.from(await result.blob!.arrayBuffer()),
      Buffer.from(pixel, "base64"),
    );
  } finally {
    if (result.previewUrl) URL.revokeObjectURL(result.previewUrl);
  }
  await assert.rejects(processImage("from-base64", []), /Paste a Base64 image/);
});

test("file-based operations report missing sources before browser processing", async () => {
  for (const op of [
    "crop",
    "resize",
    "polaroid",
    "filter",
    "remove-bg",
    "to-pdf",
  ]) {
    await assert.rejects(processImage(op, []), /Choose an image first/);
  }
});

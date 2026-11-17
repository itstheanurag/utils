import { test } from "node:test";
import { strict as assert } from "node:assert";
import { compositionSize, cropRect, DEFAULT_COMPOSITION } from "./composition";

test("canvas presets preserve orientation and use even encoder dimensions", () => {
  assert.deepEqual(compositionSize(1920, 1080, "9:16"), [1080, 1920]);
  assert.deepEqual(compositionSize(1280, 720, "1:1"), [1280, 1280]);
  const [w, h] = compositionSize(2555, 1339, "original");
  assert.equal(w % 2, 0);
  assert.equal(h % 2, 0);
  assert.ok(w <= 1920);
});
test("crop cannot extend past source bounds", () => {
  assert.deepEqual(
    cropRect(1000, 500, {
      ...DEFAULT_COMPOSITION,
      cropX: 90,
      cropY: 80,
      cropWidth: 60,
      cropHeight: 60,
    }),
    { x: 900, y: 400, width: 100, height: 100 },
  );
});

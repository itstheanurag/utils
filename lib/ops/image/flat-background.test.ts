import { test } from "node:test";
import { strict as assert } from "node:assert";
import { removeFlatBackground } from "./flat-background";

test("flat removal preserves enclosed white subject detail", () => {
  const data = new Uint8ClampedArray(7 * 7 * 4).fill(255);
  for (let y = 2; y <= 4; y++)
    for (let x = 2; x <= 4; x++) {
      if (x === 3 && y === 3) continue;
      data.set([20, 30, 50, 255], (y * 7 + x) * 4);
    }
  removeFlatBackground({ width: 7, height: 7, data }, 26, 12);
  assert.equal(data[3], 0);
  assert.equal(data[(3 * 7 + 3) * 4 + 3], 255);
  assert.equal(data[(2 * 7 + 2) * 4 + 3], 255);
});

test("existing transparency is never made opaque", () => {
  const data = new Uint8ClampedArray([
    255, 255, 255, 0, 255, 255, 255, 0, 255, 255, 255, 0, 255, 255, 255, 0,
  ]);
  removeFlatBackground({ width: 2, height: 2, data }, 26, 12);
  assert.deepEqual([data[3], data[7], data[11], data[15]], [0, 0, 0, 0]);
});

test("feathered edges keep partial alpha", () => {
  const data = new Uint8ClampedArray(3 * 3 * 4).fill(255);
  data.set([245, 245, 245, 128], 4);
  removeFlatBackground({ width: 3, height: 3, data }, 10, 20);
  assert.ok(data[7] > 0 && data[7] < 128);
});

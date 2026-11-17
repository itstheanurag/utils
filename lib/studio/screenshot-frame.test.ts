import { test } from "node:test";
import { strict as assert } from "node:assert";
import { fitScreenshotFrame } from "./screenshot-frame";
test("4K sources keep the same visible address text size as smaller screenshots", () => {
  const small = fitScreenshotFrame(1000, 600, 1000, 700, 1, 46);
  const large = fitScreenshotFrame(4000, 2400, 1000, 700, 1, 46);
  assert.deepEqual(large, small);
  assert.equal(large.barHeight, 46);
  assert.equal(large.chromeScale * 13, 13);
});
test("browser bar and image fit together, without height overflow", () => {
  const frame = fitScreenshotFrame(4096, 2160, 1200, 500, 1, 120);
  assert.ok(frame.height + frame.barHeight <= 500.000001);
  assert.ok(frame.width <= 1200);
  const exportFrame = fitScreenshotFrame(4096, 2160, 2400, 1000, 1, 120);
  assert.equal(exportFrame.chromeScale, frame.chromeScale * 2);
});

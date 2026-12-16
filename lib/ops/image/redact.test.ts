import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import {
  clamp01,
  computeEffectMetrics,
  hitTestRegion,
  isValidRegion,
  normaliseRect,
  type RedactionRegion,
} from "./redact";

describe("image redaction helpers", () => {
  test("clamp01 clamps values to [0, 1]", () => {
    assert.equal(clamp01(-0.5), 0);
    assert.equal(clamp01(0.42), 0.42);
    assert.equal(clamp01(1.8), 1);
  });

  test("normaliseRect handles reversed drag directions and clamps bounds", () => {
    const rect = normaliseRect({ x: 0.8, y: 0.9 }, { x: 0.2, y: 0.1 });
    assert.ok(Math.abs(rect.x - 0.2) < 1e-6);
    assert.ok(Math.abs(rect.y - 0.1) < 1e-6);
    assert.ok(Math.abs(rect.width - 0.6) < 1e-6);
    assert.ok(Math.abs(rect.height - 0.8) < 1e-6);

    const clamped = normaliseRect({ x: -0.2, y: 1.5 }, { x: 0.5, y: 0.5 });
    assert.equal(clamped.x, 0);
    assert.equal(clamped.y, 0.5);
    assert.equal(clamped.width, 0.5);
    assert.equal(clamped.height, 0.5);
  });

  test("isValidRegion filters out tiny accidental clicks", () => {
    const tiny: RedactionRegion = {
      id: "1",
      shape: "rect",
      style: "solid",
      color: "#000000",
      strength: 50,
      x: 0.1,
      y: 0.1,
      width: 0.001,
      height: 0.2,
    };
    assert.equal(isValidRegion(tiny), false);

    const valid: RedactionRegion = { ...tiny, width: 0.05 };
    assert.equal(isValidRegion(valid), true);
  });

  test("hitTestRegion detects points inside rect, ellipse, and brush", () => {
    const rect: RedactionRegion = {
      id: "r1",
      shape: "rect",
      style: "solid",
      color: "#000000",
      strength: 50,
      x: 0.2,
      y: 0.2,
      width: 0.2,
      height: 0.2,
    };
    assert.equal(hitTestRegion(rect, { x: 0.3, y: 0.3 }), true);
    assert.equal(hitTestRegion(rect, { x: 0.1, y: 0.3 }), false);

    const ellipse: RedactionRegion = {
      id: "e1",
      shape: "ellipse",
      style: "blur",
      color: "#000000",
      strength: 60,
      x: 0.2,
      y: 0.2,
      width: 0.4,
      height: 0.4,
    };
    assert.equal(hitTestRegion(ellipse, { x: 0.4, y: 0.4 }), true);
    assert.equal(hitTestRegion(ellipse, { x: 0.21, y: 0.21 }), false);

    const brush: RedactionRegion = {
      id: "b1",
      shape: "brush",
      style: "pixelate",
      color: "#000000",
      strength: 50,
      brushSize: 0.06,
      points: [{ x: 0.5, y: 0.5 }],
    };
    assert.equal(hitTestRegion(brush, { x: 0.51, y: 0.51 }), true);
    assert.equal(hitTestRegion(brush, { x: 0.8, y: 0.8 }), false);
  });

  test("computeEffectMetrics scales with canvas dimensions and strength", () => {
    const low = computeEffectMetrics(20, 1000, 800);
    const high = computeEffectMetrics(90, 1000, 800);
    const largeCanvas = computeEffectMetrics(50, 4000, 3000);
    const smallCanvas = computeEffectMetrics(50, 500, 400);

    assert.ok(high.blurPx > low.blurPx);
    assert.ok(high.blockSize > low.blockSize);
    assert.ok(largeCanvas.blurPx > smallCanvas.blurPx);
    assert.ok(largeCanvas.blockSize > smallCanvas.blockSize);
  });

  test("emoji regions validate and hit-test like box/ellipse regions", () => {
    const emojiRegion: RedactionRegion = {
      id: "em1",
      shape: "ellipse",
      style: "emoji",
      color: "#000000",
      strength: 50,
      emoji: "😎",
      x: 0.3,
      y: 0.3,
      width: 0.2,
      height: 0.2,
    };
    assert.equal(isValidRegion(emojiRegion), true);
    assert.equal(hitTestRegion(emojiRegion, { x: 0.4, y: 0.4 }), true);
    assert.equal(hitTestRegion(emojiRegion, { x: 0.1, y: 0.1 }), false);
  });
});

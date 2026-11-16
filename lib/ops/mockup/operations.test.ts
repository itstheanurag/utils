import { test } from "node:test";
import { strict as assert } from "node:assert";
import { renderMockup } from "../mockup-ops";
import { isDark, shade } from "./colors";
import { initials, truncateToWidth, wrap } from "./text";

const metrics = {
  measureText: (value: string) => ({ width: value.length }),
} as CanvasRenderingContext2D;

test("device colours retain short-hex handling and light/dark finishes", () => {
  assert.equal(isDark("#000"), true);
  assert.equal(isDark("#fff"), false);
  assert.equal(shade("#123456", 0), "rgb(18,52,86)");
  assert.equal(shade("#000", 0.5), "rgb(128,128,128)");
  assert.equal(shade("#fff", -0.5), "rgb(128,128,128)");
});

test("invalid device colours use the existing neutral fallback", () => {
  assert.equal(shade("#zzzzzz", 0), "rgb(245,243,236)");
  assert.equal(isDark("#zzzzzz"), false);
});

test("mockup labels preserve initials, blank lines and fitted captions", () => {
  assert.equal(initials("Alex Morgan"), "AM");
  assert.equal(initials(""), "AM");
  assert.deepEqual(wrap(metrics, "one two three", 7), ["one two", "three"]);
  assert.deepEqual(wrap(metrics, "one\n\ntwo", 7), ["one", "", "two"]);
  assert.equal(truncateToWidth(metrics, "123456789", 5), "1234…");
  assert.equal(truncateToWidth(metrics, "fits", 5), "fits");
});

test("the public renderer rejects a missing source before loading the browser canvas", async () => {
  await assert.rejects(
    renderMockup("phone", undefined as unknown as File, {}),
    /Choose an image first/,
  );
});

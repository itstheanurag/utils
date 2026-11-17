import { test } from "node:test";
import { strict as assert } from "node:assert";
import { imageCornerRadius, imageCornerRadiusCss } from "./rounded";
test("landscape and portrait previews use a circular radius matching export", () => {
  assert.equal(imageCornerRadius(640, 400, 20), 80);
  assert.equal(imageCornerRadiusCss(640, 400, 20), "12.5% / 20%");
  assert.equal(imageCornerRadiusCss(400, 640, 20), "20% / 12.5%");
  assert.equal(imageCornerRadiusCss(400, 400, 20), "20% / 20%");
});
test("corners clamp to half the shortest side", () => {
  assert.equal(imageCornerRadius(640, 400, 100), 200);
  assert.equal(imageCornerRadius(640, 400, -10), 0);
});

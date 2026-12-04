import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_FONT_SAMPLE,
  fontStyleCategories,
  fontStyles,
} from "./font-ops";

test("provides default utils.sbs sample text and 30 Unicode font styles", () => {
  assert.equal(DEFAULT_FONT_SAMPLE, "utils.sbs is the best platform ever");
  assert.ok(fontStyles.length >= 30);
  assert.ok(fontStyleCategories.length >= 5);
});

test("every font style transforms sample text into non-empty Unicode output", () => {
  for (const style of fontStyles) {
    const out = style.transform(DEFAULT_FONT_SAMPLE);
    assert.ok(out.length > 0, `${style.id} returned empty output`);
    assert.notEqual(
      out,
      DEFAULT_FONT_SAMPLE,
      `${style.id} did not transform the sample text`,
    );
  }
});

test("double-struck H uses the correct Unicode codepoint ℍ", () => {
  const ds = fontStyles.find((s) => s.id === "double-struck");
  assert.ok(ds);
  assert.equal(ds.transform("H"), "ℍ");
});

import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  BACKGROUND_PRESETS,
  backgroundPresetCss,
  backgroundFamily,
} from "./background-presets";

test("background palettes stay bright, including their darkest stops", () => {
  for (const preset of BACKGROUND_PRESETS)
    for (const color of preset.colors) {
      const rgb = [1, 3, 5]
        .map((offset) => parseInt(color.slice(offset, offset + 2), 16) / 255)
        .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      const luminance = rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
      assert.ok(luminance >= 0.4, `${preset.name}: ${color} is too dark`);
    }
});
test("gradient previews include every palette stop", () => {
  for (const preset of BACKGROUND_PRESETS.filter(
    (p) => p.kind === "gradient",
  )) {
    const svg = decodeURIComponent(backgroundPresetCss(preset.id));
    for (const color of preset.colors) assert.ok(svg.includes(color));
  }
});

test("ribbon wallpapers have distinct geometry, independent of their colors", () => {
  const ribbons = BACKGROUND_PRESETS.filter(
    (p) => p.kind === "wallpaper" && p.variant === 0,
  );
  const geometries = ribbons.map((p) => {
    const svg = decodeURIComponent(backgroundPresetCss(p.id));
    return [...svg.matchAll(/<path d="([^"]+)"/g)]
      .map((match) => match[1])
      .join("|");
  });
  assert.equal(ribbons.length, 18);
  assert.ok(geometries.every(Boolean));
  assert.equal(new Set(geometries).size, ribbons.length);
});

test("ribbons, mesh and gradients belong to separate collections", () => {
  const ribbons = BACKGROUND_PRESETS.filter(
    (p) => backgroundFamily(p) === "Ribbons",
  );
  const mesh = BACKGROUND_PRESETS.filter((p) => backgroundFamily(p) === "Mesh");
  const gradients = BACKGROUND_PRESETS.filter(
    (p) => backgroundFamily(p) === "Gradients",
  );
  assert.equal(ribbons.length, 18);
  assert.equal(mesh.length, 8);
  assert.equal(gradients.length, 12);
  assert.ok(ribbons.every((p) => p.kind === "wallpaper" && p.variant === 0));
  assert.ok(mesh.every((p) => p.kind === "wallpaper" && p.variant === 2));
  assert.ok(gradients.every((p) => p.kind === "gradient"));
});

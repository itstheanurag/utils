import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  tokenize,
  THEMES,
  LANGUAGES,
  expandTabs,
  applyCodeTheme,
  CODE_THEME_PRESETS,
  STARTER_CONFIG,
  resizeCodeImageWidth,
} from "./code-image";

test("syntax coloring preserves indentation, tabs, unicode and punctuation in every language", () => {
  const source = '\t  const message = "hello 👋 <script>"; // unchanged  ';
  for (const language of LANGUAGES) {
    const tokens = tokenize(source, language.id, THEMES[0]);
    assert.equal(tokens.map((token) => token.text).join(""), source);
  }
});

test("Swift and TypeScript code receives syntax colors rather than plain text", () => {
  for (const [language, source] of [
    ["swift", 'import SwiftUI\nlet title = "Hello"'],
    ["typescript", 'const title = "Hello";'],
  ] as const) {
    const tokens = source
      .split("\n")
      .flatMap((line) => tokenize(line, language, THEMES[0]));
    assert.ok(tokens.some((token) => token.color === THEMES[0].keyword));
    assert.ok(tokens.some((token) => token.color === THEMES[0].string));
  }
});

test("tab stops match the editor without changing indentation after odd columns", () => {
  assert.equal(expandTabs("a\tb"), "a b");
  assert.equal(expandTabs("\t\tx"), "    x");
});

test("code theme selection and light/dark variants preserve image backgrounds and source", () => {
  const config = { ...STARTER_CONFIG, background: "lilac" as const };
  for (let index = 0; index < CODE_THEME_PRESETS.length; index++) {
    const dark = applyCodeTheme(config, index, true);
    const light = applyCodeTheme(config, index, false);
    assert.equal(dark.background, "lilac");
    assert.equal(light.background, "lilac");
    assert.equal(dark.code, config.code);
    assert.equal(light.code, config.code);
    assert.notEqual(dark.theme, light.theme);
    assert.ok(THEMES.some((theme) => theme.id === dark.theme));
    assert.ok(THEMES.some((theme) => theme.id === light.theme));
  }
  assert.equal(
    new Set(CODE_THEME_PRESETS.map((preset) => preset.dark)).size,
    CODE_THEME_PRESETS.length,
  );
  assert.equal(
    new Set(CODE_THEME_PRESETS.map((preset) => preset.light)).size,
    CODE_THEME_PRESETS.length,
  );
});

test("image resizing clamps width without modifying code or theme settings", () => {
  const resized = resizeCodeImageWidth(STARTER_CONFIG, 610.4);
  assert.equal(resized.width, 610);
  assert.equal(resized.code, STARTER_CONFIG.code);
  assert.equal(resized.theme, STARTER_CONFIG.theme);
  assert.equal(resized.background, STARTER_CONFIG.background);
  assert.equal(resized.wrap, true);
  assert.equal(resized.autoWidth, false);
  assert.equal(resizeCodeImageWidth(resized, 10).width, 320);
  assert.equal(resizeCodeImageWidth(resized, 99999).width, 2400);
});

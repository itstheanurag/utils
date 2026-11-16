import { test } from "node:test";
import { strict as assert } from "node:assert";
import { runTextOp, slugify } from "../text-ops";

test("public entry point preserves casing and slug generation", async () => {
  assert.equal(
    await runTextOp("title-case", "a tale of two cities"),
    "A Tale of Two Cities",
  );
  assert.equal(await runTextOp("camel-case", "my_sample-name"), "mySampleName");
  assert.equal(slugify("Crème brûlée!"), "creme-brulee");
  assert.equal(slugify("a b c", "_"), "a_b_c");
});

test("editing aliases share behavior, including empty-string results", async () => {
  const options = { find: "hello", replace: "" };
  assert.equal(await runTextOp("find-replace", "hello", options), "");
  assert.equal(await runTextOp("replace", "hello", options), "");
  assert.equal(await runTextOp("remove-breaks", "one\ntwo"), "one two");
  assert.equal(await runTextOp("remove-line-breaks", "one\ntwo"), "one two");
});

test("encoding preserves Unicode and validation errors", async () => {
  const original = "café 👋";
  const encoded = Buffer.from(original).toString("base64");
  assert.equal(await runTextOp("base64-encode", original), encoded);
  assert.equal(await runTextOp("base64-decode", encoded), original);
  assert.equal(await runTextOp("hex-decode", "63 61 66 c3 a9"), "café");
  await assert.rejects(runTextOp("hex-decode", "abc"), /full bytes/);
  await assert.rejects(runTextOp("binary-decode", "101"), /groups of 8 bits/);
});

test("JSON transforms preserve nesting and report malformed input", async () => {
  assert.equal(
    await runTextOp("json-sort", '{"z":1,"a":{"b":2}}'),
    '{\n  "a": {\n    "b": 2\n  },\n  "z": 1\n}',
  );
  assert.deepEqual(
    JSON.parse(
      await runTextOp("json-remove-null", '{"a":null,"b":1,"c":[null,2]}'),
    ),
    { b: 1, c: [2] },
  );
  await assert.rejects(runTextOp("json-format", "{"), /Invalid JSON/);
});

test("async markup conversions still return their rendered output", async () => {
  assert.equal(
    await runTextOp("markdown-to-html", "# Hello"),
    "<h1>Hello</h1>\n",
  );
  assert.equal(
    await runTextOp("html-to-markdown", "<h1>Hello</h1>"),
    "# Hello",
  );
});

test("unit conversion and numeric validation retain the public contract", async () => {
  assert.equal(
    await runTextOp("convert-length", "1", { from: "m", to: "cm" }),
    "1 m = 100 cm",
  );
  assert.equal(await runTextOp("roman", "14"), "XIV");
  assert.equal(await runTextOp("roman", "XIV"), "14");
  await assert.rejects(
    runTextOp("convert-length", "no number"),
    /numeric value/,
  );
  await assert.rejects(
    runTextOp("convert-length", "1", { from: "invalid" }),
    /valid units/,
  );
});

test("comparison keeps aliases and missing-input errors", async () => {
  assert.equal(await runTextOp("diff", "a\n", { second: "b\n" }), "- a\n+ b");
  await assert.rejects(runTextOp("diff", "a"), /both panels/);
  await assert.rejects(
    runTextOp("json-diff", "bad", { second: "{}" }),
    /Both sides must be valid JSON/,
  );
});

test("SEO and CSS generators remain available through the public entry point", async () => {
  assert.equal(
    await runTextOp("canonical", "https://example.com"),
    '<link rel="canonical" href="https://example.com" />',
  );
  assert.match(await runTextOp("flexbox", ""), /display: flex/);
  assert.match(await runTextOp("word-count", "one two"), /^Words: 2\n/);
});

test("unknown operation names never resolve inherited object properties", async () => {
  for (const op of ["missing", "__proto__", "constructor", "toString"]) {
    assert.equal(await runTextOp(op, "unchanged"), "unchanged");
  }
});

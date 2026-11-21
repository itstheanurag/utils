import { test } from "node:test";
import { strict as assert } from "node:assert";
import JSZip from "jszip";
import { textToDocx } from "./docx-ops";

test("writes a readable DOCX package", async () => {
  const blob = await textToDocx("# Heading\n\nBody & <tag>", "markdown");
  assert.equal(
    blob.type,
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  );
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const document = await zip.file("word/document.xml")?.async("text");
  assert.ok(document);
  assert.ok(document!.includes("Heading"));
  assert.ok(document!.includes("Body &amp; &lt;tag&gt;"));
  assert.ok(document!.includes("w:sectPr"));
  assert.ok(zip.file("[Content_Types].xml"));
});

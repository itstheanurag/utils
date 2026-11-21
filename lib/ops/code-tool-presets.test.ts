import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  codeToolSample,
  codeToolFilename,
  codeToolLanguage,
} from "./code-tool-presets";
import { runTextOp } from "./text-ops";

test("coding examples match their input format and produce usable results", async () => {
  const curl = codeToolSample("curl-to-fetch");
  assert.ok(curl.startsWith("curl "));
  assert.match(
    await runTextOp("curl-to-fetch", curl),
    /fetch\("https:\/\/example.com\/api\/items"/,
  );
  const yamlResult = JSON.parse(
    await runTextOp("yaml-to-json", codeToolSample("yaml-to-json")),
  );
  assert.equal(yamlResult.name, "utils");
  assert.match(await runTextOp("cron", codeToolSample("cron")), /Minute:/);
  assert.match(
    await runTextOp("json-to-ts", codeToolSample("json-to-ts")),
    /interface Root/,
  );
});

test("code downloads use extensions for the result rather than the source", () => {
  assert.equal(
    codeToolFilename("json-to-ts", "json-to-typescript"),
    "types.ts",
  );
  assert.equal(codeToolFilename("curl-to-fetch", "curl-to-fetch"), "output.js");
  assert.equal(codeToolFilename("json-to-yaml", "json-to-yaml"), "output.yaml");
  assert.equal(codeToolLanguage("yaml-to-json", true), "json");
  assert.equal(codeToolLanguage("json-to-ts", true), "typescript");
});

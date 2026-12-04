import { test } from "node:test";
import { strict as assert } from "node:assert";
import { parseCalcOutput } from "./calc-display";

test("parses single-line equations into expression and headline", () => {
  const parsed = parseCalcOutput("15% of 200 = 30");
  assert.equal(parsed.expressionLine, "15% of 200 =");
  assert.equal(parsed.headlineValue, "30");
  assert.equal(parsed.rows.length, 2);
});

test("picks primary metric from multiline calculator breakdowns", () => {
  const parsed = parseCalcOutput(
    "Original: 100\nNew: 125\nChange: +25%\nDifference: 25\n\nIncrease",
  );
  assert.equal(parsed.headlineLabel, "Change");
  assert.equal(parsed.headlineValue, "+25%");
  assert.equal(parsed.rows.length, 4);
  assert.equal(parsed.rows[2].isPrimary, true);
  assert.deepEqual(parsed.notes, ["Increase"]);
});

test("handles plain single value without colon", () => {
  const parsed = parseCalcOutput("42.5");
  assert.equal(parsed.headlineLabel, "Result");
  assert.equal(parsed.headlineValue, "42.5");
});

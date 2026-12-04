import { test } from "node:test";
import { strict as assert } from "node:assert";
import { evaluateScientific, formatCalcResult } from "./scientific-calc";
import { evaluate } from "./calc-helpers";

test("basic arithmetic and precedence", () => {
  assert.equal(evaluateScientific("2 + 3 * 4"), 14);
  assert.equal(evaluateScientific("(2 + 3) * 4"), 20);
  assert.equal(evaluateScientific("10 - 3 - 2"), 5);
  assert.equal(evaluateScientific("2 ^ 3 ^ 2"), 512);
  assert.equal(evaluateScientific("-2^2"), -4);
  assert.equal(evaluateScientific("(-2)^2"), 4);
  assert.equal(evaluateScientific("2^-3"), 0.125);
});

test("trigonometry respects DEG and RAD modes and snaps zero", () => {
  assert.equal(
    formatCalcResult(evaluateScientific("sin(30)", { angleMode: "deg" })),
    "0.5",
  );
  assert.equal(
    formatCalcResult(evaluateScientific("cos(90)", { angleMode: "deg" })),
    "0",
  );
  assert.equal(
    formatCalcResult(evaluateScientific("sin(180)", { angleMode: "deg" })),
    "0",
  );
  assert.equal(
    formatCalcResult(evaluateScientific("asin(0.5)", { angleMode: "deg" })),
    "30",
  );

  assert.equal(
    formatCalcResult(
      evaluateScientific("sin(pi / 4) * sqrt(16)", { angleMode: "rad" }),
    ),
    formatCalcResult(Math.SQRT2 * 2),
  );
  assert.equal(
    formatCalcResult(evaluateScientific("cos(pi)", { angleMode: "rad" })),
    "-1",
  );
});

test("implicit multiplication, unicode operators, and auto-closing parens", () => {
  assert.equal(evaluateScientific("2(3 + 4)"), 14);
  assert.equal(evaluateScientific("(2 + 3)(4 + 5)"), 45);
  assert.equal(
    formatCalcResult(evaluateScientific("2π")),
    formatCalcResult(2 * Math.PI),
  );
  assert.equal(evaluateScientific("2√16"), 8);
  assert.equal(evaluateScientific("3 × 4 ÷ 2 − 1"), 5);
  assert.equal(
    formatCalcResult(evaluateScientific("sin(30", { angleMode: "deg" })),
    "0.5",
  );
});

test("postfix operators, logs, scientific notation, and Ans", () => {
  assert.equal(evaluateScientific("5!"), 120);
  assert.equal(evaluateScientific("50% * 200"), 100);
  assert.equal(evaluateScientific("3² + 4²"), 25);
  assert.equal(evaluateScientific("2³"), 8);
  assert.equal(evaluateScientific("log(1000) + ln(e^2)"), 5);
  assert.equal(evaluateScientific("1.5e3 + 500"), 2000);
  assert.equal(evaluateScientific("2e"), 2 * Math.E);
  assert.equal(evaluateScientific("Ans * 2 + 1", { ans: 10 }), 21);
});

test("clear errors on invalid domain or division by zero", () => {
  assert.throws(() => evaluateScientific("1 / 0"), /divide by zero/i);
  assert.throws(() => evaluateScientific("sqrt(-4)"), /negative/i);
  assert.throws(() => evaluateScientific("ln(0)"), /positive/i);
  assert.throws(
    () => evaluateScientific("tan(90)", { angleMode: "deg" }),
    /asymptote|undefined/i,
  );
  assert.throws(() => evaluateScientific("asin(2)"), /domain/i);
});

test("legacy calc-helpers evaluate handles lowercase Math functions", () => {
  const result = evaluate("sin(pi / 4) * sqrt(16)");
  assert.ok(Math.abs(result - Math.SQRT2 * 2) < 1e-10);
});

test("gradians, combinatorics, nth root, hyperbolic inverse, and F-E formatting", () => {
  assert.equal(
    formatCalcResult(evaluateScientific("sin(100)", { angleMode: "grad" })),
    "1",
  );
  assert.equal(
    formatCalcResult(evaluateScientific("cos(100)", { angleMode: "grad" })),
    "0",
  );
  assert.equal(evaluateScientific("5 nPr 2"), 20);
  assert.equal(evaluateScientific("5 nCr 2"), 10);
  assert.equal(evaluateScientific("3 ʸ√ 27"), 3);
  assert.equal(evaluateScientific("3 ʸ√ -8"), -2);
  assert.equal(formatCalcResult(evaluateScientific("asinh(sinh(2))")), "2");
  assert.equal(formatCalcResult(evaluateScientific("acosh(1)")), "0");
  assert.equal(
    formatCalcResult(1234, { scientificNotation: true }),
    "1.234e+3",
  );
});

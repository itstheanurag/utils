import { toNumber } from "../utils";

export type Values = Record<string, string | number | boolean | undefined>;
export type CalcOutput = {
  text: string;
  meta?: string;
  value?: number;
  unit?: string;
};

export const money = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

export const n = (value: number, digits = 2): string =>
  Number.isFinite(value)
    ? Number(value.toFixed(digits)).toLocaleString("en-US")
    : "—";

export const pct = (value: number): string => `${n(value, 1)}%`;

export function parseNumbers(input: string): number[] {
  return (input.match(/-?\d*\.?\d+/g) ?? [])
    .map(Number)
    .filter(Number.isFinite);
}

export function parseDate(value: unknown): Date {
  const raw = String(value ?? "").trim();
  if (!raw) throw new Error("Choose a date.");
  const parsed = new Date(`${raw}T12:00:00`);
  if (Number.isNaN(parsed.getTime()))
    throw new Error("That date is not valid.");
  return parsed;
}

export function ymd(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function diffParts(start: Date, end: Date) {
  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();
  if (days < 0) {
    months--;
    days += new Date(end.getFullYear(), end.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  return { years, months, days };
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

export function factorial(value: number): number {
  if (value < 0 || !Number.isInteger(value))
    throw new Error("Enter a non-negative whole number.");
  if (value > 170) throw new Error("Use a number up to 170.");
  let result = 1;
  for (let i = 2; i <= value; i++) result *= i;
  return result;
}

export function parseClock(value: string): number {
  const parts = value.trim().split(":").map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return Number(value) || 0;
}

export function loanPayment(
  principal: number,
  annualRate: number,
  months: number,
): number {
  if (months <= 0) return 0;
  const rate = annualRate / 100 / 12;
  if (rate === 0) return principal / months;
  return (
    (principal * (rate * Math.pow(1 + rate, months))) /
    (Math.pow(1 + rate, months) - 1)
  );
}

export function evaluate(expression: string): number {
  let expr = expression.trim().toLowerCase();
  if (!expr) throw new Error("Enter an expression.");
  expr = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/\^/g, "**")
    .replace(/\bpi\b/g, "Math.PI")
    .replace(/\be\b/g, "Math.E")
    .replace(/\bsqrt\b/g, "Math.sqrt")
    .replace(/\bcbrt\b/g, "Math.cbrt")
    .replace(/\babs\b/g, "Math.abs")
    .replace(/\bsin\b/g, "Math.sin")
    .replace(/\bcos\b/g, "Math.cos")
    .replace(/\btan\b/g, "Math.tan")
    .replace(/\basin\b/g, "Math.asin")
    .replace(/\bacos\b/g, "Math.acos")
    .replace(/\batan\b/g, "Math.atan")
    .replace(/\blog\b/g, "Math.log10")
    .replace(/\bln\b/g, "Math.log")
    .replace(/\bexp\b/g, "Math.exp")
    .replace(/\bfloor\b/g, "Math.floor")
    .replace(/\bceil\b/g, "Math.ceil")
    .replace(/\bround\b/g, "Math.round")
    .replace(/\bmin\b/g, "Math.min")
    .replace(/\bmax\b/g, "Math.max")
    .replace(/\bpow\b/g, "Math.pow");
  if (/[a-z]/i.test(expr.replace(/Math\.[A-Za-z0-9]+/g, "")))
    throw new Error("Unsupported characters in expression.");
  try {
    const result = new Function(`"use strict"; return (${expr});`)();
    if (typeof result !== "number" || !Number.isFinite(result))
      throw new Error("Expression did not produce a finite number.");
    return result;
  } catch {
    throw new Error(
      "Could not evaluate that expression. Check the parentheses and operators.",
    );
  }
}

export function read(values: Values, key: string, fallback = ""): string {
  return String(values[key] ?? fallback);
}

export function value(values: Values, key: string, fallback = 0): number {
  return toNumber(values[key], fallback);
}

export function isLeap(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

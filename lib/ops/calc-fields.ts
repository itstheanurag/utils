import type { Field } from "./forms";

export const num = (
  key: string,
  label: string,
  defaultValue: number,
  extra: Partial<Field> = {},
): Field => ({ key, label, type: "number", defaultValue, ...extra });

export const text = (
  key: string,
  label: string,
  defaultValue = "",
  extra: Partial<Field> = {},
): Field => ({ key, label, type: "text", defaultValue, ...extra });

export const date = (
  key: string,
  label: string,
  extra: Partial<Field> = {},
): Field => ({ key, label, type: "date", ...extra });

export const select = (
  key: string,
  label: string,
  defaultValue: string,
  options: Array<{ value: string; label: string }>,
  extra: Partial<Field> = {},
): Field => ({ key, label, type: "select", defaultValue, options, ...extra });

const calculatorFields: Record<string, Field[]> = {
  basic: [text("expression", "Expression", "2 + 2 * 3", { full: true })],
  scientific: [
    text("expression", "Expression", "sin(pi / 4) * sqrt(16)", {
      full: true,
      help: "Supports sqrt, sin, cos, tan, log, ln, abs, round and constants pi/e.",
    }),
  ],
  percentage: [
    select("mode", "Question", "of", [
      { value: "of", label: "What is X% of Y?" },
      { value: "is", label: "X is what % of Y?" },
      { value: "change", label: "% change from X to Y" },
    ]),
    num("x", "X", 15),
    num("y", "Y", 200),
  ],
  "percent-change": [
    num("from", "Original value", 100),
    num("to", "New value", 125),
  ],
  ratio: [
    num("a", "A", 16),
    num("b", "B", 9),
    num("c", "C", 32),
    num("d", "D (optional)", 0),
  ],
  average: [text("numbers", "Numbers", "12, 18, 24, 30", { full: true })],
  median: [text("numbers", "Numbers", "3, 7, 7, 12, 20", { full: true })],
  mode: [text("numbers", "Numbers", "4, 4, 6, 8, 8, 8, 10", { full: true })],
  "standard-deviation": [
    text("numbers", "Numbers", "10, 12, 23, 23, 16, 23, 21, 16", {
      full: true,
    }),
    select("type", "Data type", "sample", [
      { value: "sample", label: "Sample" },
      { value: "population", label: "Population" },
    ]),
  ],
  fraction: [
    num("n1", "Numerator 1", 1),
    num("d1", "Denominator 1", 2),
    select("op", "Operation", "add", [
      { value: "add", label: "Add" },
      { value: "subtract", label: "Subtract" },
      { value: "multiply", label: "Multiply" },
      { value: "divide", label: "Divide" },
    ]),
    num("n2", "Numerator 2", 1),
    num("d2", "Denominator 2", 3),
  ],
  "lcm-gcd": [num("a", "First number", 12), num("b", "Second number", 18)],
  "prime-check": [num("number", "Number", 97, { min: 0 })],
  "prime-factor": [num("number", "Number", 360, { min: 2 })],
  quadratic: [num("a", "a", 1), num("b", "b", -3), num("c", "c", 2)],
  triangle: [
    select("mode", "Input", "bh", [
      { value: "bh", label: "Base & height" },
      { value: "sss", label: "Three sides" },
    ]),
    num("base", "Base", 12),
    num("height", "Height", 8),
    num("a", "Side A", 0),
    num("b", "Side B", 0),
    num("c", "Side C", 0),
  ],
  circle: [num("radius", "Radius", 8, { min: 0 })],
  rectangle: [
    num("width", "Width", 12, { min: 0 }),
    num("height", "Height", 8, { min: 0 }),
  ],
  cylinder: [
    num("radius", "Radius", 5, { min: 0 }),
    num("height", "Height", 12, { min: 0 }),
  ],
  sphere: [num("radius", "Radius", 6, { min: 0 })],
  pythagorean: [
    num("a", "Side A", 3),
    num("b", "Side B", 4),
    num("c", "Hypotenuse (optional)", 0),
  ],
  slope: [
    num("x1", "x₁", 1),
    num("y1", "y₁", 2),
    num("x2", "x₂", 4),
    num("y2", "y₂", 8),
  ],
  distance: [
    num("x1", "x₁", 0),
    num("y1", "y₁", 0),
    num("x2", "x₂", 3),
    num("y2", "y₂", 4),
  ],
  midpoint: [
    num("x1", "x₁", 1),
    num("y1", "y₁", 2),
    num("x2", "x₂", 5),
    num("y2", "y₂", 8),
  ],
  probability: [
    num("favorable", "Favourable outcomes", 1, { min: 0 }),
    num("total", "Total outcomes", 6, { min: 1 }),
  ],
  permutation: [
    select("mode", "Calculate", "permutation", [
      { value: "permutation", label: "Permutation nPr (order matters)" },
      {
        value: "combination",
        label: "Combination nCr (order does not matter)",
      },
    ]),
    num("n", "n", 10, { min: 0 }),
    num("r", "r", 3, { min: 0 }),
  ],
  factorial: [num("number", "n", 10, { min: 0, max: 170 })],
  fibonacci: [num("number", "How many terms", 12, { min: 1, max: 100 })],
  statistics: [
    text("numbers", "Numbers", "12, 18, 24, 30, 36", { full: true }),
  ],
  "aspect-ratio": [
    num("width", "Ratio width", 16, { min: 1 }),
    num("height", "Ratio height", 9, { min: 1 }),
    num("targetWidth", "Known width", 0, { min: 0 }),
    num("targetHeight", "Known height", 0, { min: 0 }),
  ],
};

const financeFields: Record<string, Field[]> = {
  loan: [
    num("amount", "Loan amount", 25000, { min: 0, suffix: "$" }),
    num("rate", "Annual interest rate", 6.5, { min: 0, suffix: "%" }),
    num("years", "Term", 5, { min: 0.1, suffix: "years" }),
  ],
  mortgage: [
    num("amount", "Home price", 400000, { min: 0 }),
    num("down", "Down payment", 80000, { min: 0 }),
    num("rate", "Annual rate", 6.5, { min: 0, suffix: "%" }),
    num("years", "Term", 30, { min: 1, suffix: "years" }),
    num("tax", "Annual property tax", 4800, { min: 0 }),
    num("insurance", "Annual insurance", 1600, { min: 0 }),
  ],
  "auto-loan": [
    num("amount", "Vehicle price", 32000),
    num("down", "Down payment", 4000),
    num("trade", "Trade-in value", 0),
    num("rate", "APR", 6.9, { suffix: "%" }),
    num("months", "Term", 60, { min: 1, suffix: "months" }),
  ],
  "credit-payoff": [
    num("balance", "Balance", 6000),
    num("rate", "APR", 22.9, { suffix: "%" }),
    num("payment", "Monthly payment", 250, { min: 1 }),
  ],
  "compound-interest": [
    num("principal", "Starting amount", 10000),
    num("monthly", "Monthly contribution", 300),
    num("rate", "Annual return", 7, { suffix: "%" }),
    num("years", "Years", 20),
    select("frequency", "Compounding", "monthly", [
      { value: "monthly", label: "Monthly" },
      { value: "quarterly", label: "Quarterly" },
      { value: "annually", label: "Annually" },
    ]),
  ],
  "simple-interest": [
    num("principal", "Principal", 10000),
    num("rate", "Annual rate", 5, { suffix: "%" }),
    num("years", "Time", 3, { suffix: "years" }),
  ],
  "savings-goal": [
    num("goal", "Goal amount", 20000),
    num("current", "Already saved", 2000),
    num("rate", "Annual return", 4, { suffix: "%" }),
    num("months", "Months", 24, { min: 1 }),
  ],
  retirement: [
    num("current", "Current savings", 50000),
    num("monthly", "Monthly contribution", 600),
    num("rate", "Expected return", 7, { suffix: "%" }),
    num("years", "Years to retirement", 30),
    num("income", "Desired annual income", 60000),
  ],
  roi: [
    num("invested", "Amount invested", 10000),
    num("returned", "Amount returned", 14500),
  ],
  cagr: [
    num("start", "Starting value", 10000),
    num("end", "Ending value", 25000),
    num("years", "Years", 5, { min: 0.01 }),
  ],
  "break-even": [
    num("fixed", "Fixed costs", 12000),
    num("price", "Price per unit", 40),
    num("cost", "Variable cost per unit", 15),
  ],
  "profit-margin": [
    num("cost", "Cost", 60),
    num("price", "Selling price", 100),
  ],
  markup: [
    num("cost", "Cost", 60),
    num("markup", "Markup", 40, { suffix: "%" }),
  ],
  discount: [
    num("price", "Original price", 120),
    num("discount", "Discount", 25, { suffix: "%" }),
  ],
  tip: [
    num("bill", "Bill amount", 86.5),
    num("tip", "Tip", 18, { suffix: "%" }),
    num("people", "Split between", 2, { min: 1 }),
  ],
  vat: [
    num("amount", "Amount", 120),
    num("rate", "VAT rate", 20, { suffix: "%" }),
    select("mode", "Amount includes VAT?", "exclusive", [
      { value: "exclusive", label: "No — add VAT" },
      { value: "inclusive", label: "Yes — remove VAT" },
    ]),
  ],
  "salary-hourly": [
    num("salary", "Annual salary", 75000),
    num("hours", "Hours per week", 40, { min: 1 }),
    num("weeks", "Paid weeks per year", 52, { min: 1, max: 52 }),
  ],
  "freelance-rate": [
    num("income", "Target annual income", 100000),
    num("costs", "Annual business costs", 12000),
    num("billable", "Billable hours per week", 25),
    num("weeks", "Working weeks per year", 46),
  ],
  "invoice-total": [
    num("subtotal", "Subtotal", 1200),
    num("tax", "Tax rate", 10, { suffix: "%" }),
    num("discount", "Discount rate", 0, { suffix: "%" }),
    num("fees", "Additional fees", 0),
  ],
  currency: [
    num("amount", "Amount", 100),
    text("rate", "Exchange rate", "0.92", {
      help: "How many target units equal 1 source unit.",
    }),
    text("from", "From currency", "USD"),
    text("to", "To currency", "EUR"),
  ],
  "crypto-profit": [
    num("buy", "Buy price", 42000),
    num("sell", "Sell price", 61000),
    num("quantity", "Quantity", 0.25),
    num("fees", "Total fees", 45),
  ],
  inflation: [
    num("amount", "Amount today", 1000),
    num("rate", "Annual inflation", 3, { suffix: "%" }),
    num("years", "Years", 10),
  ],
};

export const calcFields: Record<string, Field[]> = {
  ...calculatorFields,
  ...financeFields,
};

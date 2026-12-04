import { factorial } from "./calc-helpers";

export type AngleMode = "deg" | "rad" | "grad";

export interface EvalOptions {
  angleMode?: AngleMode;
  ans?: number;
}

type BinaryOp = "+" | "-" | "*" | "/" | "^" | "mod" | "npr" | "ncr" | "yroot";

type Token =
  | { type: "number"; value: number }
  | { type: "const"; name: "pi" | "e" | "ans" }
  | { type: "fn"; name: string }
  | { type: "op"; value: BinaryOp }
  | { type: "postfix"; value: "!" | "%" | "²" | "³" }
  | { type: "lparen" }
  | { type: "rparen" };

const FUNCTIONS = new Set([
  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "sinh",
  "cosh",
  "tanh",
  "asinh",
  "acosh",
  "atanh",
  "ln",
  "log",
  "log2",
  "sqrt",
  "cbrt",
  "abs",
  "exp",
  "floor",
  "ceil",
  "round",
]);

function normalizeInput(raw: string): string {
  return raw
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–—]/g, "-")
    .replace(/ʸ√/g, " yroot ")
    .replace(/π/g, " pi ")
    .replace(/√/g, " sqrt ")
    .replace(/∛/g, " cbrt ")
    .trim();
}

function tokenize(input: string): Token[] {
  const src = normalizeInput(input);
  if (!src) throw new Error("Enter an expression.");

  const tokens: Token[] = [];
  let i = 0;

  while (i < src.length) {
    const ch = src[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (/\d/.test(ch) || (ch === "." && /\d/.test(src[i + 1] ?? ""))) {
      const start = i;
      while (i < src.length && /\d/.test(src[i])) i++;
      if (src[i] === ".") {
        i++;
        while (i < src.length && /\d/.test(src[i])) i++;
      }
      // Scientific notation only when e/E is followed by an optional sign and digits
      if (
        (src[i] === "e" || src[i] === "E") &&
        /^[+-]?\d/.test(src.slice(i + 1))
      ) {
        i++;
        if (src[i] === "+" || src[i] === "-") i++;
        while (i < src.length && /\d/.test(src[i])) i++;
      }
      const num = Number(src.slice(start, i));
      if (!Number.isFinite(num)) throw new Error("Invalid number.");
      tokens.push({ type: "number", value: num });
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      const start = i;
      while (i < src.length && /[a-zA-Z0-9]/.test(src[i])) i++;
      const word = src.slice(start, i).toLowerCase();

      if (word === "pi" || word === "e" || word === "ans") {
        tokens.push({ type: "const", name: word });
      } else if (
        word === "mod" ||
        word === "npr" ||
        word === "ncr" ||
        word === "yroot"
      ) {
        tokens.push({ type: "op", value: word });
      } else if (FUNCTIONS.has(word)) {
        tokens.push({ type: "fn", name: word });
      } else {
        throw new Error(`Unknown function or constant: "${word}".`);
      }
      continue;
    }

    if (ch === "(") {
      tokens.push({ type: "lparen" });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "rparen" });
      i++;
      continue;
    }
    if (ch === "+" || ch === "-" || ch === "*" || ch === "/" || ch === "^") {
      if (ch === "*" && src[i + 1] === "*") {
        tokens.push({ type: "op", value: "^" });
        i += 2;
      } else {
        tokens.push({ type: "op", value: ch });
        i++;
      }
      continue;
    }
    if (ch === "!" || ch === "%" || ch === "²" || ch === "³") {
      tokens.push({ type: "postfix", value: ch });
      i++;
      continue;
    }

    throw new Error(`Unexpected character: "${ch}".`);
  }

  return insertImplicitMultiplication(balanceParentheses(tokens));
}

function balanceParentheses(tokens: Token[]): Token[] {
  let open = 0;
  for (const token of tokens) {
    if (token.type === "lparen") open++;
    else if (token.type === "rparen") {
      if (open === 0) throw new Error("Unmatched closing parenthesis.");
      open--;
    }
  }
  if (open === 0) return tokens;
  const balanced = [...tokens];
  for (let i = 0; i < open; i++) balanced.push({ type: "rparen" });
  return balanced;
}

function insertImplicitMultiplication(tokens: Token[]): Token[] {
  const result: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const prev = result[result.length - 1];
    const curr = tokens[i];
    if (prev) {
      const prevEndsValue =
        prev.type === "number" ||
        prev.type === "const" ||
        prev.type === "rparen" ||
        prev.type === "postfix";
      const currStartsValue =
        curr.type === "number" ||
        curr.type === "const" ||
        curr.type === "fn" ||
        curr.type === "lparen";
      if (prevEndsValue && currStartsValue) {
        result.push({ type: "op", value: "*" });
      }
    }
    result.push(curr);
  }
  return result;
}

function snapZero(value: number): number {
  return Math.abs(value) < 1e-12 ? 0 : value;
}

function computePermutation(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error("Domain error: nPr requires integers 0 ≤ r ≤ n.");
  }
  return factorial(n) / factorial(n - r);
}

function computeCombination(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error("Domain error: nCr requires integers 0 ≤ r ≤ n.");
  }
  return factorial(n) / (factorial(r) * factorial(n - r));
}

function computeNthRoot(degree: number, radicand: number): number {
  if (degree === 0) throw new Error("Domain error: 0th root is undefined.");
  if (radicand < 0) {
    if (Number.isInteger(degree) && Math.abs(degree) % 2 === 1) {
      return -Math.pow(-radicand, 1 / degree);
    }
    throw new Error("Domain error: even root of a negative number.");
  }
  return Math.pow(radicand, 1 / degree);
}

function applyFunction(
  name: string,
  arg: number,
  angleMode: AngleMode,
): number {
  const toRad = (v: number) =>
    angleMode === "deg"
      ? (v * Math.PI) / 180
      : angleMode === "grad"
        ? (v * Math.PI) / 200
        : v;
  const fromRad = (v: number) =>
    angleMode === "deg"
      ? (v * 180) / Math.PI
      : angleMode === "grad"
        ? (v * 200) / Math.PI
        : v;

  switch (name) {
    case "sin":
      return snapZero(Math.sin(toRad(arg)));
    case "cos":
      return snapZero(Math.cos(toRad(arg)));
    case "tan": {
      const rad = toRad(arg);
      if (Math.abs(Math.cos(rad)) < 1e-12) {
        throw new Error("Undefined (tangent asymptote).");
      }
      return snapZero(Math.tan(rad));
    }
    case "asin":
      if (arg < -1 || arg > 1)
        throw new Error("Domain error: asin expects a value in [-1, 1].");
      return snapZero(fromRad(Math.asin(arg)));
    case "acos":
      if (arg < -1 || arg > 1)
        throw new Error("Domain error: acos expects a value in [-1, 1].");
      return snapZero(fromRad(Math.acos(arg)));
    case "atan":
      return snapZero(fromRad(Math.atan(arg)));
    case "sinh":
      return snapZero(Math.sinh(arg));
    case "cosh":
      return Math.cosh(arg);
    case "tanh":
      return snapZero(Math.tanh(arg));
    case "asinh":
      return snapZero(Math.asinh(arg));
    case "acosh":
      if (arg < 1) throw new Error("Domain error: acosh requires a value ≥ 1.");
      return Math.acosh(arg);
    case "atanh":
      if (arg <= -1 || arg >= 1)
        throw new Error("Domain error: atanh requires a value in (-1, 1).");
      return snapZero(Math.atanh(arg));
    case "ln":
      if (arg <= 0)
        throw new Error("Domain error: ln requires a positive number.");
      return Math.log(arg);
    case "log":
      if (arg <= 0)
        throw new Error("Domain error: log requires a positive number.");
      return Math.log10(arg);
    case "log2":
      if (arg <= 0)
        throw new Error("Domain error: log2 requires a positive number.");
      return Math.log2(arg);
    case "sqrt":
      if (arg < 0)
        throw new Error("Domain error: square root of a negative number.");
      return Math.sqrt(arg);
    case "cbrt":
      return Math.cbrt(arg);
    case "abs":
      return Math.abs(arg);
    case "exp":
      return Math.exp(arg);
    case "floor":
      return Math.floor(arg);
    case "ceil":
      return Math.ceil(arg);
    case "round":
      return Math.round(arg);
    default:
      throw new Error(`Unsupported function: "${name}".`);
  }
}

export function evaluateScientific(
  expression: string,
  options: EvalOptions = {},
): number {
  const angleMode = options.angleMode ?? "deg";
  const ans = options.ans ?? 0;
  const tokens = tokenize(expression);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseAddSub(): number {
    let left = parseMulDiv();
    while (true) {
      const tok = peek();
      if (tok?.type === "op" && (tok.value === "+" || tok.value === "-")) {
        consume();
        const right = parseMulDiv();
        left = tok.value === "+" ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  function parseMulDiv(): number {
    let left = parseUnary();
    while (true) {
      const tok = peek();
      if (
        tok?.type === "op" &&
        (tok.value === "*" ||
          tok.value === "/" ||
          tok.value === "mod" ||
          tok.value === "npr" ||
          tok.value === "ncr")
      ) {
        consume();
        const right = parseUnary();
        if (tok.value === "*") {
          left = left * right;
        } else if (tok.value === "/") {
          if (right === 0) throw new Error("Cannot divide by zero.");
          left = left / right;
        } else if (tok.value === "mod") {
          if (right === 0) throw new Error("Cannot modulo by zero.");
          left = left % right;
        } else if (tok.value === "npr") {
          left = computePermutation(left, right);
        } else {
          left = computeCombination(left, right);
        }
      } else {
        break;
      }
    }
    return left;
  }

  function parseUnary(): number {
    const tok = peek();
    if (tok?.type === "op" && (tok.value === "+" || tok.value === "-")) {
      consume();
      const val = parseUnary();
      return tok.value === "-" ? -val : val;
    }
    return parsePower();
  }

  function parsePower(): number {
    const base = parsePostfix();
    const tok = peek();
    if (tok?.type === "op" && (tok.value === "^" || tok.value === "yroot")) {
      consume();
      const exponent = parseUnary();
      const value =
        tok.value === "^"
          ? Math.pow(base, exponent)
          : computeNthRoot(base, exponent);
      if (!Number.isFinite(value)) throw new Error("Result is out of range.");
      return value;
    }
    return base;
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (true) {
      const tok = peek();
      if (tok?.type !== "postfix") break;
      consume();
      if (tok.value === "!") {
        val = factorial(val);
      } else if (tok.value === "%") {
        val = val / 100;
      } else if (tok.value === "²") {
        val = val * val;
      } else if (tok.value === "³") {
        val = val * val * val;
      }
    }
    return val;
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error("Unexpected end of expression.");

    if (tok.type === "number") {
      consume();
      return tok.value;
    }

    if (tok.type === "const") {
      consume();
      if (tok.name === "pi") return Math.PI;
      if (tok.name === "e") return Math.E;
      return ans;
    }

    if (tok.type === "fn") {
      consume();
      let arg: number;
      if (peek()?.type === "lparen") {
        consume();
        arg = parseAddSub();
        if (peek()?.type !== "rparen") {
          throw new Error("Missing closing parenthesis.");
        }
        consume();
      } else if (tok.name === "sqrt" || tok.name === "cbrt") {
        arg = parseUnary();
      } else {
        throw new Error(`Expected "(" after ${tok.name}.`);
      }
      return applyFunction(tok.name, arg, angleMode);
    }

    if (tok.type === "lparen") {
      consume();
      const val = parseAddSub();
      if (peek()?.type !== "rparen") {
        throw new Error("Missing closing parenthesis.");
      }
      consume();
      return val;
    }

    throw new Error("Invalid syntax in expression.");
  }

  const result = parseAddSub();
  if (pos < tokens.length) {
    throw new Error("Unexpected token in expression.");
  }
  if (!Number.isFinite(result)) {
    throw new Error("Result is not a finite number.");
  }
  return Object.is(result, -0) ? 0 : result;
}

export function formatCalcResult(
  value: number,
  options: { scientificNotation?: boolean } = {},
): string {
  if (!Number.isFinite(value)) return "Error";
  if (value === 0 || Math.abs(value) < 1e-14) {
    return options.scientificNotation ? "0e+0" : "0";
  }

  const abs = Math.abs(value);
  if (options.scientificNotation || abs >= 1e12 || abs < 1e-9) {
    const [mantissa, exponent] = value.toExponential(8).split("e");
    const cleanMantissa = mantissa.replace(/\.?0+$/, "");
    return `${cleanMantissa}e${exponent}`;
  }

  return Number(value.toPrecision(12)).toString();
}

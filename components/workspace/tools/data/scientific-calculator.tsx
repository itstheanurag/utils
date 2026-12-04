"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Delete, History, Trash2 } from "lucide-react";
import {
  evaluateScientific,
  formatCalcResult,
  type AngleMode,
} from "@/lib/ops/scientific-calc";

interface TapeEntry {
  id: number;
  expression: string;
  result: string;
  numericValue: number;
  angleMode: AngleMode;
}

type KeyVariant =
  "digit" | "operator" | "equals" | "clear" | "sci" | "shift" | "hyp";

interface CalcKey {
  id: string;
  label: string;
  altLabel?: string;
  ariaLabel: string;
  variant: KeyVariant;
  action: () => void;
  active?: boolean;
}

const QUICK_EXAMPLES: Array<{ label: string; expr: string; mode: AngleMode }> =
  [
    { label: "sin(45°) × √16", expr: "sin(45) × √(16)", mode: "deg" },
    { label: "10 nCr 3", expr: "10 nCr 3", mode: "deg" },
    { label: "log(1000) + ln(e²)", expr: "log(1000) + ln(e²)", mode: "deg" },
    { label: "3 ʸ√ 27 + cos(π)", expr: "3 ʸ√ 27 + cos(π)", mode: "rad" },
  ];

export function ScientificCalculator() {
  const [expression, setExpression] = useState("");
  const [lastEquation, setLastEquation] = useState("");
  const [displayResult, setDisplayResult] = useState("0");
  const [lastNumericValue, setLastNumericValue] = useState(0);
  const [error, setError] = useState("");
  const [angleMode, setAngleMode] = useState<AngleMode>("deg");
  const [secondMode, setSecondMode] = useState(false);
  const [hypMode, setHypMode] = useState(false);
  const [scientificNotation, setScientificNotation] = useState(false);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [ans, setAns] = useState(0);
  const [memory, setMemory] = useState(0);
  const [hasMemory, setHasMemory] = useState(false);
  const [history, setHistory] = useState<TapeEntry[]>([]);
  const [copied, setCopied] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const nextIdRef = useRef(1);

  const formattedDisplay = useMemo(() => {
    if (!justEvaluated) return displayResult;
    return formatCalcResult(lastNumericValue, { scientificNotation });
  }, [justEvaluated, displayResult, lastNumericValue, scientificNotation]);

  const livePreview = useMemo(() => {
    const trimmed = expression.trim();
    if (!trimmed || justEvaluated) return "";
    if (/^[+-]?\d*\.?\d+$/.test(trimmed)) return "";
    try {
      const value = evaluateScientific(trimmed, { angleMode, ans });
      return formatCalcResult(value, { scientificNotation });
    } catch {
      return "";
    }
  }, [expression, angleMode, ans, justEvaluated, scientificNotation]);

  const appendValue = useCallback(
    (token: string, continueFromResult = false) => {
      setError("");
      setExpression((prev) => {
        if (justEvaluated) {
          if (continueFromResult) {
            return `${formattedDisplay}${token}`;
          }
          return token;
        }
        return `${prev}${token}`;
      });
      setJustEvaluated(false);
      if (secondMode) setSecondMode(false);
    },
    [justEvaluated, formattedDisplay, secondMode],
  );

  const handleEvaluate = useCallback(() => {
    const source = expression.trim() || (justEvaluated ? formattedDisplay : "");
    if (!source) return;
    try {
      const value = evaluateScientific(source, { angleMode, ans });
      const formatted = formatCalcResult(value, { scientificNotation });
      setLastNumericValue(value);
      setDisplayResult(formatted);
      setLastEquation(`${source} =`);
      setAns(value);
      setError("");
      setJustEvaluated(true);
      setHistory((prev) => [
        {
          id: nextIdRef.current++,
          expression: source,
          result: formatted,
          numericValue: value,
          angleMode,
        },
        ...prev.slice(0, 29),
      ]);
    } catch (err) {
      setError((err as Error).message || "Invalid expression.");
    }
  }, [
    expression,
    justEvaluated,
    formattedDisplay,
    angleMode,
    ans,
    scientificNotation,
  ]);

  const handleClearAll = useCallback(() => {
    setExpression("");
    setLastEquation("");
    setDisplayResult("0");
    setLastNumericValue(0);
    setError("");
    setJustEvaluated(false);
    setSecondMode(false);
    setHypMode(false);
  }, []);

  const handleBackspace = useCallback(() => {
    setError("");
    if (justEvaluated) {
      setExpression("");
      setLastEquation("");
      setDisplayResult("0");
      setLastNumericValue(0);
      setJustEvaluated(false);
      return;
    }
    setExpression((prev) => {
      const fnMatch = prev.match(
        /(asinh|acosh|atanh|asin|acos|atan|sinh|cosh|tanh|sqrt|cbrt|log2|floor|ceil|round|sin|cos|tan|log|ln|abs|exp)\($/,
      );
      if (fnMatch) return prev.slice(0, -fnMatch[0].length);
      const opMatch = prev.match(/ (nPr|nCr|mod|ʸ√) $/);
      if (opMatch) return prev.slice(0, -opMatch[0].length);
      if (prev.endsWith("Ans")) return prev.slice(0, -3);
      return prev.slice(0, -1);
    });
  }, [justEvaluated]);

  const handleToggleSign = useCallback(() => {
    setError("");
    if (justEvaluated) {
      if (lastNumericValue === 0) return;
      const negated = -lastNumericValue;
      const formatted = formatCalcResult(negated, { scientificNotation });
      setLastNumericValue(negated);
      setExpression(formatted);
      setDisplayResult(formatted);
      setJustEvaluated(false);
      return;
    }
    setExpression((prev) => {
      if (!prev) return "-";
      if (prev === "-") return "";
      const match = prev.match(/^(.*?)(\(-)?(\d*\.?\d+)$/);
      if (match) {
        const [, prefix, negWrap, num] = match;
        if (negWrap) return `${prefix}${num}`;
        if (
          prefix.endsWith("-") &&
          (prefix.length === 1 || /[+\-×÷*/^(]$/.test(prefix.slice(0, -1)))
        ) {
          return `${prefix.slice(0, -1)}${num}`;
        }
        return `${prefix}(-${num}`;
      }
      return prev.startsWith("-") ? prev.slice(1) : `-${prev}`;
    });
  }, [justEvaluated, lastNumericValue, scientificNotation]);

  const handleReciprocal = useCallback(() => {
    setError("");
    if (justEvaluated) {
      setExpression(`1 ÷ (${formattedDisplay})`);
      setJustEvaluated(false);
      return;
    }
    setExpression((prev) => (prev.trim() ? `1 ÷ (${prev})` : "1 ÷ ("));
  }, [justEvaluated, formattedDisplay]);

  const getCurrentNumericValue = useCallback((): number | null => {
    if (justEvaluated) return lastNumericValue;
    if (!expression.trim()) return 0;
    try {
      return evaluateScientific(expression, { angleMode, ans });
    } catch {
      return null;
    }
  }, [justEvaluated, lastNumericValue, expression, angleMode, ans]);

  const handleMemoryClear = () => {
    setMemory(0);
    setHasMemory(false);
  };

  const handleMemoryRecall = () => {
    appendValue(formatCalcResult(memory), false);
  };

  const handleMemoryStore = () => {
    const current = getCurrentNumericValue();
    if (current === null) return;
    setMemory(current);
    setHasMemory(true);
  };

  const handleMemoryAdd = (deltaSign: 1 | -1) => {
    const current = getCurrentNumericValue();
    if (current === null) return;
    setMemory((prev) => prev + deltaSign * current);
    setHasMemory(true);
  };

  const handleCopyResult = async () => {
    const valueToCopy =
      justEvaluated || !expression
        ? formattedDisplay
        : livePreview || expression;
    try {
      await navigator.clipboard.writeText(valueToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isOurInput = target === inputRef.current;
      const isOtherEditable =
        !isOurInput &&
        (target?.tagName === "INPUT" ||
          target?.tagName === "TEXTAREA" ||
          target?.tagName === "SELECT" ||
          target?.isContentEditable);
      if (isOtherEditable || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        handleEvaluate();
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        handleClearAll();
        return;
      }

      if (isOurInput) return;

      if (event.key === "Backspace") {
        event.preventDefault();
        handleBackspace();
      } else if (/^[0-9.]$/.test(event.key)) {
        event.preventDefault();
        appendValue(event.key, false);
      } else if (event.key === "+") {
        event.preventDefault();
        appendValue(" + ", true);
      } else if (event.key === "-") {
        event.preventDefault();
        appendValue(" − ", true);
      } else if (event.key === "*") {
        event.preventDefault();
        appendValue(" × ", true);
      } else if (event.key === "/") {
        event.preventDefault();
        appendValue(" ÷ ", true);
      } else if (event.key === "^") {
        event.preventDefault();
        appendValue("^", true);
      } else if (event.key === "(" || event.key === ")") {
        event.preventDefault();
        appendValue(event.key, false);
      } else if (event.key === "%" || event.key === "!") {
        event.preventDefault();
        appendValue(event.key, true);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [appendValue, handleBackspace, handleClearAll, handleEvaluate]);

  const trigLabel = (base: "sin" | "cos" | "tan") => {
    if (hypMode) return secondMode ? `${base}h⁻¹` : `${base}h`;
    return secondMode ? `${base}⁻¹` : base;
  };

  const trigAltLabel = (base: "sin" | "cos" | "tan") =>
    hypMode ? `${base}h⁻¹` : `${base}⁻¹`;

  const trigInsert = (base: "sin" | "cos" | "tan") => {
    const fn = hypMode
      ? secondMode
        ? `a${base}h(`
        : `${base}h(`
      : secondMode
        ? `a${base}(`
        : `${base}(`;
    appendValue(fn, false);
  };

  // 7 columns × 6 rows = 42 tactile keys
  const keys: CalcKey[] = [
    // Row 1: Shift / Hyp / Powers / Grouping / AC
    {
      id: "2nd",
      label: "2nd",
      ariaLabel: "Toggle secondary functions",
      variant: "shift",
      active: secondMode,
      action: () => setSecondMode((prev) => !prev),
    },
    {
      id: "hyp",
      label: "hyp",
      ariaLabel: "Toggle hyperbolic trig functions",
      variant: "hyp",
      active: hypMode,
      action: () => setHypMode((prev) => !prev),
    },
    {
      id: "sq",
      label: "x²",
      altLabel: "x³",
      ariaLabel: secondMode ? "Cube" : "Square",
      variant: "sci",
      action: () => appendValue(secondMode ? "³" : "²", true),
    },
    {
      id: "pow",
      label: "xʸ",
      altLabel: "ʸ√x",
      ariaLabel: secondMode ? "Nth root" : "Power",
      variant: "sci",
      action: () => appendValue(secondMode ? " ʸ√ " : "^", true),
    },
    {
      id: "lparen",
      label: "(",
      ariaLabel: "Open parenthesis",
      variant: "sci",
      action: () => appendValue("(", false),
    },
    {
      id: "rparen",
      label: ")",
      ariaLabel: "Close parenthesis",
      variant: "sci",
      action: () => appendValue(")", true),
    },
    {
      id: "ac",
      label: "AC",
      ariaLabel: "All clear",
      variant: "clear",
      action: handleClearAll,
    },

    // Row 2: Trig / Reciprocal / Percent / Backspace / Divide
    {
      id: "sin",
      label: hypMode ? "sinh" : "sin",
      altLabel: trigAltLabel("sin"),
      ariaLabel: trigLabel("sin"),
      variant: "sci",
      action: () => trigInsert("sin"),
    },
    {
      id: "cos",
      label: hypMode ? "cosh" : "cos",
      altLabel: trigAltLabel("cos"),
      ariaLabel: trigLabel("cos"),
      variant: "sci",
      action: () => trigInsert("cos"),
    },
    {
      id: "tan",
      label: hypMode ? "tanh" : "tan",
      altLabel: trigAltLabel("tan"),
      ariaLabel: trigLabel("tan"),
      variant: "sci",
      action: () => trigInsert("tan"),
    },
    {
      id: "inv",
      label: "1/x",
      altLabel: "mod",
      ariaLabel: secondMode ? "Modulo" : "Reciprocal",
      variant: "sci",
      action: () =>
        secondMode ? appendValue(" mod ", true) : handleReciprocal(),
    },
    {
      id: "pct",
      label: "%",
      ariaLabel: "Percent",
      variant: "sci",
      action: () => appendValue("%", true),
    },
    {
      id: "back",
      label: "⌫",
      ariaLabel: "Backspace",
      variant: "clear",
      action: handleBackspace,
    },
    {
      id: "div",
      label: "÷",
      ariaLabel: "Divide",
      variant: "operator",
      action: () => appendValue(" ÷ ", true),
    },

    // Row 3: Roots & Exponentials + 7 8 9 ×
    {
      id: "sqrt",
      label: "√x",
      altLabel: "∛x",
      ariaLabel: secondMode ? "Cube root" : "Square root",
      variant: "sci",
      action: () => appendValue(secondMode ? "∛(" : "√(", false),
    },
    {
      id: "exp",
      label: "eˣ",
      altLabel: "2ˣ",
      ariaLabel: secondMode ? "Two to the power x" : "e to the power x",
      variant: "sci",
      action: () => appendValue(secondMode ? "2^(" : "exp(", false),
    },
    {
      id: "pow10",
      label: "10ˣ",
      altLabel: "log₂",
      ariaLabel: secondMode ? "Log base 2" : "Ten to the power x",
      variant: "sci",
      action: () => appendValue(secondMode ? "log2(" : "10^(", false),
    },
    {
      id: "7",
      label: "7",
      ariaLabel: "7",
      variant: "digit",
      action: () => appendValue("7", false),
    },
    {
      id: "8",
      label: "8",
      ariaLabel: "8",
      variant: "digit",
      action: () => appendValue("8", false),
    },
    {
      id: "9",
      label: "9",
      ariaLabel: "9",
      variant: "digit",
      action: () => appendValue("9", false),
    },
    {
      id: "mul",
      label: "×",
      ariaLabel: "Multiply",
      variant: "operator",
      action: () => appendValue(" × ", true),
    },

    // Row 4: Logs & Factorial + 4 5 6 −
    {
      id: "ln",
      label: "ln",
      altLabel: "⌊x⌋",
      ariaLabel: secondMode ? "Floor" : "Natural logarithm",
      variant: "sci",
      action: () => appendValue(secondMode ? "floor(" : "ln(", false),
    },
    {
      id: "log",
      label: "log",
      altLabel: "⌈x⌉",
      ariaLabel: secondMode ? "Ceiling" : "Log base 10",
      variant: "sci",
      action: () => appendValue(secondMode ? "ceil(" : "log(", false),
    },
    {
      id: "fact",
      label: "n!",
      altLabel: "rnd",
      ariaLabel: secondMode ? "Round" : "Factorial",
      variant: "sci",
      action: () =>
        secondMode ? appendValue("round(", false) : appendValue("!", true),
    },
    {
      id: "4",
      label: "4",
      ariaLabel: "4",
      variant: "digit",
      action: () => appendValue("4", false),
    },
    {
      id: "5",
      label: "5",
      ariaLabel: "5",
      variant: "digit",
      action: () => appendValue("5", false),
    },
    {
      id: "6",
      label: "6",
      ariaLabel: "6",
      variant: "digit",
      action: () => appendValue("6", false),
    },
    {
      id: "sub",
      label: "−",
      ariaLabel: "Subtract",
      variant: "operator",
      action: () => appendValue(" − ", true),
    },

    // Row 5: Combinatorics & Abs + 1 2 3 +
    {
      id: "npr",
      label: "nPr",
      ariaLabel: "Permutations",
      variant: "sci",
      action: () => appendValue(" nPr ", true),
    },
    {
      id: "ncr",
      label: "nCr",
      ariaLabel: "Combinations",
      variant: "sci",
      action: () => appendValue(" nCr ", true),
    },
    {
      id: "abs",
      label: "|x|",
      altLabel: "Rand",
      ariaLabel: secondMode ? "Random number" : "Absolute value",
      variant: "sci",
      action: () =>
        secondMode
          ? appendValue(formatCalcResult(Math.random()), false)
          : appendValue("abs(", false),
    },
    {
      id: "1",
      label: "1",
      ariaLabel: "1",
      variant: "digit",
      action: () => appendValue("1", false),
    },
    {
      id: "2",
      label: "2",
      ariaLabel: "2",
      variant: "digit",
      action: () => appendValue("2", false),
    },
    {
      id: "3",
      label: "3",
      ariaLabel: "3",
      variant: "digit",
      action: () => appendValue("3", false),
    },
    {
      id: "add",
      label: "+",
      ariaLabel: "Add",
      variant: "operator",
      action: () => appendValue(" + ", true),
    },

    // Row 6: Constants & EE + ± 0 . =
    {
      id: "pi",
      label: "π",
      altLabel: "2π",
      ariaLabel: secondMode ? "Two pi" : "Pi",
      variant: "sci",
      action: () => appendValue(secondMode ? "2π" : "π", false),
    },
    {
      id: "e",
      label: "e",
      ariaLabel: "Euler's number",
      variant: "sci",
      action: () => appendValue("e", false),
    },
    {
      id: "ee",
      label: "EE",
      altLabel: "Ans",
      ariaLabel: secondMode ? "Previous answer" : "Scientific exponent",
      variant: "sci",
      action: () =>
        secondMode ? appendValue("Ans", false) : appendValue("e", true),
    },
    {
      id: "neg",
      label: "±",
      ariaLabel: "Toggle sign",
      variant: "digit",
      action: handleToggleSign,
    },
    {
      id: "0",
      label: "0",
      ariaLabel: "0",
      variant: "digit",
      action: () => appendValue("0", false),
    },
    {
      id: "dot",
      label: ".",
      ariaLabel: "Decimal point",
      variant: "digit",
      action: () => appendValue(".", false),
    },
    {
      id: "eq",
      label: "=",
      ariaLabel: "Equals",
      variant: "equals",
      action: handleEvaluate,
    },
  ];

  function keyClassName(key: CalcKey): string {
    const base =
      "relative flex h-11 sm:h-12 items-center justify-center rounded-xl transition-all duration-100 select-none active:translate-y-[1px] cursor-pointer";
    switch (key.variant) {
      case "digit":
        return `${base} border border-ink/12 bg-card font-mono text-base sm:text-lg font-semibold text-ink depth-raised hover:bg-white`;
      case "operator":
        return `${base} border border-ink bg-ink font-mono text-lg sm:text-xl font-medium text-paper depth-ink hover:bg-ink-soft`;
      case "equals":
        return `${base} border border-brand-deep bg-brand font-mono text-xl font-semibold text-white depth-brand hover:bg-brand-deep`;
      case "clear":
        return `${base} border border-brand/20 bg-brand-soft/80 text-xs sm:text-sm font-semibold text-brand-deep hover:bg-brand-soft`;
      case "shift":
        return key.active
          ? `${base} border border-lime-deep bg-lime text-xs sm:text-sm font-semibold text-ink shadow-inner`
          : `${base} border border-ink/12 bg-paper text-xs sm:text-sm font-semibold text-ink-soft shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] hover:bg-card`;
      case "hyp":
        return key.active
          ? `${base} border border-ink/30 bg-ink text-xs sm:text-sm font-semibold text-lime shadow-inner`
          : `${base} border border-ink/12 bg-paper text-xs sm:text-sm font-medium text-ink-soft shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] hover:bg-card`;
      case "sci":
        return `${base} border ${
          secondMode && key.altLabel
            ? "border-lime-deep/50 bg-sand/55 text-ink"
            : "border-ink/10 bg-paper text-ink-soft hover:bg-card"
        } text-[11px] sm:text-[13px] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_1px_1px_rgba(28,24,19,0.05)]`;
    }
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(240px,0.65fr)]">
      {/* Physical Calculator Chassis */}
      <div
        className="rounded-2xl border border-ink/15 bg-paper-2 p-3.5 sm:p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_14px_34px_-22px_rgba(28,24,19,0.42)]"
        role="region"
        aria-label="Scientific Calculator"
      >
        {/* Top Bezel: Model badge + Solar strip + DEG/RAD/GRAD + F-E */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <span className="mono-label text-ink/60">SCI-991</span>
            <div
              className="hidden h-4 w-16 grid-cols-4 gap-px overflow-hidden rounded-[4px] border border-ink/20 bg-ink/30 p-px sm:grid"
              aria-hidden="true"
            >
              <span className="bg-[#3a2f26]" />
              <span className="bg-[#332921]" />
              <span className="bg-[#3a2f26]" />
              <span className="bg-[#332921]" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="inline-flex rounded-lg border border-ink/12 bg-paper p-0.5"
              role="group"
              aria-label="Angle unit"
            >
              {(["deg", "rad", "grad"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAngleMode(mode)}
                  aria-pressed={angleMode === mode}
                  className={`rounded-md px-2 py-1 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                    angleMode === mode
                      ? "bg-ink text-paper shadow-xs"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setScientificNotation((prev) => !prev)}
              aria-pressed={scientificNotation}
              title="Toggle fixed / scientific notation (F-E)"
              className={`rounded-lg border px-2 py-1 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                scientificNotation
                  ? "border-lime-deep bg-lime text-ink"
                  : "border-ink/12 bg-paper text-muted hover:text-ink"
              }`}
            >
              F-E
            </button>
          </div>
        </div>

        {/* Recessed LCD Screen */}
        <div className="rounded-xl border border-ink/30 bg-ink px-4 py-3.5 text-paper shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)]">
          {/* LCD Status Strip */}
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest">
              <span className="rounded bg-paper/10 px-1.5 py-0.5 text-paper/80">
                {angleMode}
              </span>
              {secondMode && (
                <span className="rounded bg-lime/20 px-1.5 py-0.5 font-semibold text-lime">
                  2nd
                </span>
              )}
              {hypMode && (
                <span className="rounded bg-sky/20 px-1.5 py-0.5 font-semibold text-sky">
                  HYP
                </span>
              )}
              {scientificNotation && (
                <span className="rounded bg-paper/15 px-1.5 py-0.5 text-paper/80">
                  SCI
                </span>
              )}
              {hasMemory && (
                <span
                  className="rounded bg-brand/30 px-1.5 py-0.5 text-brand-soft"
                  title={`Memory: ${formatCalcResult(memory)}`}
                >
                  M
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => void handleCopyResult()}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-paper/50 transition-colors hover:bg-paper/10 hover:text-paper cursor-pointer"
              title="Copy result"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-lime" />
                  <span className="text-lime">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Editable Expression Line */}
          <div className="min-h-6">
            {justEvaluated && lastEquation ? (
              <div className="truncate text-right font-mono text-xs sm:text-sm text-paper/55">
                {lastEquation}
              </div>
            ) : (
              <input
                ref={inputRef}
                type="text"
                value={expression}
                onChange={(event) => {
                  setError("");
                  setJustEvaluated(false);
                  setExpression(event.target.value);
                }}
                placeholder="Type or tap keys…"
                aria-label="Calculator expression"
                spellCheck={false}
                autoComplete="off"
                className="w-full border-0 bg-transparent text-right font-mono text-sm sm:text-base text-paper/85 placeholder:text-paper/25"
              />
            )}
          </div>

          {/* Primary Readout */}
          <div className="mt-1.5 flex min-h-10 sm:min-h-11 items-end justify-end overflow-x-auto hide-scrollbar">
            {error ? (
              <p className="text-right font-mono text-sm text-[#fda4af]">
                {error}
              </p>
            ) : justEvaluated ? (
              <p className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums text-lime">
                {formattedDisplay}
              </p>
            ) : livePreview ? (
              <p className="font-mono text-2xl sm:text-3xl font-medium tracking-tight tabular-nums text-paper/55">
                = {livePreview}
              </p>
            ) : (
              <p className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums text-paper/90">
                {expression || "0"}
              </p>
            )}
          </div>
        </div>

        {/* Memory & Ans Utility Row */}
        <div className="mt-3 grid grid-cols-6 gap-1.5">
          {[
            {
              label: "MC",
              title: "Memory clear",
              onClick: handleMemoryClear,
              disabled: !hasMemory,
            },
            {
              label: "MR",
              title: "Memory recall",
              onClick: handleMemoryRecall,
              disabled: !hasMemory,
            },
            {
              label: "M+",
              title: "Add to memory",
              onClick: () => handleMemoryAdd(1),
              disabled: false,
            },
            {
              label: "M−",
              title: "Subtract from memory",
              onClick: () => handleMemoryAdd(-1),
              disabled: false,
            },
            {
              label: "MS",
              title: "Store current value in memory",
              onClick: handleMemoryStore,
              disabled: false,
            },
            {
              label: "Ans",
              title: `Insert last answer (${formatCalcResult(ans)})`,
              onClick: () => appendValue("Ans", false),
              disabled: false,
            },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              disabled={item.disabled}
              title={item.title}
              className="h-8 rounded-lg border border-ink/10 bg-paper/75 font-mono text-[11px] font-medium text-ink/75 transition-colors hover:bg-card hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* 7 × 6 Tactile Scientific Keypad (42 keys) */}
        <div className="mt-3 grid grid-cols-7 gap-1.5 sm:gap-2">
          {keys.map((key) => {
            const hasAlt = Boolean(key.altLabel);
            const shownLabel = secondMode && hasAlt ? key.altLabel : key.label;
            const cornerHint = hasAlt
              ? secondMode
                ? key.label
                : key.altLabel
              : undefined;

            return (
              <button
                key={key.id}
                type="button"
                onClick={key.action}
                aria-label={key.ariaLabel}
                aria-pressed={
                  key.variant === "shift" || key.variant === "hyp"
                    ? key.active
                    : undefined
                }
                className={keyClassName(key)}
              >
                {cornerHint && (
                  <span
                    className={`pointer-events-none absolute top-0.5 right-1 hidden font-mono text-[8px] leading-none sm:block ${
                      secondMode ? "text-muted/65" : "text-brand/70"
                    }`}
                    aria-hidden="true"
                  >
                    {cornerHint}
                  </span>
                )}
                {key.id === "back" ? (
                  <Delete className="h-4 w-4" />
                ) : (
                  <span className={cornerHint ? "sm:mt-1.5" : undefined}>
                    {shownLabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Companion Tape / History Panel */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-line bg-card p-4 depth-card">
          <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
            <div className="flex items-center gap-2">
              <History className="h-3.5 w-3.5 text-muted" />
              <span className="mono-label text-ink/70">History Tape</span>
              {history.length > 0 && (
                <span className="rounded-full bg-paper-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                  {history.length}
                </span>
              )}
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setHistory([])}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-muted transition-colors hover:bg-paper-2 hover:text-ink cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                Clear
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="py-7 text-center">
              <p className="text-xs text-muted">
                Evaluated calculations appear here.
              </p>
              <p className="mt-1 text-[11px] text-muted/75">
                Click any entry to reuse its expression or result.
              </p>
            </div>
          ) : (
            <ul className="mt-2.5 max-h-72 space-y-1.5 overflow-y-auto pr-0.5">
              {history.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl border border-line/80 bg-paper/50 px-3 py-2 transition-colors hover:border-ink/20 hover:bg-paper"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setAngleMode(entry.angleMode);
                      setExpression(entry.expression);
                      setJustEvaluated(false);
                      setError("");
                    }}
                    className="block w-full text-right cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[9px] uppercase tracking-wider text-muted/70">
                        {entry.angleMode}
                      </span>
                      <span className="truncate font-mono text-xs text-muted">
                        {entry.expression}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-ink">
                      = {entry.result}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick Examples */}
        <div className="rounded-2xl border border-line bg-paper/60 p-4">
          <p className="mono-label text-ink/65">Try an example</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {QUICK_EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => {
                  setAngleMode(ex.mode);
                  setExpression(ex.expr);
                  setJustEvaluated(false);
                  setError("");
                }}
                className="rounded-lg border border-line bg-card px-2.5 py-1.5 font-mono text-[11px] text-ink/80 transition-colors hover:border-ink/25 hover:text-ink cursor-pointer"
              >
                {ex.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Keyboard ready: digits, operators,{" "}
            <kbd className="rounded border border-line bg-card px-1 py-0.5 font-mono text-[10px]">
              Enter
            </kbd>{" "}
            to evaluate,{" "}
            <kbd className="rounded border border-line bg-card px-1 py-0.5 font-mono text-[10px]">
              Esc
            </kbd>{" "}
            to clear.
          </p>
        </div>
      </div>
    </div>
  );
}

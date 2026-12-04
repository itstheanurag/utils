"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Delete, History, Trash2 } from "lucide-react";
import {
  evaluateScientific,
  formatCalcResult,
} from "@/lib/ops/scientific-calc";

interface TapeEntry {
  id: number;
  expression: string;
  result: string;
}

type KeyVariant = "digit" | "operator" | "equals" | "clear" | "utility";

interface BasicKey {
  id: string;
  label: string;
  ariaLabel: string;
  variant: KeyVariant;
  action: () => void;
}

export function BasicCalculator() {
  const [expression, setExpression] = useState("");
  const [lastEquation, setLastEquation] = useState("");
  const [displayResult, setDisplayResult] = useState("0");
  const [error, setError] = useState("");
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [ans, setAns] = useState(0);
  const [memory, setMemory] = useState(0);
  const [hasMemory, setHasMemory] = useState(false);
  const [history, setHistory] = useState<TapeEntry[]>([]);
  const [copied, setCopied] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const nextIdRef = useRef(1);

  const livePreview = useMemo(() => {
    const trimmed = expression.trim();
    if (!trimmed || justEvaluated) return "";
    if (/^[+-]?\d*\.?\d+$/.test(trimmed)) return "";
    try {
      const value = evaluateScientific(trimmed, { ans });
      return formatCalcResult(value);
    } catch {
      return "";
    }
  }, [expression, ans, justEvaluated]);

  const appendValue = useCallback(
    (token: string, continueFromResult = false) => {
      setError("");
      setExpression((prev) => {
        if (justEvaluated) {
          return continueFromResult ? `${displayResult}${token}` : token;
        }
        return `${prev}${token}`;
      });
      setJustEvaluated(false);
    },
    [justEvaluated, displayResult],
  );

  const handleEvaluate = useCallback(() => {
    const source = expression.trim() || (justEvaluated ? displayResult : "");
    if (!source) return;
    try {
      const value = evaluateScientific(source, { ans });
      const formatted = formatCalcResult(value);
      setDisplayResult(formatted);
      setLastEquation(`${source} =`);
      setAns(value);
      setError("");
      setJustEvaluated(true);
      setHistory((prev) => [
        { id: nextIdRef.current++, expression: source, result: formatted },
        ...prev.slice(0, 29),
      ]);
    } catch (err) {
      setError((err as Error).message || "Invalid expression.");
    }
  }, [expression, justEvaluated, displayResult, ans]);

  const handleClearAll = useCallback(() => {
    setExpression("");
    setLastEquation("");
    setDisplayResult("0");
    setError("");
    setJustEvaluated(false);
  }, []);

  const handleBackspace = useCallback(() => {
    setError("");
    if (justEvaluated) {
      setExpression("");
      setLastEquation("");
      setDisplayResult("0");
      setJustEvaluated(false);
      return;
    }
    setExpression((prev) => prev.slice(0, -1));
  }, [justEvaluated]);

  const handleToggleSign = useCallback(() => {
    setError("");
    if (justEvaluated) {
      if (displayResult === "0") return;
      const toggled = displayResult.startsWith("-")
        ? displayResult.slice(1)
        : `-${displayResult}`;
      setExpression(toggled);
      setDisplayResult(toggled);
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
  }, [justEvaluated, displayResult]);

  const getCurrentNumericValue = useCallback((): number | null => {
    if (justEvaluated) {
      const parsed = Number(displayResult);
      return Number.isFinite(parsed) ? parsed : null;
    }
    if (!expression.trim()) return 0;
    try {
      return evaluateScientific(expression, { ans });
    } catch {
      return null;
    }
  }, [justEvaluated, displayResult, expression, ans]);

  const handleMemoryClear = () => {
    setMemory(0);
    setHasMemory(false);
  };

  const handleMemoryRecall = () => {
    appendValue(formatCalcResult(memory), false);
  };

  const handleMemoryAdd = (sign: 1 | -1) => {
    const current = getCurrentNumericValue();
    if (current === null) return;
    setMemory((prev) => prev + sign * current);
    setHasMemory(true);
  };

  const handleCopyResult = async () => {
    const valueToCopy =
      justEvaluated || !expression ? displayResult : livePreview || expression;
    try {
      await navigator.clipboard.writeText(valueToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard unavailable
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
      } else if (event.key === "%") {
        event.preventDefault();
        appendValue("%", true);
      } else if (event.key === "(" || event.key === ")") {
        event.preventDefault();
        appendValue(event.key, false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [appendValue, handleBackspace, handleClearAll, handleEvaluate]);

  const keys: BasicKey[] = [
    {
      id: "ac",
      label: "AC",
      ariaLabel: "All clear",
      variant: "clear",
      action: handleClearAll,
    },
    {
      id: "back",
      label: "⌫",
      ariaLabel: "Backspace",
      variant: "clear",
      action: handleBackspace,
    },
    {
      id: "pct",
      label: "%",
      ariaLabel: "Percent",
      variant: "utility",
      action: () => appendValue("%", true),
    },
    {
      id: "div",
      label: "÷",
      ariaLabel: "Divide",
      variant: "operator",
      action: () => appendValue(" ÷ ", true),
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

  function keyClassName(variant: KeyVariant): string {
    const base =
      "flex h-13 sm:h-14 items-center justify-center rounded-xl transition-all duration-100 select-none active:translate-y-[1px] cursor-pointer";
    switch (variant) {
      case "digit":
        return `${base} border border-ink/12 bg-card font-mono text-lg sm:text-xl font-semibold text-ink depth-raised hover:bg-white`;
      case "operator":
        return `${base} border border-ink bg-ink font-mono text-xl font-medium text-paper depth-ink hover:bg-ink-soft`;
      case "equals":
        return `${base} border border-brand-deep bg-brand font-mono text-2xl font-semibold text-white depth-brand hover:bg-brand-deep`;
      case "clear":
        return `${base} border border-brand/20 bg-brand-soft/80 text-sm font-semibold text-brand-deep hover:bg-brand-soft`;
      case "utility":
        return `${base} border border-ink/10 bg-paper font-mono text-base font-medium text-ink-soft shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] hover:bg-card`;
    }
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
      {/* Physical Calculator Chassis */}
      <div
        className="rounded-2xl border border-ink/15 bg-paper-2 p-4 sm:p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_14px_34px_-22px_rgba(28,24,19,0.42)]"
        role="region"
        aria-label="Basic Calculator"
      >
        {/* Top Bezel */}
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <span className="mono-label text-ink/60">BASIC-12</span>
          <div
            className="grid h-4 w-16 grid-cols-4 gap-px overflow-hidden rounded-[4px] border border-ink/20 bg-ink/30 p-px"
            aria-hidden="true"
          >
            <span className="bg-[#3a2f26]" />
            <span className="bg-[#332921]" />
            <span className="bg-[#3a2f26]" />
            <span className="bg-[#332921]" />
          </div>
        </div>

        {/* Recessed LCD Screen */}
        <div className="rounded-xl border border-ink/30 bg-ink px-4 py-3.5 text-paper shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)]">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest">
              <span className="rounded bg-paper/10 px-1.5 py-0.5 text-paper/75">
                DEC
              </span>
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
                placeholder="0"
                aria-label="Calculator expression"
                spellCheck={false}
                autoComplete="off"
                className="w-full border-0 bg-transparent text-right font-mono text-sm sm:text-base text-paper/85 placeholder:text-paper/25"
              />
            )}
          </div>

          <div className="mt-1.5 flex min-h-11 items-end justify-end overflow-x-auto hide-scrollbar">
            {error ? (
              <p className="text-right font-mono text-sm text-[#fda4af]">
                {error}
              </p>
            ) : justEvaluated ? (
              <p className="font-mono text-4xl font-semibold tracking-tight tabular-nums text-lime">
                {displayResult}
              </p>
            ) : livePreview ? (
              <p className="font-mono text-3xl font-medium tracking-tight tabular-nums text-paper/55">
                = {livePreview}
              </p>
            ) : (
              <p className="font-mono text-4xl font-semibold tracking-tight tabular-nums text-paper/90">
                {expression || "0"}
              </p>
            )}
          </div>
        </div>

        {/* Memory Bar */}
        <div className="mt-3 grid grid-cols-4 gap-1.5">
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

        {/* 4 × 5 Keypad */}
        <div className="mt-3 grid grid-cols-4 gap-2">
          {keys.map((key) => (
            <button
              key={key.id}
              type="button"
              onClick={key.action}
              aria-label={key.ariaLabel}
              className={keyClassName(key.variant)}
            >
              {key.id === "back" ? (
                <Delete className="h-4 w-4" />
              ) : (
                <span>{key.label}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Companion History Tape */}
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
          <div className="py-10 text-center">
            <p className="text-xs text-muted">
              Your recent calculations appear here.
            </p>
            <p className="mt-1 text-[11px] text-muted/75">
              Use your keyboard or tap the keypad to get started.
            </p>
          </div>
        ) : (
          <ul className="mt-2.5 max-h-96 space-y-1.5 overflow-y-auto pr-0.5">
            {history.map((entry) => (
              <li
                key={entry.id}
                className="rounded-xl border border-line/80 bg-paper/50 px-3 py-2 transition-colors hover:border-ink/20 hover:bg-paper"
              >
                <button
                  type="button"
                  onClick={() => {
                    setExpression(entry.expression);
                    setJustEvaluated(false);
                    setError("");
                  }}
                  className="block w-full text-right cursor-pointer"
                >
                  <div className="truncate font-mono text-xs text-muted">
                    {entry.expression}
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
    </div>
  );
}

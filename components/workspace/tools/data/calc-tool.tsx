"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Calculator,
  Check,
  Copy,
  Download,
  Loader2,
  ReceiptText,
  RotateCcw,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import { allCalcFields, runCalc } from "@/lib/ops/calc";
import { parseCalcOutput } from "@/lib/ops/calc-display";
import { fieldsForOptions, defaultValues } from "@/lib/ops/forms";
import { runTextOp } from "@/lib/ops/text-ops";
import { copyText, downloadText } from "@/lib/utils";
import { FieldInput } from "../../shared/ui";
import { BasicCalculator } from "./basic-calculator";
import { ScientificCalculator } from "./scientific-calculator";

const converterOps = new Set(["base", "roman", "fraction-decimal"]);

export function CalcTool({ tool }: { tool: Tool }) {
  if (tool.op === "basic") {
    return <BasicCalculator />;
  }
  if (tool.op === "scientific") {
    return <ScientificCalculator />;
  }
  return <FormulaCalcTool tool={tool} />;
}

function defaultConverterInput(op: string): string {
  if (op === "base") return "255";
  if (op === "roman") return "42";
  if (op === "fraction-decimal") return "3/8";
  return "100";
}

function FormulaCalcTool({ tool }: { tool: Tool }) {
  const isConverter =
    tool.op.startsWith("convert-") || converterOps.has(tool.op);
  const fields = useMemo(
    () =>
      isConverter ? fieldsForOptions(tool.op) : (allCalcFields[tool.op] ?? []),
    [isConverter, tool.op],
  );
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [input, setInput] = useState(
    isConverter ? defaultConverterInput(tool.op) : "",
  );
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedLcd, setCopiedLcd] = useState(false);
  const [copiedTape, setCopiedTape] = useState(false);

  const parsed = useMemo(() => parseCalcOutput(output), [output]);

  async function run(nextValues = values, nextInput = input) {
    setLoading(true);
    try {
      const result = isConverter
        ? { text: await runTextOp(tool.op, nextInput, nextValues) }
        : await runCalc(tool.op, nextValues);
      setOutput(result.text);
      setError("");
    } catch (err) {
      setError((err as Error).message);
      setOutput("");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function update(key: string, value: string | number | boolean) {
    const next = { ...values, [key]: value };
    setValues(next);
    void run(next, input);
  }

  function updateInput(value: string) {
    setInput(value);
    void run(values, value);
  }

  function handleReset() {
    const freshValues = defaultValues(fields);
    const freshInput = isConverter ? defaultConverterInput(tool.op) : "";
    setValues(freshValues);
    setInput(freshInput);
    void run(freshValues, freshInput);
  }

  async function handleCopyHeadline() {
    if (!output) return;
    await copyText(parsed.headlineValue || output);
    setCopiedLcd(true);
    setTimeout(() => setCopiedLcd(false), 1400);
  }

  async function handleCopyFull() {
    if (!output) return;
    await copyText(output);
    setCopiedTape(true);
    setTimeout(() => setCopiedTape(false), 1400);
  }

  const modelBadge = isConverter ? "CONV-LIVE" : "CALC-LIVE";

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(260px,0.85fr)]">
      {/* Tactile Calculator Chassis */}
      <div
        className="rounded-2xl border border-ink/15 bg-paper-2 p-4 sm:p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_14px_34px_-22px_rgba(28,24,19,0.42)]"
        role="region"
        aria-label={tool.name}
      >
        {/* Top Bezel */}
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="mono-label text-ink/60">{modelBadge}</span>
            <div
              className="hidden h-4 w-14 grid-cols-4 gap-px overflow-hidden rounded-[4px] border border-ink/20 bg-ink/30 p-px sm:grid"
              aria-hidden="true"
            >
              <span className="bg-[#3a2f26]" />
              <span className="bg-[#332921]" />
              <span className="bg-[#3a2f26]" />
              <span className="bg-[#332921]" />
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-ink/12 bg-paper px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/70 transition-colors hover:bg-card hover:text-ink cursor-pointer"
            title="Reset inputs to defaults"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        {/* Recessed Dark LCD Readout */}
        <div className="rounded-xl border border-ink/30 bg-ink px-4 py-3.5 text-paper shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)]">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest">
              <span className="rounded bg-paper/10 px-1.5 py-0.5 text-paper/80">
                {error ? "ERR" : parsed.headlineLabel}
              </span>
              {loading && (
                <Loader2 className="h-3 w-3 animate-spin text-lime" />
              )}
            </div>

            {output && !error && (
              <button
                type="button"
                onClick={() => void handleCopyHeadline()}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-paper/50 transition-colors hover:bg-paper/10 hover:text-paper cursor-pointer"
                title="Copy primary result"
              >
                {copiedLcd ? (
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
            )}
          </div>

          {parsed.expressionLine && !error && (
            <div className="truncate text-right font-mono text-xs sm:text-sm text-paper/55">
              {parsed.expressionLine}
            </div>
          )}

          <div className="mt-1 flex min-h-10 items-end justify-end overflow-x-auto hide-scrollbar">
            {error ? (
              <p className="text-right font-mono text-sm text-[#fda4af]">
                {error}
              </p>
            ) : output ? (
              <p className="text-right font-mono text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums text-lime">
                {parsed.headlineValue}
              </p>
            ) : (
              <p className="font-mono text-2xl font-medium text-paper/25">
                Waiting for values…
              </p>
            )}
          </div>
        </div>

        {/* Input Deck */}
        <div className="mt-3.5 space-y-3 rounded-xl border border-ink/10 bg-paper p-3.5 sm:p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
          {isConverter && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-ink/75">
                Value
              </label>
              <input
                value={input}
                onChange={(event) => updateInput(event.target.value)}
                placeholder={
                  tool.op === "base"
                    ? "255"
                    : tool.op === "roman"
                      ? "42 or XLII"
                      : tool.op === "fraction-decimal"
                        ? "3/8"
                        : "100"
                }
                className="h-11 w-full rounded-lg border border-ink/15 bg-card px-3.5 font-mono text-lg tabular-nums outline-none focus:border-ink/40"
              />
            </div>
          )}

          <div className="grid gap-3.5 sm:grid-cols-2">
            {fields.map((field) => (
              <FieldInput
                key={field.key}
                field={field}
                value={values[field.key]}
                onChange={(value) => update(field.key, value)}
              />
            ))}
            {!fields.length && !isConverter && (
              <p className="text-xs text-muted">
                This calculator has no inputs yet.
              </p>
            )}
          </div>
        </div>

        {/* Tactile Calculator Action Keycaps */}
        <div className="mt-3 grid grid-cols-[auto_1fr] gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="flex h-11 items-center justify-center rounded-xl border border-brand/20 bg-brand-soft/80 px-4 font-mono text-xs font-semibold uppercase tracking-wider text-brand-deep transition-all duration-100 hover:bg-brand-soft active:translate-y-[1px] cursor-pointer"
          >
            AC
          </button>
          <button
            type="button"
            onClick={() => void run()}
            disabled={loading}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-brand-deep bg-brand px-4 font-mono text-sm font-semibold text-white depth-brand transition-all duration-100 hover:bg-brand-deep active:translate-y-[1px] disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <span className="text-base leading-none">=</span>
            )}
            <span>{isConverter ? "Convert" : "Calculate"}</span>
          </button>
        </div>
      </div>

      {/* Companion Paper-Tape Breakdown */}
      <div className="space-y-3">
        <div className="rounded-2xl border border-line bg-card p-4 depth-card">
          <div className="flex items-center justify-between gap-2 border-b border-dashed border-line pb-2.5">
            <div className="flex items-center gap-2">
              <ReceiptText className="h-3.5 w-3.5 text-muted" />
              <span className="mono-label text-ink/70">Breakdown Tape</span>
            </div>

            {output && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => void handleCopyFull()}
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2 py-1 text-[11px] font-medium text-ink/75 transition-colors hover:border-ink/25 hover:text-ink cursor-pointer"
                >
                  {copiedTape ? (
                    <>
                      <Check className="h-3 w-3 text-brand" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => downloadText(output, `${tool.slug}.txt`)}
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2 py-1 text-[11px] font-medium text-ink/75 transition-colors hover:border-ink/25 hover:text-ink cursor-pointer"
                  title="Download breakdown as text"
                >
                  <Download className="h-3 w-3" />
                  Save
                </button>
              </div>
            )}
          </div>

          {!output ? (
            <div className="py-8 text-center">
              <p className="text-xs text-muted">
                {error
                  ? "Adjust the inputs above to recalculate."
                  : "Calculated values will print here."}
              </p>
            </div>
          ) : parsed.rows.length > 0 ? (
            <dl className="mt-2 divide-y divide-dashed divide-line">
              {parsed.rows.map((row, idx) => (
                <div
                  key={`${row.label}-${idx}`}
                  className={`flex items-baseline justify-between gap-4 py-2.5 ${
                    row.isPrimary ? "rounded-lg bg-paper/80 px-2.5 -mx-2.5" : ""
                  }`}
                >
                  <dt className="text-xs text-muted">{row.label}</dt>
                  <dd
                    className={`text-right font-mono tabular-nums ${
                      row.isPrimary
                        ? "text-sm font-semibold text-ink"
                        : "text-xs sm:text-sm font-medium text-ink/85"
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <pre className="mt-3 whitespace-pre-wrap font-mono text-xs leading-relaxed text-ink/85">
              {output}
            </pre>
          )}

          {parsed.notes.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-dashed border-line pt-3">
              {parsed.notes.map((note, idx) => (
                <span
                  key={`${note}-${idx}`}
                  className="rounded-md border border-line bg-paper px-2 py-1 font-mono text-[11px] text-ink/80"
                >
                  {note}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-line bg-paper/50 p-3 text-[11px] leading-relaxed text-muted">
          {isConverter ? (
            <ArrowLeftRight className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          ) : (
            <Calculator className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          )}
          <p>
            {isConverter
              ? "Conversions update live as you type using standard conversion factors."
              : "Results update live as you edit inputs. Finance and health formulas are standard reference estimates, not advice."}
          </p>
        </div>
      </div>
    </div>
  );
}

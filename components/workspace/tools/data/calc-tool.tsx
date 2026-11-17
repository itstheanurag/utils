"use client";

import { useEffect, useState } from "react";
import { ArrowLeftRight, Calculator } from "lucide-react";
import type { Tool } from "@/lib/registry";
import { allCalcFields, runCalc } from "@/lib/ops/calc";
import { fieldsForOptions, defaultValues } from "@/lib/ops/forms";
import { runTextOp } from "@/lib/ops/text-ops";
import {
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
} from "../../shared/ui";

const converterOps = new Set(["base", "roman", "fraction-decimal"]);

export function CalcTool({ tool }: { tool: Tool }) {
  const isConverter =
    tool.op.startsWith("convert-") || converterOps.has(tool.op);
  const fields = isConverter
    ? fieldsForOptions(tool.op)
    : (allCalcFields[tool.op] ?? []);
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [input, setInput] = useState(
    isConverter
      ? tool.op === "base"
        ? "255"
        : tool.op === "roman"
          ? "42"
          : tool.op === "fraction-decimal"
            ? "3/8"
            : "100"
      : "",
  );
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="space-y-4">
        {isConverter && (
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-ink/75">Value</label>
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
              className="h-12 w-full rounded-xl border border-ink/15 bg-card px-4 font-mono text-lg outline-none focus:border-ink/40"
            />
          </div>
        )}

        <div className="rounded-xl border border-line bg-paper/50 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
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

        <RunButton onClick={() => void run()} loading={loading}>
          {isConverter ? "Convert" : "Calculate"}
        </RunButton>
        <StatusLine
          error={error}
          success={output ? "Calculated locally." : undefined}
        />

        <div className="flex items-start gap-2 rounded-xl border border-line bg-paper/40 p-3 text-[11px] leading-relaxed text-muted">
          {isConverter ? (
            <ArrowLeftRight className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          ) : (
            <Calculator className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          )}
          <p>
            {isConverter
              ? "Conversions update as you type. Units use standard conversion factors."
              : "Results update as you change the inputs. Formulas are standard reference calculations; finance and health tools are estimates, not advice."}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl border border-ink/10 bg-ink p-6 text-paper">
          <p className="mono-label text-paper/40">Result</p>
          <div className="mt-4 whitespace-pre-wrap font-mono text-lg leading-relaxed text-lime">
            {output || (
              <span className="text-paper/25">Waiting for values…</span>
            )}
          </div>
        </div>
        <OutputPanel
          text={output}
          filename={`${tool.slug}.txt`}
          label="Full breakdown"
          rows={10}
        />
      </div>
    </div>
  );
}

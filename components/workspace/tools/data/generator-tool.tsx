"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";
import type { Tool } from "@/lib/registry";
import { generate, generatorFields } from "@/lib/ops/generator-ops";
import { defaultValues } from "@/lib/ops/forms";
import {
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
} from "../../shared/ui";

export function GeneratorTool({ tool }: { tool: Tool }) {
  const fields = generatorFields[tool.op] ?? [];
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const run = useCallback(
    async (nextValues: Record<string, string | number | boolean> = values) => {
      setLoading(true);
      try {
        const result = await generate(tool.op, nextValues);
        setOutput(result.text);
        setError("");
      } catch (err) {
        setError((err as Error).message);
        setOutput("");
      } finally {
        setLoading(false);
      }
    },
    [tool.op, values],
  );

  useEffect(() => {
    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function update(key: string, value: string | number | boolean) {
    const next = { ...values, [key]: value };
    setValues(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void run(next), 240);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="space-y-4">
        {fields.length > 0 ? (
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
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-line bg-paper/50 p-4 text-xs text-muted">
            Press generate for a fresh result.
          </div>
        )}
        <RunButton onClick={() => void run()} loading={loading}>
          <RefreshCw className="h-4 w-4" /> Generate again
        </RunButton>
        <StatusLine
          error={error}
          success={output ? "Generated on your device." : undefined}
        />
        <div className="flex items-start gap-2 rounded-xl border border-line bg-paper/40 p-3 text-[11px] leading-relaxed text-muted">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p>
            Nothing is fetched from an API. Results are produced with local data
            and cryptographic randomness where it matters.
          </p>
        </div>
      </div>
      <div>
        <OutputPanel
          text={output}
          filename={`${tool.slug}.txt`}
          label="Generated"
          meta={output ? `${output.length.toLocaleString()} chars` : undefined}
          rows={20}
        />
      </div>
    </div>
  );
}

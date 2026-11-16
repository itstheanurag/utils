"use client";

import { useEffect, useState } from "react";
import { Copy, Palette } from "lucide-react";
import type { Tool } from "@/lib/registry";
import {
  colorFields,
  contrastRatio,
  mix,
  normalizeHex,
  paletteFrom,
  processColor,
} from "@/lib/ops/color-ops";
import { defaultValues } from "@/lib/ops/forms";
import {
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
} from "../../shared/ui";

export function ColorTool({ tool }: { tool: Tool }) {
  const fields = colorFields[tool.op] ?? [];
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function run(nextValues = values) {
    setError("");
    setLoading(true);
    try {
      const result = await processColor(tool.op, nextValues);
      setOutput(result.text);
    } catch (err) {
      setError((err as Error).message);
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
    void run(next);
  }

  const color = normalizeHex(values.color);
  const color2 = normalizeHex(values.color2, "#8cd8ff");

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="space-y-4">
        <div className="rounded-xl border border-line bg-paper/50 p-3">
          <div className="grid gap-3 sm:grid-cols-2">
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
        {tool.op === "random" && (
          <RunButton onClick={() => void run()}>
            Generate another colour
          </RunButton>
        )}
        <StatusLine
          error={error}
          success={output ? "Colour maths done locally." : undefined}
        />
        <div className="rounded-xl border border-line bg-paper/40 p-3 text-[11px] leading-relaxed text-muted">
          <p className="flex items-center gap-1.5 font-medium text-ink">
            <Palette className="h-3.5 w-3.5" /> Screen-accurate enough
          </p>
          <p className="mt-1">
            Values are calculated on the fly. CMYK is an approximation for
            screen preview; use a colour-managed proof for print.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <ColorPreview
          op={tool.op}
          values={values}
          color={color}
          color2={color2}
        />
        <OutputPanel
          text={output}
          filename={`${tool.slug}.css`}
          label="Values & CSS"
          meta={`${output.length} chars`}
          rows={12}
        />
      </div>
    </div>
  );
}

function Swatch({ color, label }: { color: string; label?: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-ink/10">
      <div className="h-20" style={{ background: color }} />
      {label && (
        <p className="bg-card px-2 py-1.5 font-mono text-[9px] text-muted">
          {label}
        </p>
      )}
    </div>
  );
}

function ColorPreview({
  op,
  values,
  color,
  color2,
}: {
  op: string;
  values: Record<string, string | number | boolean>;
  color: string;
  color2: string;
}) {
  if (op === "contrast") {
    const background = normalizeHex(values.background);
    const ratio = contrastRatio(color, background);
    return (
      <div
        className="overflow-hidden rounded-xl border border-ink/10"
        style={{ background }}
      >
        <div className="flex flex-col justify-between p-6" style={{ color }}>
          <div className="flex items-center justify-between font-mono text-[10px] opacity-70">
            <span>Foreground {color}</span>
            <span>Background {background}</span>
          </div>
          <p className="serif mt-12 text-4xl leading-none">
            Readable by design.
          </p>
          <div className="mt-8 flex items-center gap-2 text-xs">
            <span
              className="rounded-full px-2 py-1 font-mono"
              style={{ background: color, color: background }}
            >
              {ratio.toFixed(2)}:1
            </span>
            <span>
              {ratio >= 4.5 ? "WCAG AA pass" : "Below body-text contrast"}
            </span>
          </div>
        </div>
      </div>
    );
  }
  if (op === "palette" || op === "tints" || op === "variables") {
    const palette =
      op === "variables"
        ? [
            color,
            color2,
            normalizeHex(values.color3, "#ff8f8f"),
            ...paletteFrom(color, "analogous").slice(1, 4),
          ]
        : op === "tints"
          ? [
              ...Array.from({ length: Number(values.steps ?? 5) }, (_, index) =>
                mix(
                  color,
                  "#ffffff",
                  ((index + 1) / (Number(values.steps ?? 5) + 1)) * 0.9,
                ),
              ),
              color,
              ...Array.from({ length: Number(values.steps ?? 5) }, (_, index) =>
                mix(
                  color,
                  "#000000",
                  ((index + 1) / (Number(values.steps ?? 5) + 1)) * 0.8,
                ),
              ),
            ]
          : paletteFrom(color, String(values.harmony ?? "analogous"));
    return (
      <div className="overflow-hidden rounded-xl border border-ink/10 bg-card p-3">
        <div className="flex gap-1.5">
          {palette.map((item, index) => (
            <div key={`${item}-${index}`} className="group relative flex-1">
              <div className="h-28 rounded-lg" style={{ background: item }} />
              <button
                onClick={() => navigator.clipboard.writeText(item)}
                className="mt-2 flex w-full items-center justify-center gap-1 font-mono text-[9px] text-muted hover:text-ink"
              >
                <Copy className="h-2.5 w-2.5" /> {item}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (op === "gradient") {
    const angle = Number(values.angle ?? 135);
    const style =
      values.type === "radial"
        ? { background: `radial-gradient(circle, ${color}, ${color2})` }
        : { background: `linear-gradient(${angle}deg, ${color}, ${color2})` };
    return (
      <div
        className="flex h-64 items-end rounded-xl border border-ink/10 p-5"
        style={style}
      >
        <span className="rounded-full bg-white/85 px-3 py-1 font-mono text-[10px]">
          {color} → {color2}
        </span>
      </div>
    );
  }
  if (op === "shadow") {
    const style = {
      boxShadow: `${Number(values.x ?? 0)}px ${Number(values.y ?? 24)}px ${Number(values.blur ?? 60)}px ${Number(values.spread ?? -12)}px ${color}`,
    };
    return (
      <div className="flex items-center justify-center rounded-xl border border-ink/10 bg-paper-2 p-8">
        <div
          className="flex h-36 w-52 items-center justify-center rounded-2xl bg-card text-xs text-muted"
          style={style}
        >
          box-shadow
        </div>
      </div>
    );
  }
  if (op === "glass") {
    return (
      <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-xl border border-ink/10 bg-[radial-gradient(circle_at_20%_30%,#c9f45b,transparent_45%),radial-gradient(circle_at_80%_70%,#b9d9ff,transparent_45%),#ffb27a] p-6">
        <div
          className="flex h-36 w-full max-w-sm items-center justify-center rounded-2xl border border-white/30 text-sm text-ink/70"
          style={{
            background: `${color}${Math.round(
              Number(values.opacity ?? 0.14) * 255,
            )
              .toString(16)
              .padStart(2, "0")}`,
            backdropFilter: `blur(${Number(values.blur ?? 18)}px)`,
            borderRadius: `${Number(values.radius ?? 24)}px`,
          }}
        >
          Frosted glass
        </div>
      </div>
    );
  }
  if (op === "gradient-text") {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-ink/10 bg-card p-6">
        <span
          className="serif text-center text-5xl leading-none"
          style={{
            background: `linear-gradient(${Number(values.angle ?? 90)}deg, ${color}, ${color2})`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          Gradient type
        </span>
      </div>
    );
  }
  if (op === "radius") {
    const style = {
      borderRadius: `${values.tl}px ${values.tr}px ${values.br}px ${values.bl}px`,
    };
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-ink/10 bg-paper-2">
        <div
          className="flex h-40 w-56 items-center justify-center bg-ink text-xs text-paper"
          style={style}
        >
          border-radius
        </div>
      </div>
    );
  }
  if (op === "text-shadow") {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-ink/10 bg-card">
        <span
          className="serif text-6xl"
          style={{
            textShadow: `${values.x}px ${values.y}px ${values.blur}px ${color}`,
          }}
        >
          Shadow type
        </span>
      </div>
    );
  }
  if (op === "filter") {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-ink/10 p-6">
        <div
          className="h-full w-full rounded-lg bg-[linear-gradient(135deg,#c9f45b,#ffb27a,#b9d9ff)]"
          style={{
            filter: `hue-rotate(${values.hue}deg) saturate(${values.saturate}) brightness(${values.brightness}) contrast(${values.contrast}) blur(${values.blur}px)`,
          }}
        />
      </div>
    );
  }
  if (op === "random") {
    return (
      <div className="overflow-hidden rounded-xl border border-ink/10 bg-card p-4">
        <div className="h-48 rounded-lg" style={{ background: color }} />
        <p className="mt-3 text-center font-mono text-lg">{color}</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 rounded-xl border border-ink/10 bg-card p-3">
      <Swatch color={color} label={color} />
      <Swatch color={color2} label={color2} />
    </div>
  );
}

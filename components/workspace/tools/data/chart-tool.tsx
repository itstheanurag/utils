"use client";

import { useEffect, useMemo, useState } from "react";
import { ChartBar, Download, ImageDown, Table2 } from "lucide-react";
import type { Tool } from "@/lib/registry";
import type { Field } from "@/lib/ops/forms";
import {
  CHART_AGGREGATES,
  CHART_TYPES,
  buildChartModel,
  chartToCsv,
  guessChartColumns,
  guessScatterColumns,
  numericColumns,
  parseChartData,
  renderChartSvg,
  type ChartAggregate,
  type ChartConfig,
  type ChartType,
} from "@/lib/ops/chart-ops";
import { downloadBlob, readFileAsText } from "@/lib/utils";
import { FileDrop, FieldInput, StatusLine } from "../../shared/ui";

const SAMPLE_CSV = `month,revenue,orders
Jan,18400,122
Feb,21200,138
Mar,19800,131
Apr,24700,164
May,26300,171
Jun,24100,159
Jul,28900,188
Aug,31200,201
Sep,29800,194
Oct,33600,214
Nov,35400,226
Dec,38900,243`;

const EMPTY_CONFIG: ChartConfig = {
  type: "bar",
  title: "",
  x: "",
  y: "",
  aggregate: "sum",
};

export function ChartTool({ tool }: { tool: Tool }) {
  const [input, setInput] = useState(SAMPLE_CSV);
  const [files, setFiles] = useState<File[]>([]);
  const [config, setConfig] = useState<ChartConfig>({
    ...EMPTY_CONFIG,
    title: "Revenue by month",
  });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const parsed = useMemo(() => {
    try {
      return { dataset: parseChartData(input), error: "" };
    } catch (err) {
      return { dataset: null, error: (err as Error).message };
    }
  }, [input]);
  const dataset = parsed.dataset;

  useEffect(() => {
    if (!dataset) return;
    setConfig((current) => {
      const hasX = dataset.headers.includes(current.x);
      const hasY = dataset.headers.includes(current.y);
      if (hasX && hasY) return current;
      const guess =
        current.type === "scatter"
          ? guessScatterColumns(dataset)
          : guessChartColumns(dataset);
      return {
        ...current,
        x: hasX ? current.x : guess.x,
        y: hasY ? current.y : guess.y,
      };
    });
  }, [dataset]);

  const model = dataset ? buildChartModel(dataset, config) : null;
  const svg = model ? renderChartSvg(model, config) : "";

  const fields: Field[] = dataset
    ? [
        {
          key: "type",
          label: "Chart type",
          type: "select",
          options: CHART_TYPES,
        },
        {
          key: "title",
          label: "Chart title",
          type: "text",
          placeholder: "Revenue by month",
          full: true,
        },
        {
          key: "x",
          label: "X axis / category",
          type: "select",
          options: dataset.headers.map((header) => ({
            value: header,
            label: header,
          })),
        },
        {
          key: "y",
          label: "Y axis / value",
          type: "select",
          options: dataset.headers.map((header) => ({
            value: header,
            label: header,
          })),
        },
        {
          key: "aggregate",
          label: "Aggregate values",
          type: "select",
          options: CHART_AGGREGATES,
        },
      ]
    : [];

  function update(key: keyof ChartConfig, value: string) {
    setConfig((current) => {
      const next = { ...current, [key]: value } as ChartConfig;
      if (key === "type" && dataset) {
        if (value === "scatter") {
          const numeric = numericColumns(dataset);
          if (!numeric.includes(next.x))
            next.x = numeric[0] ?? guessScatterColumns(dataset).x;
          if (!numeric.includes(next.y))
            next.y = numeric[1] ?? numeric[0] ?? next.y;
        }
        if (
          value === "histogram" &&
          !numericColumns(dataset).includes(next.y)
        ) {
          next.y = numericColumns(dataset)[0] ?? next.y;
        }
      }
      return next;
    });
    setNotice("");
  }

  async function loadFile(next: File[]) {
    setFiles(next);
    if (next[0]) {
      setInput(await readFileAsText(next[0]));
      setNotice("");
    }
  }

  function downloadSvg() {
    if (!svg) return;
    downloadBlob(
      new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
      "chart.svg",
    );
    setNotice("Chart downloaded as SVG.");
  }

  async function downloadPng() {
    if (!svg) return;
    setError("");
    try {
      const url = URL.createObjectURL(
        new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
      );
      const image = new Image();
      image.src = url;
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("Could not render the chart."));
      });
      const canvas = document.createElement("canvas");
      canvas.width = 1520;
      canvas.height = 880;
      const context = canvas.getContext("2d");
      if (context) {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
      }
      URL.revokeObjectURL(url);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!blob) throw new Error("Could not encode the PNG.");
      downloadBlob(blob, "chart.png");
      setNotice("Chart downloaded as PNG.");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function downloadData() {
    if (!model) return;
    downloadBlob(
      new Blob([chartToCsv(model, config)], { type: "text/csv;charset=utf-8" }),
      "chart-data.csv",
    );
    setNotice("Chart data downloaded as CSV.");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-medium text-ink/75">
              CSV input
            </label>
            <span className="font-mono text-[10px] text-muted">
              {input.split(/\r?\n/).length} lines
            </span>
          </div>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={14}
            spellCheck={false}
            className="tool-output w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-[11px] leading-relaxed outline-none focus:border-ink/40"
          />
          <FileDrop
            files={files}
            onFiles={loadFile}
            accept=".csv,.tsv,.txt,text/csv,text/plain"
            label="Or load a CSV / TSV file"
            hint="local only"
            compact
          />
          <div className="rounded-xl border border-line bg-paper/40 p-3 text-[11px] leading-relaxed text-muted">
            <p className="flex items-center gap-1.5 font-medium text-ink">
              <Table2 className="h-3.5 w-3.5" /> One row per point
            </p>
            <p className="mt-1">
              The first row becomes the column names. Bar and pie charts group
              duplicate categories, and line charts keep the row order.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {fields.length > 0 && (
            <div className="rounded-xl border border-line bg-paper/50 p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                {fields.map((field) => (
                  <FieldInput
                    key={field.key}
                    field={field}
                    value={config[field.key as keyof ChartConfig]}
                    onChange={(value) =>
                      update(field.key as keyof ChartConfig, String(value))
                    }
                  />
                ))}
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadSvg}
              disabled={!svg}
              className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-card px-3 py-2 text-xs font-medium transition hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" /> SVG
            </button>
            <button
              type="button"
              onClick={() => void downloadPng()}
              disabled={!svg}
              className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-card px-3 py-2 text-xs font-medium transition hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ImageDown className="h-3.5 w-3.5" /> PNG
            </button>
            <button
              type="button"
              onClick={downloadData}
              disabled={!model}
              className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-card px-3 py-2 text-xs font-medium transition hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Table2 className="h-3.5 w-3.5" /> Chart data
            </button>
          </div>
          <StatusLine
            error={parsed.error || error}
            success={notice || undefined}
          />
          <div className="rounded-xl border border-line bg-paper/40 p-3 text-[11px] leading-relaxed text-muted">
            <p className="flex items-center gap-1.5 font-medium text-ink">
              <ChartBar className="h-3.5 w-3.5" /> {tool.name}
            </p>
            <p className="mt-1">
              Charts are drawn as SVG in the browser. Download the vector file
              for print or the PNG for slides and social posts.
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-ink/10 bg-white">
        <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
          <span className="mono-label text-muted">Chart preview</span>
          {model && (
            <span className="font-mono text-[10px] text-muted">
              {model.kind === "category" || model.kind === "histogram"
                ? `${model.points.length} points`
                : `${model.points.length} points`}
            </span>
          )}
        </div>
        {svg ? (
          <div
            className="[&>svg]:h-auto [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <div className="px-4 py-16 text-center text-xs text-muted">
            {parsed.error ||
              "Choose a category and value column to draw the chart."}
          </div>
        )}
      </div>
    </div>
  );
}

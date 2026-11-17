import { escapeHtml } from "../utils";
import { parseCsv } from "./data-ops";

export type ChartType =
  "bar" | "line" | "area" | "pie" | "scatter" | "histogram";

export type ChartAggregate = "sum" | "avg" | "count";

export type ChartConfig = {
  type: ChartType;
  title: string;
  x: string;
  y: string;
  aggregate: ChartAggregate;
};

export type ChartDataset = {
  headers: string[];
  rows: string[][];
};

export type CategoryPoint = { label: string; value: number };

export type ChartModel =
  | { kind: "category"; points: CategoryPoint[]; max: number; total: number }
  | {
      kind: "scatter";
      points: Array<{ x: number; y: number }>;
      xMin: number;
      xMax: number;
      yMin: number;
      yMax: number;
    }
  | { kind: "histogram"; points: CategoryPoint[]; max: number };

export const CHART_TYPES: Array<{ value: ChartType; label: string }> = [
  { value: "bar", label: "Bar" },
  { value: "line", label: "Line" },
  { value: "area", label: "Area" },
  { value: "pie", label: "Pie" },
  { value: "scatter", label: "Scatter" },
  { value: "histogram", label: "Histogram" },
];

export const CHART_AGGREGATES: Array<{
  value: ChartAggregate;
  label: string;
}> = [
  { value: "sum", label: "Sum" },
  { value: "avg", label: "Average" },
  { value: "count", label: "Count rows" },
];

const COLORS = [
  "#c2410c",
  "#0f766e",
  "#7c3aed",
  "#0ea5e9",
  "#e11d48",
  "#ca8a04",
  "#4d7c0f",
  "#475569",
];

const WIDTH = 760;
const HEIGHT = 440;
const LEFT = 66;
const RIGHT = 26;
const TOP = 54;
const BOTTOM = 64;
const PLOT_WIDTH = WIDTH - LEFT - RIGHT;
const PLOT_HEIGHT = HEIGHT - TOP - BOTTOM;
const FONT = "'Instrument Sans', system-ui, sans-serif";

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const decimal = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

export function formatChartValue(value: number): string {
  return Math.abs(value) >= 10000
    ? compact.format(value)
    : decimal.format(value);
}

function parseNumber(value: string): number | null {
  const cleaned = String(value ?? "")
    .replace(/[$€£,%\s]/g, "")
    .replace(/,/g, "")
    .trim();
  if (!cleaned) return null;
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : null;
}

function niceMax(value: number) {
  if (!Number.isFinite(value) || value <= 0) return 1;
  const exponent = Math.floor(Math.log10(value));
  const base = 10 ** exponent;
  const normalized = value / base;
  const step =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return step * base;
}

export function parseChartData(text: string): ChartDataset {
  const trimmed = text.trim();
  if (!trimmed) throw new Error("Paste some CSV data first.");
  const rows = parseCsv(trimmed, "auto");
  if (!rows.length) throw new Error("No rows detected.");
  const width = Math.max(...rows.map((row) => row.length));
  const seen = new Map<string, number>();
  const headers = Array.from({ length: width }, (_, index) => {
    const raw = (rows[0][index] ?? "").trim();
    const base = raw || `column_${index + 1}`;
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return count === 1 ? base : `${base}_${count}`;
  });
  return {
    headers,
    rows: rows
      .slice(1)
      .map((row) =>
        Array.from({ length: width }, (_, index) => row[index] ?? ""),
      ),
  };
}

function looksNumeric(dataset: ChartDataset, index: number): boolean {
  const values = dataset.rows
    .map((row) => row[index] ?? "")
    .filter((value) => value.trim() !== "");
  if (!values.length) return false;
  const numeric = values.filter((value) => parseNumber(value) !== null).length;
  return numeric / values.length >= 0.6;
}

export function numericColumns(dataset: ChartDataset): string[] {
  return dataset.headers.filter((_, index) => looksNumeric(dataset, index));
}

/** Pick two numeric columns for a scatter plot. */
export function guessScatterColumns(dataset: ChartDataset): {
  x: string;
  y: string;
} {
  const numeric = numericColumns(dataset);
  const fallback = guessChartColumns(dataset);
  return {
    x: numeric[0] ?? fallback.x,
    y: numeric[1] ?? numeric[0] ?? fallback.y,
  };
}

/** Pick a readable default category and value column for a new dataset. */
export function guessChartColumns(dataset: ChartDataset): {
  x: string;
  y: string;
} {
  const xIndex =
    dataset.headers.findIndex((_, index) => !looksNumeric(dataset, index)) >= 0
      ? dataset.headers.findIndex((_, index) => !looksNumeric(dataset, index))
      : 0;
  const yIndex =
    dataset.headers.findIndex(
      (_, index) => index !== xIndex && looksNumeric(dataset, index),
    ) >= 0
      ? dataset.headers.findIndex(
          (_, index) => index !== xIndex && looksNumeric(dataset, index),
        )
      : Math.min(1, dataset.headers.length - 1);
  return {
    x: dataset.headers[xIndex] ?? "",
    y: dataset.headers[yIndex] ?? "",
  };
}

export function buildChartModel(
  dataset: ChartDataset,
  config: ChartConfig,
): ChartModel | null {
  if (!dataset.rows.length || !dataset.headers.length) return null;
  const xIndex = dataset.headers.indexOf(config.x);
  const yIndex = dataset.headers.indexOf(config.y);

  if (config.type === "histogram") {
    if (yIndex < 0) return null;
    const values = dataset.rows
      .map((row) => parseNumber(row[yIndex] ?? ""))
      .filter((value): value is number => value !== null);
    if (!values.length) return null;
    let min = Math.min(...values);
    let max = Math.max(...values);
    if (min === max) {
      min -= 1;
      max += 1;
    }
    const bins = 10;
    const band = (max - min) / bins;
    const points = Array.from({ length: bins }, (_, index) => {
      const start = min + index * band;
      const end = start + band;
      const count = values.filter((value) =>
        index === bins - 1
          ? value >= start && value <= end
          : value >= start && value < end,
      ).length;
      return {
        label: `${formatChartValue(start)}–${formatChartValue(end)}`,
        value: count,
      };
    });
    return {
      kind: "histogram",
      points,
      max: Math.max(...points.map((point) => point.value), 1),
    };
  }

  if (config.type === "scatter") {
    if (xIndex < 0 || yIndex < 0) return null;
    const points = dataset.rows
      .map((row) => ({
        x: parseNumber(row[xIndex] ?? ""),
        y: parseNumber(row[yIndex] ?? ""),
      }))
      .filter(
        (point): point is { x: number; y: number } =>
          point.x !== null && point.y !== null,
      )
      .slice(0, 600);
    if (!points.length) return null;
    return {
      kind: "scatter",
      points,
      xMin: Math.min(...points.map((point) => point.x)),
      xMax: Math.max(...points.map((point) => point.x)),
      yMin: Math.min(...points.map((point) => point.y)),
      yMax: Math.max(...points.map((point) => point.y)),
    };
  }

  if (xIndex < 0) return null;
  if (config.aggregate !== "count" && yIndex < 0) return null;
  const groups = new Map<string, { sum: number; count: number }>();
  for (const row of dataset.rows) {
    const label = (row[xIndex] ?? "").trim() || "(empty)";
    const number =
      config.aggregate === "count" ? 1 : parseNumber(row[yIndex] ?? "");
    if (number === null) continue;
    const current = groups.get(label) ?? { sum: 0, count: 0 };
    current.sum += number;
    current.count += 1;
    groups.set(label, current);
  }
  let points = [...groups.entries()].map(([label, group]) => ({
    label,
    value: config.aggregate === "avg" ? group.sum / group.count : group.sum,
  }));
  if (config.aggregate === "count") {
    points = [...groups.entries()].map(([label, group]) => ({
      label,
      value: group.count,
    }));
  }
  if (!points.length) return null;
  if (config.type === "bar" || config.type === "pie") {
    points = points.sort((a, b) => b.value - a.value).slice(0, 12);
  } else {
    points = points.slice(0, 24);
  }
  return {
    kind: "category",
    points,
    max: Math.max(...points.map((point) => point.value), 1),
    total: points.reduce((sum, point) => sum + point.value, 0),
  };
}

function esc(value: string): string {
  return escapeHtml(value);
}

function arcPath(
  cx: number,
  cy: number,
  radius: number,
  start: number,
  end: number,
) {
  const x1 = cx + radius * Math.cos(start);
  const y1 = cy + radius * Math.sin(start);
  const x2 = cx + radius * Math.cos(end);
  const y2 = cy + radius * Math.sin(end);
  const large = end - start > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2} Z`;
}

function openSvg(title: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" aria-label="${esc(title)}" font-family="${FONT}"><rect width="${WIDTH}" height="${HEIGHT}" fill="#ffffff"/><text x="${LEFT}" y="28" font-size="15" font-weight="600" fill="#1c1813">${esc(title)}</text>`;
}

function renderScatter(
  model: Extract<ChartModel, { kind: "scatter" }>,
  config: ChartConfig,
  title: string,
) {
  const xSpan = model.xMax - model.xMin || 1;
  const ySpan = model.yMax - model.yMin || 1;
  const xScale = (value: number) =>
    LEFT + ((value - model.xMin) / xSpan) * PLOT_WIDTH;
  const yScale = (value: number) =>
    TOP + PLOT_HEIGHT - ((value - model.yMin) / ySpan) * PLOT_HEIGHT;

  const grid = [0, 1, 2, 3, 4]
    .map((tick) => {
      const value = model.yMin + (ySpan * tick) / 4;
      const y = yScale(value);
      return `<line x1="${LEFT}" x2="${LEFT + PLOT_WIDTH}" y1="${y}" y2="${y}" stroke="#e7e1d8" stroke-width="1"/><text x="${LEFT - 10}" y="${y + 4}" text-anchor="end" font-size="10" fill="#746c61">${esc(formatChartValue(value))}</text>`;
    })
    .join("");
  const xLabels = [0, 1, 2, 3, 4]
    .map((tick) => {
      const value = model.xMin + (xSpan * tick) / 4;
      return `<text x="${xScale(value)}" y="${TOP + PLOT_HEIGHT + 20}" text-anchor="middle" font-size="10" fill="#746c61">${esc(formatChartValue(value))}</text>`;
    })
    .join("");
  const dots = model.points
    .map(
      (point) =>
        `<circle cx="${xScale(point.x)}" cy="${yScale(point.y)}" r="4" fill="${COLORS[0]}" fill-opacity="0.74" stroke="#ffffff" stroke-width="1"/>`,
    )
    .join("");

  return `${openSvg(title)}${grid}${xLabels}${dots}<line x1="${LEFT}" x2="${LEFT + PLOT_WIDTH}" y1="${TOP + PLOT_HEIGHT}" y2="${TOP + PLOT_HEIGHT}" stroke="#c9c1b5"/><text x="${LEFT + PLOT_WIDTH}" y="${HEIGHT - 8}" text-anchor="end" font-size="10" fill="#746c61">${esc(config.x)}</text><text x="${LEFT}" y="${TOP - 12}" font-size="10" fill="#746c61">${esc(config.y)}</text></svg>`;
}

function renderPie(
  model: Extract<ChartModel, { kind: "category" }>,
  title: string,
) {
  const total = model.total || 1;
  const cx = 270;
  const cy = 245;
  const radius = 138;
  let angle = -Math.PI / 2;
  const slices =
    model.points.length === 1
      ? `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${COLORS[0]}"/>`
      : model.points
          .map((point, index) => {
            const slice = (point.value / total) * Math.PI * 2;
            const path = arcPath(cx, cy, radius, angle, angle + slice);
            angle += slice;
            return `<path d="${path}" fill="${COLORS[index % COLORS.length]}" stroke="#ffffff" stroke-width="2"/>`;
          })
          .join("");
  const legend = model.points
    .map((point, index) => {
      const percent = (point.value / total) * 100;
      const y = 96 + index * 25;
      const label =
        point.label.length > 22 ? `${point.label.slice(0, 22)}…` : point.label;
      return `<rect x="470" y="${y - 10}" width="12" height="12" rx="3" fill="${COLORS[index % COLORS.length]}"/><text x="490" y="${y}" font-size="11" fill="#1c1813">${esc(label)}</text><text x="710" y="${y}" text-anchor="end" font-size="10" fill="#746c61">${percent.toFixed(1)}%</text>`;
    })
    .join("");
  return `${openSvg(title)}${slices}${legend}</svg>`;
}

function renderCategory(
  model: Extract<ChartModel, { kind: "category" | "histogram" }>,
  config: ChartConfig,
  title: string,
) {
  const max = niceMax(model.max);
  const yScale = (value: number) =>
    TOP + PLOT_HEIGHT - (value / max) * PLOT_HEIGHT;
  const points = model.points;
  const step = PLOT_WIDTH / Math.max(1, points.length);
  const barWidth = Math.min(64, step * 0.62);
  const linePoints = points.map((point, index) => ({
    x:
      points.length === 1
        ? LEFT + PLOT_WIDTH / 2
        : LEFT + (index / (points.length - 1)) * PLOT_WIDTH,
    y: yScale(point.value),
  }));
  const linePath = linePoints
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const areaPath =
    linePoints.length > 0
      ? `${linePath} L ${linePoints[linePoints.length - 1].x} ${TOP + PLOT_HEIGHT} L ${linePoints[0].x} ${TOP + PLOT_HEIGHT} Z`
      : "";

  const grid = [0, 1, 2, 3, 4]
    .map((tick) => {
      const value = (max * tick) / 4;
      const y = yScale(value);
      return `<line x1="${LEFT}" x2="${LEFT + PLOT_WIDTH}" y1="${y}" y2="${y}" stroke="#e7e1d8" stroke-width="1"/><text x="${LEFT - 10}" y="${y + 4}" text-anchor="end" font-size="10" fill="#746c61">${esc(formatChartValue(value))}</text>`;
    })
    .join("");

  const marks =
    config.type === "bar" || config.type === "histogram"
      ? points
          .map((point, index) => {
            const x = LEFT + step * index + (step - barWidth) / 2;
            const y = yScale(point.value);
            const label =
              points.length <= 8
                ? `<text x="${x + barWidth / 2}" y="${Math.max(TOP + 10, y - 6)}" text-anchor="middle" font-size="10" fill="#746c61">${esc(formatChartValue(point.value))}</text>`
                : "";
            return `<rect x="${x}" y="${y}" width="${barWidth}" height="${TOP + PLOT_HEIGHT - y}" rx="4" fill="${COLORS[index % COLORS.length]}"/>${label}`;
          })
          .join("")
      : "";

  const lines =
    config.type === "line" || config.type === "area"
      ? `${config.type === "area" ? `<path d="${areaPath}" fill="${COLORS[0]}" fill-opacity="0.16"/>` : ""}<path d="${linePath}" fill="none" stroke="${COLORS[0]}" stroke-width="2.5" stroke-linejoin="round"/>${linePoints
          .map(
            (point) =>
              `<circle cx="${point.x}" cy="${point.y}" r="3.5" fill="#ffffff" stroke="${COLORS[0]}" stroke-width="2"/>`,
          )
          .join("")}`
      : "";

  const xLabels = points
    .map((point, index) => {
      if (points.length > 10 && index % Math.ceil(points.length / 8) !== 0)
        return "";
      const label =
        point.label.length > 14 ? `${point.label.slice(0, 14)}…` : point.label;
      const x =
        config.type === "bar" || config.type === "histogram"
          ? LEFT + step * index + step / 2
          : linePoints[index].x;
      return `<text x="${x}" y="${TOP + PLOT_HEIGHT + 20}" text-anchor="middle" font-size="9" fill="#746c61">${esc(label)}</text>`;
    })
    .join("");

  const xTitle = config.type === "histogram" ? config.y : config.x;
  const yTitle =
    config.type !== "histogram"
      ? config.aggregate === "count"
        ? "count"
        : config.y
      : "";

  return `${openSvg(title)}${grid}${marks}${lines}${xLabels}<line x1="${LEFT}" x2="${LEFT + PLOT_WIDTH}" y1="${TOP + PLOT_HEIGHT}" y2="${TOP + PLOT_HEIGHT}" stroke="#c9c1b5"/><text x="${LEFT + PLOT_WIDTH}" y="${HEIGHT - 8}" text-anchor="end" font-size="10" fill="#746c61">${esc(xTitle)}</text>${yTitle ? `<text x="${LEFT}" y="${TOP - 12}" font-size="10" fill="#746c61">${esc(yTitle)}</text>` : ""}</svg>`;
}

export function renderChartSvg(model: ChartModel, config: ChartConfig): string {
  const title = config.title.trim() || `${config.y} by ${config.x}`;
  if (model.kind === "scatter") return renderScatter(model, config, title);
  if (config.type === "pie" && model.kind === "category")
    return renderPie(model, title);
  return renderCategory(model, config, title);
}

export function chartToCsv(model: ChartModel, config: ChartConfig): string {
  if (model.kind === "scatter")
    return [
      `${config.x},${config.y}`,
      ...model.points.map((point) => `${point.x},${point.y}`),
    ].join("\n");
  return [
    model.kind === "histogram" ? `bin,count` : `${config.x},value`,
    ...model.points.map(
      (point) => `"${point.label.replace(/"/g, '""')}",${point.value}`,
    ),
  ].join("\n");
}

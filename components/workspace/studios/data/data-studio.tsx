"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChartBar,
  ChartLine,
  ChartPie,
  ChartScatter,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  Plus,
  Sparkles,
  Table2,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import {
  EXPORT_RESOLUTIONS,
  resolutionSizeLabel,
  resolveBrowserExportScale,
  type ExportResolution,
} from "@/lib/ops/export-scale";
import {
  canvasExtension,
  canvasToBlob,
  type CanvasExportFormat,
} from "@/lib/ops/export-canvas";
import {
  EXPORT_QUALITIES,
  IMAGE_EXPORT_SIZES,
  type StudioExportSelection,
} from "@/lib/ops/export-options";
import { copyText, downloadBlob } from "@/lib/utils";
import { parseCsv, toCsv } from "@/lib/ops/data-ops";

type Dataset = {
  name: string;
  headers: string[];
  rows: string[][];
};

type ChartType = "bar" | "line" | "area" | "pie" | "scatter" | "histogram";
type Aggregate = "sum" | "avg" | "count";

type ChartConfig = {
  type: ChartType;
  title: string;
  x: string;
  y: string;
  aggregate: Aggregate;
};

type ColumnStat = {
  name: string;
  index: number;
  kind: "number" | "date" | "text";
  nulls: number;
  unique: number;
  min?: number;
  max?: number;
  mean?: number;
  median?: number;
};

type CategoryPoint = { label: string; value: number };

type ChartModel =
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

const STORAGE_KEY = "utils:data-studio-v1";
const PAGE_SIZE = 50;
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

const SAMPLE_CSV = `name,email,company,country,joined,revenue,active
Alex Morgan,alex@northwind.co,Northwind,Portugal,2022-03-14,18400,true
Sam Reed,sam@acme.dev,Acme,Germany,2021-08-02,12950,true
Priya Patel,priya@lumen.io,Lumen,India,2023-01-09,24700,true
Chloe Chen,chloe@paper.studio,Paper Studio,Canada,2020-11-23,9800,false
Noah Williams,noah@fieldkit.app,Fieldkit,United States,2024-02-18,21300,true
Mia Rossi,mia@atlas.design,Atlas,Italy,2022-07-05,15600,true
Jonas Berg,jonas@nord.app,Nord,Sweden,2023-09-12,8700,false
Ava Thompson,ava@relay.sh,Relay,United Kingdom,2021-04-27,31200,true
Liam Okafor,liam@stackline.io,Stackline,Nigeria,2024-05-01,6400,true
Emma Muller,emma@klein.de,Klein,Germany,2020-06-19,19800,true
Ravi Shah,ravi@backyard.in,Backyard,India,2022-12-03,11200,false
Sofia Garcia,sofia@playa.es,Playa,Spain,2023-03-21,17600,true`;

const GENERATOR_TEMPLATES = {
  users: ["name", "email", "company", "country", "joined", "revenue", "active"],
  orders: [
    "order_id",
    "customer",
    "product",
    "quantity",
    "price",
    "total",
    "ordered_at",
  ],
  products: ["sku", "product", "category", "price", "stock", "rating"],
  timeseries: ["date", "visitors", "signups", "revenue"],
} as const;

type GeneratorKind = keyof typeof GENERATOR_TEMPLATES;

const GENERATOR_LABELS: Record<GeneratorKind, string> = {
  users: "Users",
  orders: "Orders",
  products: "Products",
  timeseries: "Time series",
};

const FIRST_NAMES = [
  "Alex",
  "Sam",
  "Priya",
  "Chloe",
  "Noah",
  "Mia",
  "Jonas",
  "Ava",
  "Liam",
  "Emma",
  "Ravi",
  "Sofia",
  "Ethan",
  "Nora",
  "Kai",
  "Leila",
];
const LAST_NAMES = [
  "Morgan",
  "Reed",
  "Patel",
  "Chen",
  "Williams",
  "Rossi",
  "Berg",
  "Thompson",
  "Okafor",
  "Muller",
  "Shah",
  "Garcia",
  "Kim",
  "Silva",
  "Novak",
  "Haddad",
];
const COMPANIES = [
  "Northwind",
  "Acme",
  "Lumen",
  "Paper Studio",
  "Fieldkit",
  "Atlas",
  "Nord",
  "Relay",
  "Stackline",
  "Klein",
  "Backyard",
  "Playa",
];
const COUNTRIES = [
  "Portugal",
  "Germany",
  "India",
  "Canada",
  "United States",
  "Italy",
  "Sweden",
  "United Kingdom",
  "Nigeria",
  "Spain",
  "Japan",
  "Brazil",
];
const CITIES = [
  "Lisbon",
  "Berlin",
  "Mumbai",
  "Toronto",
  "New York",
  "Milan",
  "Stockholm",
  "London",
  "Lagos",
  "Madrid",
  "Tokyo",
  "Sao Paulo",
];
const PRODUCTS = [
  "Notebook",
  "Desk lamp",
  "Travel mug",
  "Backpack",
  "Keyboard",
  "Monitor stand",
  "Headphones",
  "Planner",
  "Water bottle",
  "Cable kit",
];
const CATEGORIES = [
  "Office",
  "Travel",
  "Audio",
  "Desk",
  "Stationery",
  "Accessories",
];
const STATUSES = ["active", "trial", "paused", "churned"];
const WORDS = [
  "Atlas",
  "Beacon",
  "Canvas",
  "Drift",
  "Ember",
  "Field",
  "Grid",
  "Harbor",
  "Iris",
  "Juniper",
  "Kite",
  "Loop",
];

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "dataset"
  );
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

function columnKind(
  dataset: Dataset,
  index: number,
): "number" | "date" | "text" {
  const sample = dataset.rows
    .slice(0, 60)
    .map((row) => (row[index] ?? "").trim())
    .filter(Boolean);
  if (!sample.length) return "text";
  if (sample.every((value) => parseNumber(value) !== null)) return "number";
  if (sample.every((value) => !Number.isNaN(Date.parse(value)))) return "date";
  return "text";
}

function datasetFromRows(raw: string[][], name: string): Dataset {
  const clean = raw
    .map((row) => row.map((cell) => String(cell ?? "")))
    .filter((row) => row.some((cell) => cell.trim() !== ""));
  if (!clean.length) {
    return { name, headers: [], rows: [] };
  }
  const width = Math.max(...clean.map((row) => row.length));
  const headers = Array.from({ length: width }, (_, index) => {
    const value = (clean[0][index] ?? "").trim();
    return value || `column_${index + 1}`;
  });
  const rows = clean
    .slice(1)
    .map((row) =>
      Array.from({ length: width }, (_, index) => row[index] ?? ""),
    );
  return { name, headers, rows };
}

function datasetFromText(text: string, name: string): Dataset {
  const trimmed = text.trim();
  if (!trimmed) throw new Error("The input is empty.");
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const parsed: unknown = JSON.parse(trimmed);
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === "object"
        ? Object.values(parsed).find((value) => Array.isArray(value))
        : null;
    if (Array.isArray(list)) {
      if (list.every((item) => Array.isArray(item))) {
        return datasetFromRows(list as string[][], name);
      }
      const records = list.filter(
        (item): item is Record<string, unknown> =>
          Boolean(item) && typeof item === "object" && !Array.isArray(item),
      );
      if (records.length) {
        const headers = [
          ...new Set(records.flatMap((record) => Object.keys(record))),
        ];
        return {
          name,
          headers,
          rows: records.map((record) =>
            headers.map((header) => {
              const value = record[header];
              return value === null || value === undefined
                ? ""
                : typeof value === "object"
                  ? JSON.stringify(value)
                  : String(value);
            }),
          ),
        };
      }
    }
    throw new Error("No tabular data found in this JSON.");
  }
  return datasetFromRows(parseCsv(trimmed), name);
}

function mulberry32(seed: number) {
  let value = seed >>> 0;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let result = Math.imul(value ^ (value >>> 15), 1 | value);
    result =
      (result + Math.imul(result ^ (result >>> 7), 61 | result)) ^ result;
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(items: readonly T[], random: () => number): T {
  return items[Math.floor(random() * items.length)] ?? items[0];
}

function integer(random: () => number, min: number, max: number) {
  return Math.round(min + random() * (max - min));
}

function isoDate(dayOffset: number) {
  const base = Date.UTC(2023, 0, 1);
  return new Date(base + dayOffset * 86400000).toISOString().slice(0, 10);
}

function fakeValue(column: string, random: () => number, index: number) {
  const key = column.toLowerCase();
  const first = pick(FIRST_NAMES, random);
  const last = pick(LAST_NAMES, random);

  if (/email/.test(key)) {
    return `${first}.${last}@${pick(COMPANIES, random)
      .toLowerCase()
      .replace(/\s+/g, "")}.com`;
  }
  if (/company|organization|organisation/.test(key))
    return pick(COMPANIES, random);
  if (/country/.test(key)) return pick(COUNTRIES, random);
  if (/city|town/.test(key)) return pick(CITIES, random);
  if (/first.?name/.test(key)) return first;
  if (/last.?name|surname/.test(key)) return last;
  if (/name|customer|person|contact/.test(key)) return `${first} ${last}`;
  if (/product|item/.test(key)) return pick(PRODUCTS, random);
  if (/category|type|segment/.test(key)) return pick(CATEGORIES, random);
  if (/status/.test(key)) return pick(STATUSES, random);
  if (/sku|code/.test(key))
    return `${key.slice(0, 3).toUpperCase()}-${integer(random, 100, 999)}`;
  if (/(^|_)id$|order_id|invoice/.test(key))
    return `${key.slice(0, 3).toUpperCase()}-${String(index + 1).padStart(
      5,
      "0",
    )}`;
  if (/quantity|stock|visitors|signups|score|age|count/.test(key))
    return String(integer(random, 1, key.includes("stock") ? 240 : 80));
  if (/price|revenue|total|amount|cost|spend/.test(key))
    return (integer(random, 800, 240000) / 100).toFixed(2);
  if (/rating/.test(key)) return (3 + random() * 2).toFixed(1);
  if (/date|joined|created|updated|ordered|timestamp/.test(key))
    return isoDate(integer(random, 0, 900));
  if (/active|enabled|paid|boolean/.test(key))
    return random() > 0.25 ? "true" : "false";
  return `${pick(WORDS, random)} ${integer(random, 1, 99)}`;
}

function generateDataset(
  kind: GeneratorKind,
  count: number,
  seed: number,
  customColumns: string,
): Dataset {
  const headers =
    customColumns.trim().length > 0
      ? customColumns
          .split(/[,\n]/)
          .map((column) => column.trim())
          .filter(Boolean)
      : [...GENERATOR_TEMPLATES[kind]];
  const random = mulberry32(seed);
  const rows: string[][] = [];
  const total = Math.max(1, Math.min(1000, count));

  for (let index = 0; index < total; index++) {
    if (kind === "timeseries" && customColumns.trim().length === 0) {
      const visitors = Math.round(
        900 + index * 6 + Math.sin(index / 5) * 160 + random() * 220,
      );
      const signups = Math.round(visitors * 0.028 + random() * 14);
      rows.push([
        isoDate(index),
        String(visitors),
        String(signups),
        (signups * (19 + random() * 42)).toFixed(2),
      ]);
      continue;
    }
    rows.push(
      headers.map((header, columnIndex) =>
        fakeValue(header, random, index * headers.length + columnIndex),
      ),
    );
  }

  return {
    name: `${GENERATOR_LABELS[kind]} · ${total} rows`,
    headers,
    rows,
  };
}

function computeStats(dataset: Dataset): ColumnStat[] {
  return dataset.headers.map((name, index) => {
    const values = dataset.rows.map((row) => (row[index] ?? "").trim());
    const nulls = values.filter((value) => value === "").length;
    const unique = new Set(values.filter(Boolean)).size;
    const kind = columnKind(dataset, index);
    const numbers = values
      .map(parseNumber)
      .filter((value): value is number => value !== null);
    if (kind !== "number" || !numbers.length) {
      return { name, index, kind, nulls, unique };
    }
    const sorted = [...numbers].sort((a, b) => a - b);
    const midpoint = Math.floor(sorted.length / 2);
    const median =
      sorted.length % 2 === 0
        ? (sorted[midpoint - 1] + sorted[midpoint]) / 2
        : sorted[midpoint];
    return {
      name,
      index,
      kind,
      nulls,
      unique,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      mean: numbers.reduce((sum, value) => sum + value, 0) / numbers.length,
      median,
    };
  });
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

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const decimal = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

function formatValue(value: number) {
  return Math.abs(value) >= 10000
    ? compact.format(value)
    : decimal.format(value);
}

function buildChartModel(
  dataset: Dataset,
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
    const width = (max - min) / bins;
    const points = Array.from({ length: bins }, (_, index) => {
      const start = min + index * width;
      const end = start + width;
      const count = values.filter((value) =>
        index === bins - 1
          ? value >= start && value <= end
          : value >= start && value < end,
      ).length;
      return {
        label: `${formatValue(start)}–${formatValue(end)}`,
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

function ChartSvg({
  model,
  config,
}: {
  model: ChartModel;
  config: ChartConfig;
}) {
  const width = 760;
  const height = 440;
  const left = 66;
  const right = 26;
  const top = 54;
  const bottom = 64;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const font = "'Instrument Sans', system-ui, sans-serif";
  const title = config.title.trim() || `${config.y} by ${config.x}`;

  if (model.kind === "scatter") {
    const xSpan = model.xMax - model.xMin || 1;
    const ySpan = model.yMax - model.yMin || 1;
    const xScale = (value: number) =>
      left + ((value - model.xMin) / xSpan) * plotWidth;
    const yScale = (value: number) =>
      top + plotHeight - ((value - model.yMin) / ySpan) * plotHeight;
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={title}
        style={{ width: "100%", height: "auto", fontFamily: font }}
      >
        <rect width={width} height={height} fill="#ffffff" />
        <text x={left} y={28} fontSize={15} fontWeight={600} fill="#1c1813">
          {title}
        </text>
        {[0, 1, 2, 3, 4].map((tick) => {
          const value = model.yMin + (ySpan * tick) / 4;
          const y = yScale(value);
          return (
            <g key={`y-${tick}`}>
              <line
                x1={left}
                x2={left + plotWidth}
                y1={y}
                y2={y}
                stroke="#e7e1d8"
                strokeWidth={1}
              />
              <text
                x={left - 10}
                y={y + 4}
                textAnchor="end"
                fontSize={10}
                fill="#746c61"
              >
                {formatValue(value)}
              </text>
            </g>
          );
        })}
        {[0, 1, 2, 3, 4].map((tick) => {
          const value = model.xMin + (xSpan * tick) / 4;
          const x = xScale(value);
          return (
            <text
              key={`x-${tick}`}
              x={x}
              y={top + plotHeight + 20}
              textAnchor="middle"
              fontSize={10}
              fill="#746c61"
            >
              {formatValue(value)}
            </text>
          );
        })}
        {model.points.map((point, index) => (
          <circle
            key={index}
            cx={xScale(point.x)}
            cy={yScale(point.y)}
            r={4}
            fill={COLORS[0]}
            fillOpacity={0.74}
            stroke="#ffffff"
            strokeWidth={1}
          />
        ))}
        <line
          x1={left}
          x2={left + plotWidth}
          y1={top + plotHeight}
          y2={top + plotHeight}
          stroke="#c9c1b5"
        />
        <text
          x={left + plotWidth}
          y={height - 8}
          textAnchor="end"
          fontSize={10}
          fill="#746c61"
        >
          {config.x}
        </text>
        <text x={left} y={top - 12} fontSize={10} fill="#746c61">
          {config.y}
        </text>
      </svg>
    );
  }

  if (config.type === "pie" && model.kind === "category") {
    const total = model.total || 1;
    const cx = 270;
    const cy = 245;
    const radius = 138;
    let angle = -Math.PI / 2;
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={title}
        style={{ width: "100%", height: "auto", fontFamily: font }}
      >
        <rect width={width} height={height} fill="#ffffff" />
        <text x={left} y={28} fontSize={15} fontWeight={600} fill="#1c1813">
          {title}
        </text>
        {model.points.length === 1 ? (
          <circle cx={cx} cy={cy} r={radius} fill={COLORS[0]} />
        ) : (
          model.points.map((point, index) => {
            const slice = (point.value / total) * Math.PI * 2;
            const path = arcPath(cx, cy, radius, angle, angle + slice);
            angle += slice;
            return (
              <path
                key={point.label}
                d={path}
                fill={COLORS[index % COLORS.length]}
                stroke="#ffffff"
                strokeWidth={2}
              />
            );
          })
        )}
        {model.points.map((point, index) => {
          const percent = (point.value / total) * 100;
          const y = 96 + index * 25;
          return (
            <g key={`legend-${point.label}`}>
              <rect
                x={470}
                y={y - 10}
                width={12}
                height={12}
                rx={3}
                fill={COLORS[index % COLORS.length]}
              />
              <text x={490} y={y} fontSize={11} fill="#1c1813">
                {point.label.length > 22
                  ? `${point.label.slice(0, 22)}…`
                  : point.label}
              </text>
              <text x={710} y={y} textAnchor="end" fontSize={10} fill="#746c61">
                {percent.toFixed(1)}%
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  const max = niceMax(model.max);
  const yScale = (value: number) =>
    top + plotHeight - (value / max) * plotHeight;
  const points = model.points;
  const step = plotWidth / Math.max(1, points.length);
  const barWidth = Math.min(64, step * 0.62);
  const linePoints = points.map((point, index) => ({
    x:
      points.length === 1
        ? left + plotWidth / 2
        : left + (index / (points.length - 1)) * plotWidth,
    y: yScale(point.value),
  }));
  const linePath = linePoints
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const areaPath =
    linePoints.length > 0
      ? `${linePath} L ${linePoints[linePoints.length - 1].x} ${
          top + plotHeight
        } L ${linePoints[0].x} ${top + plotHeight} Z`
      : "";

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      style={{ width: "100%", height: "auto", fontFamily: font }}
    >
      <rect width={width} height={height} fill="#ffffff" />
      <text x={left} y={28} fontSize={15} fontWeight={600} fill="#1c1813">
        {title}
      </text>
      {[0, 1, 2, 3, 4].map((tick) => {
        const value = (max * tick) / 4;
        const y = yScale(value);
        return (
          <g key={tick}>
            <line
              x1={left}
              x2={left + plotWidth}
              y1={y}
              y2={y}
              stroke="#e7e1d8"
              strokeWidth={1}
            />
            <text
              x={left - 10}
              y={y + 4}
              textAnchor="end"
              fontSize={10}
              fill="#746c61"
            >
              {formatValue(value)}
            </text>
          </g>
        );
      })}
      {(config.type === "bar" || config.type === "histogram") &&
        points.map((point, index) => {
          const x = left + step * index + (step - barWidth) / 2;
          const y = yScale(point.value);
          return (
            <g key={point.label}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={top + plotHeight - y}
                rx={4}
                fill={COLORS[index % COLORS.length]}
              />
              {points.length <= 8 && (
                <text
                  x={x + barWidth / 2}
                  y={Math.max(top + 10, y - 6)}
                  textAnchor="middle"
                  fontSize={10}
                  fill="#746c61"
                >
                  {formatValue(point.value)}
                </text>
              )}
            </g>
          );
        })}
      {(config.type === "line" || config.type === "area") && (
        <>
          {config.type === "area" && (
            <path d={areaPath} fill={COLORS[0]} fillOpacity={0.16} />
          )}
          <path
            d={linePath}
            fill="none"
            stroke={COLORS[0]}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          {linePoints.map((point, index) => (
            <circle
              key={index}
              cx={point.x}
              cy={point.y}
              r={3.5}
              fill="#ffffff"
              stroke={COLORS[0]}
              strokeWidth={2}
            />
          ))}
        </>
      )}
      {points.map((point, index) => {
        if (points.length > 10 && index % Math.ceil(points.length / 8) !== 0)
          return null;
        const label =
          point.label.length > 14
            ? `${point.label.slice(0, 14)}…`
            : point.label;
        const x =
          config.type === "bar" || config.type === "histogram"
            ? left + step * index + step / 2
            : linePoints[index].x;
        return (
          <text
            key={`label-${point.label}-${index}`}
            x={x}
            y={top + plotHeight + 20}
            textAnchor="middle"
            fontSize={9}
            fill="#746c61"
          >
            {label}
          </text>
        );
      })}
      <line
        x1={left}
        x2={left + plotWidth}
        y1={top + plotHeight}
        y2={top + plotHeight}
        stroke="#c9c1b5"
      />
      <text
        x={left + plotWidth}
        y={height - 8}
        textAnchor="end"
        fontSize={10}
        fill="#746c61"
      >
        {config.type === "histogram" ? config.y : config.x}
      </text>
      {config.type !== "histogram" && (
        <text x={left} y={top - 12} fontSize={10} fill="#746c61">
          {config.aggregate === "count" ? "count" : config.y}
        </text>
      )}
    </svg>
  );
}

export function DataStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [dataset, setDataset] = useState<Dataset>(() =>
    datasetFromText(SAMPLE_CSV, "Sample customers"),
  );
  const [chart, setChart] = useState<ChartConfig>({
    type: "bar",
    title: "",
    x: "country",
    y: "revenue",
    aggregate: "sum",
  });
  const [view, setView] = useState<"table" | "chart">("table");
  const [exportResolution, setExportResolution] =
    useState<ExportResolution>("2");
  const [tab, setTab] = useState<"columns" | "generate" | "chart" | "export">(
    "columns",
  );
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<{
    column: number;
    direction: "asc" | "desc";
  } | null>(null);
  const [page, setPage] = useState(0);
  const [generator, setGenerator] = useState<{
    kind: GeneratorKind;
    rows: number;
    seed: number;
    columns: string;
  }>({
    kind: "users",
    rows: 50,
    seed: 42,
    columns: "",
  });
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => computeStats(dataset), [dataset]);
  const chartModel = useMemo(
    () => buildChartModel(dataset, chart),
    [dataset, chart],
  );

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as {
          dataset?: Dataset;
          chart?: ChartConfig;
        };
        if (parsed.dataset?.headers?.length) {
          setDataset(parsed.dataset);
        }
        if (parsed.chart) {
          setChart((current) => ({ ...current, ...parsed.chart }));
        }
      }
    } catch {
      // Ignore invalid stored sessions.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ dataset, chart }));
    } catch {
      // Large datasets may exceed storage; editing still works in memory.
    }
  }, [dataset, chart, hydrated]);

  useEffect(() => {
    setChart((current) => {
      if (!dataset.headers.length) return current;
      const numeric = dataset.headers.filter(
        (_, index) => columnKind(dataset, index) === "number",
      );
      const text = dataset.headers.filter(
        (_, index) => columnKind(dataset, index) !== "number",
      );
      const nextX = dataset.headers.includes(current.x)
        ? current.x
        : (text[0] ?? dataset.headers[0]);
      const nextY = dataset.headers.includes(current.y)
        ? current.y
        : (numeric[0] ?? dataset.headers[1] ?? dataset.headers[0]);
      if (nextX === current.x && nextY === current.y) return current;
      return { ...current, x: nextX, y: nextY };
    });
  }, [dataset]);

  function loadDataset(next: Dataset) {
    setDataset(next);
    setSearch("");
    setSort(null);
    setPage(0);
    setView("table");
    setNotice(`${next.rows.length} rows loaded.`);
    setError("");
  }

  async function handleFile(file: File) {
    try {
      const text = await file.text();
      loadDataset(
        datasetFromText(text, file.name.replace(/\.[^.]+$/, "") || "Dataset"),
      );
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function setCell(rowIndex: number, columnIndex: number, value: string) {
    setDataset((current) => ({
      ...current,
      rows: current.rows.map((row, index) =>
        index === rowIndex
          ? row.map((cell, cellIndex) =>
              cellIndex === columnIndex ? value : cell,
            )
          : row,
      ),
    }));
  }

  function addRow() {
    setDataset((current) => ({
      ...current,
      rows: [...current.rows, current.headers.map(() => "")],
    }));
    setPage(Math.floor(dataset.rows.length / PAGE_SIZE));
  }

  function deleteRow(rowIndex: number) {
    setDataset((current) => ({
      ...current,
      rows: current.rows.filter((_, index) => index !== rowIndex),
    }));
  }

  function addColumn() {
    setDataset((current) => {
      const name = `column_${current.headers.length + 1}`;
      return {
        ...current,
        headers: [...current.headers, name],
        rows: current.rows.map((row) => [...row, ""]),
      };
    });
  }

  function renameColumn(index: number, name: string) {
    const previous = dataset.headers[index];
    setDataset((current) => ({
      ...current,
      headers: current.headers.map((header, headerIndex) =>
        headerIndex === index ? name : header,
      ),
    }));
    setChart((value) => ({
      ...value,
      x: value.x === previous ? name : value.x,
      y: value.y === previous ? name : value.y,
    }));
  }

  function moveColumn(index: number, direction: -1 | 1) {
    const target = index + direction;
    setDataset((current) => {
      if (target < 0 || target >= current.headers.length) return current;
      const headers = [...current.headers];
      [headers[index], headers[target]] = [headers[target], headers[index]];
      return {
        ...current,
        headers,
        rows: current.rows.map((row) => {
          const next = [...row];
          [next[index], next[target]] = [next[target], next[index]];
          return next;
        }),
      };
    });
  }

  function removeColumn(index: number) {
    const removed = dataset.headers[index];
    setDataset((current) => ({
      ...current,
      headers: current.headers.filter(
        (_, headerIndex) => headerIndex !== index,
      ),
      rows: current.rows.map((row) =>
        row.filter((_, cellIndex) => cellIndex !== index),
      ),
    }));
    setChart((current) => ({
      ...current,
      x: current.x === removed ? "" : current.x,
      y: current.y === removed ? "" : current.y,
    }));
  }

  function dedupeRows() {
    setDataset((current) => {
      const seen = new Set<string>();
      return {
        ...current,
        rows: current.rows.filter((row) => {
          const key = JSON.stringify(row);
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        }),
      };
    });
    setNotice("Duplicate rows removed.");
  }

  function removeEmptyRows() {
    setDataset((current) => ({
      ...current,
      rows: current.rows.filter((row) =>
        row.some((cell) => cell.trim() !== ""),
      ),
    }));
    setNotice("Empty rows removed.");
  }

  function sortByColumn(index: number) {
    setSort((current) =>
      current?.column === index
        ? {
            column: index,
            direction: current.direction === "asc" ? "desc" : "asc",
          }
        : { column: index, direction: "asc" },
    );
  }

  const indexedRows = useMemo(
    () => dataset.rows.map((row, index) => ({ row, index })),
    [dataset.rows],
  );

  const visibleRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    let rows = query
      ? indexedRows.filter(({ row }) =>
          row.some((cell) => cell.toLowerCase().includes(query)),
        )
      : indexedRows;
    if (sort) {
      const kind = columnKind(dataset, sort.column);
      rows = [...rows].sort((a, b) => {
        const left = a.row[sort.column] ?? "";
        const right = b.row[sort.column] ?? "";
        let result = 0;
        if (kind === "number") {
          result = (parseNumber(left) ?? 0) - (parseNumber(right) ?? 0);
        } else {
          result = left.localeCompare(right, undefined, { numeric: true });
        }
        return sort.direction === "asc" ? result : -result;
      });
    }
    return rows;
  }, [indexedRows, search, sort, dataset]);

  const pageCount = Math.max(1, Math.ceil(visibleRows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const pageRows = visibleRows.slice(
    currentPage * PAGE_SIZE,
    currentPage * PAGE_SIZE + PAGE_SIZE,
  );

  function applyGenerator() {
    const next = generateDataset(
      generator.kind,
      generator.rows,
      generator.seed,
      generator.columns,
    );
    loadDataset(next);
    setNotice(
      `Generated ${next.rows.length} deterministic rows with seed ${generator.seed}.`,
    );
  }

  function downloadSvg() {
    const svg = chartRef.current?.querySelector("svg");
    if (!svg) {
      setError("Open the chart view before exporting.");
      return;
    }
    const markup = `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(svg)}`;
    downloadBlob(
      new Blob([markup], { type: "image/svg+xml;charset=utf-8" }),
      `${slugify(dataset.name)}-${chart.type}.svg`,
    );
    setNotice("Chart exported as SVG.");
  }

  async function downloadPng() {
    const svg = chartRef.current?.querySelector("svg");
    if (!svg) {
      setError("Open the chart view before exporting.");
      return;
    }
    try {
      const markup = new XMLSerializer().serializeToString(svg);
      const blob = new Blob([markup], {
        type: "image/svg+xml;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error("Could not render chart."));
        element.src = url;
      });
      const resolved = resolveBrowserExportScale(
        exportResolution,
        760,
        440,
      );
      const canvas = document.createElement("canvas");
      canvas.width = resolved.width;
      canvas.height = resolved.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const png = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (value) =>
            value ? resolve(value) : reject(new Error("Export failed.")),
          "image/png",
        ),
      );
      downloadBlob(png, `${slugify(dataset.name)}-${chart.type}.png`);
      setNotice(
        `Chart exported at ${resolved.width}×${resolved.height}${
          resolved.reduced ? " (browser limit)" : ""
        }.`,
      );
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function chartCanvasFor(size: string) {
    const svg = chartRef.current?.querySelector("svg");
    if (!svg) throw new Error("Open the chart view before exporting.");
    const markup = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([markup], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    try {
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error("Could not render chart."));
        element.src = url;
      });
      const resolved = resolveBrowserExportScale(
        size as ExportResolution,
        760,
        440,
      );
      const canvas = document.createElement("canvas");
      canvas.width = resolved.width;
      canvas.height = resolved.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    if (selection.format === "csv") {
      exportCsv();
      return;
    }
    if (selection.format === "json") {
      exportJson();
      return;
    }
    if (selection.format === "sql") {
      exportSql();
      return;
    }
    if (selection.format === "svg") {
      if (!chartRef.current?.querySelector("svg")) {
        throw new Error("Open the chart view before exporting.");
      }
      downloadSvg();
      return;
    }
    const canvas = await chartCanvasFor(selection.size);
    const format = selection.format as CanvasExportFormat;
    const blob = await canvasToBlob(
      canvas,
      format,
      Number(selection.quality) || 0.92,
    );
    downloadBlob(
      blob,
      `${slugify(dataset.name)}-${chart.type}.${canvasExtension(format)}`,
    );
    setNotice(`Chart exported as ${format.toUpperCase()}.`);
  }

  function exportCsv() {
    const text = toCsv([dataset.headers, ...dataset.rows]);
    downloadBlob(
      new Blob([text], { type: "text/csv;charset=utf-8" }),
      `${slugify(dataset.name)}.csv`,
    );
    setNotice("CSV exported.");
  }

  function jsonText() {
    return JSON.stringify(
      dataset.rows.map((row) =>
        Object.fromEntries(
          dataset.headers.map((header, index) => [header, row[index] ?? ""]),
        ),
      ),
      null,
      2,
    );
  }

  function exportJson() {
    downloadBlob(
      new Blob([jsonText()], { type: "application/json;charset=utf-8" }),
      `${slugify(dataset.name)}.json`,
    );
    setNotice("JSON exported.");
  }

  function exportSql() {
    const table = slugify(dataset.name).replace(/-/g, "_") || "data";
    const columns = dataset.headers
      .map((header) => `"${header.replace(/"/g, '""')}"`)
      .join(", ");
    const value = (cell: string) => {
      if (cell.trim() === "") return "NULL";
      const number = parseNumber(cell);
      if (number !== null && /^-?\d+(\.\d+)?$/.test(cell.trim()))
        return cell.trim();
      return `'${cell.replace(/'/g, "''")}'`;
    };
    const sql = dataset.rows
      .map(
        (row) =>
          `INSERT INTO ${table} (${columns}) VALUES (${row
            .map(value)
            .join(", ")});`,
      )
      .join("\n");
    downloadBlob(
      new Blob([sql], { type: "application/sql;charset=utf-8" }),
      `${table}.sql`,
    );
    setNotice("SQL exported.");
  }

  async function copyJson() {
    const ok = await copyText(jsonText());
    setCopied(ok ? "json" : "");
    setNotice(ok ? "JSON copied." : "Clipboard unavailable.");
    setTimeout(() => setCopied(""), 1600);
  }

  const numericColumns = dataset.headers.filter(
    (_, index) => columnKind(dataset, index) === "number",
  );

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <div className="grid grid-cols-4 gap-1 rounded-xl border border-line bg-card p-1">
        {[
          ["columns", "Columns"],
          ["generate", "Generate"],
          ["chart", "Chart"],
          ["export", "Export"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as typeof tab)}
            className={
              "rounded-lg px-1 py-1.5 text-[9px] font-medium transition " +
              (tab === id
                ? "bg-ink text-paper"
                : "text-muted hover:bg-paper-2 hover:text-ink")
            }
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "columns" && (
        <>
          <StudioPanel eyebrow="Dataset" title="Table">
            <label className="block text-[10px] font-medium text-ink/70">
              Name
              <input
                value={dataset.name}
                onChange={(event) =>
                  setDataset((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[12px] outline-none focus:border-ink/40"
              />
            </label>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={addColumn}
                className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
              >
                <Plus className="h-3 w-3" /> Column
              </button>
              <button
                type="button"
                onClick={dedupeRows}
                className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
              >
                <Sparkles className="h-3 w-3" /> Dedupe
              </button>
              <button
                type="button"
                onClick={removeEmptyRows}
                className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
              >
                <Wand2 className="h-3 w-3" /> Empty rows
              </button>
              <button
                type="button"
                onClick={addRow}
                className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
              >
                <Plus className="h-3 w-3" /> Row
              </button>
            </div>
          </StudioPanel>

          <StudioPanel
            eyebrow="Schema"
            title={`${dataset.headers.length} columns`}
          >
            <div className="max-h-[280px] space-y-1.5 overflow-y-auto pr-0.5">
              {dataset.headers.map((header, index) => {
                const kind = columnKind(dataset, index);
                return (
                  <div
                    key={`${header}-${index}`}
                    className="rounded-lg border border-line bg-paper/40 p-1.5"
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className={
                          "h-1.5 w-1.5 shrink-0 rounded-full " +
                          (kind === "number"
                            ? "bg-brand"
                            : kind === "date"
                              ? "bg-sky-500"
                              : "bg-lime-deep")
                        }
                      />
                      <input
                        value={header}
                        onChange={(event) =>
                          renameColumn(index, event.target.value)
                        }
                        className="h-6 min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 text-[10px] outline-none hover:border-line focus:border-ink/30 focus:bg-card"
                      />
                      <span className="font-mono text-[8px] uppercase text-muted/60">
                        {kind}
                      </span>
                    </div>
                    <div className="mt-1 flex gap-1">
                      <button
                        type="button"
                        onClick={() => moveColumn(index, -1)}
                        disabled={index === 0}
                        className="rounded border border-line bg-card p-0.5 text-muted disabled:opacity-30"
                        aria-label={`Move ${header} left`}
                      >
                        <ChevronLeft className="h-2.5 w-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveColumn(index, 1)}
                        disabled={index === dataset.headers.length - 1}
                        className="rounded border border-line bg-card p-0.5 text-muted disabled:opacity-30"
                        aria-label={`Move ${header} right`}
                      >
                        <ChevronRight className="h-2.5 w-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeColumn(index)}
                        className="ml-auto rounded border border-line bg-card p-0.5 text-muted hover:text-coral"
                        aria-label={`Remove ${header}`}
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </StudioPanel>

          <StudioPanel eyebrow="Profile" title="Column stats">
            <div className="space-y-2">
              {stats
                .filter((stat) => stat.kind === "number")
                .slice(0, 8)
                .map((stat) => (
                  <div
                    key={stat.index}
                    className="rounded-lg border border-line bg-paper/40 p-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[10px] font-medium">
                        {stat.name}
                      </span>
                      <span className="font-mono text-[8px] text-muted">
                        {stat.unique} unique
                      </span>
                    </div>
                    <div className="mt-1 grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono text-[9px] text-muted">
                      <span>min {formatValue(stat.min ?? 0)}</span>
                      <span>max {formatValue(stat.max ?? 0)}</span>
                      <span>mean {formatValue(stat.mean ?? 0)}</span>
                      <span>med {formatValue(stat.median ?? 0)}</span>
                    </div>
                  </div>
                ))}
              {!stats.some((stat) => stat.kind === "number") && (
                <p className="text-[10px] text-muted">
                  No numeric columns detected yet.
                </p>
              )}
              <p className="font-mono text-[9px] text-muted/70">
                {dataset.rows.length} rows · {dataset.headers.length} columns ·{" "}
                {stats.reduce((sum, stat) => sum + stat.nulls, 0)} empty cells
              </p>
            </div>
          </StudioPanel>
        </>
      )}

      {tab === "generate" && (
        <StudioPanel
          eyebrow="Synthetic data"
          title="Generate a dataset"
          description="Create realistic, repeatable test data locally. The same seed always produces the same rows."
        >
          <label className="block text-[10px] font-medium text-ink/70">
            Template
            <select
              value={generator.kind}
              onChange={(event) =>
                setGenerator((current) => ({
                  ...current,
                  kind: event.target.value as GeneratorKind,
                }))
              }
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
            >
              {(Object.keys(GENERATOR_TEMPLATES) as GeneratorKind[]).map(
                (kind) => (
                  <option key={kind} value={kind}>
                    {GENERATOR_LABELS[kind]}
                  </option>
                ),
              )}
            </select>
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="block text-[10px] font-medium text-ink/70">
              Rows
              <input
                type="number"
                min={1}
                max={1000}
                value={generator.rows}
                onChange={(event) =>
                  setGenerator((current) => ({
                    ...current,
                    rows: Math.max(
                      1,
                      Math.min(1000, Number(event.target.value) || 1),
                    ),
                  }))
                }
                className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
              />
            </label>
            <label className="block text-[10px] font-medium text-ink/70">
              Seed
              <input
                type="number"
                value={generator.seed}
                onChange={(event) =>
                  setGenerator((current) => ({
                    ...current,
                    seed: Number(event.target.value) || 0,
                  }))
                }
                className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
              />
            </label>
          </div>
          <label className="mt-2 block text-[10px] font-medium text-ink/70">
            Custom columns
            <input
              value={generator.columns}
              onChange={(event) =>
                setGenerator((current) => ({
                  ...current,
                  columns: event.target.value,
                }))
              }
              placeholder="name, email, company, revenue"
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[11px] outline-none focus:border-ink/40"
            />
          </label>
          <p className="mt-1 text-[9px] leading-relaxed text-muted/70">
            Leave custom columns empty to use the selected template.
          </p>
          <button
            type="button"
            onClick={applyGenerator}
            className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft"
          >
            <Sparkles className="h-3 w-3 text-lime" /> Generate dataset
          </button>
          <div className="mt-3 rounded-lg border border-line bg-paper/40 p-2 text-[10px] leading-relaxed text-muted">
            Generates names, emails, companies, countries, dates, prices,
            quantities, IDs, statuses and realistic time series. No network
            request is made.
          </div>
        </StudioPanel>
      )}

      {tab === "chart" && (
        <StudioPanel eyebrow="Visualise" title="Chart">
          <div className="grid grid-cols-3 gap-1">
            {[
              ["bar", "Bar", ChartBar],
              ["line", "Line", ChartLine],
              ["area", "Area", ChartLine],
              ["pie", "Pie", ChartPie],
              ["scatter", "Scatter", ChartScatter],
              ["histogram", "Histogram", ChartBar],
            ].map(([id, label, Icon]) => {
              const ChartIcon = Icon as typeof ChartBar;
              return (
                <button
                  key={id as string}
                  type="button"
                  onClick={() =>
                    setChart((current) => ({
                      ...current,
                      type: id as ChartType,
                    }))
                  }
                  className={
                    "flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-[9px] transition " +
                    (chart.type === id
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-card text-muted hover:text-ink")
                  }
                >
                  <ChartIcon className="h-3.5 w-3.5" />
                  {label as string}
                </button>
              );
            })}
          </div>
          <label className="mt-3 block text-[10px] font-medium text-ink/70">
            Title
            <input
              value={chart.title}
              onChange={(event) =>
                setChart((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              placeholder="Optional chart title"
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[11px] outline-none focus:border-ink/40"
            />
          </label>
          {chart.type !== "histogram" && (
            <label className="mt-2 block text-[10px] font-medium text-ink/70">
              X column
              <select
                value={chart.x}
                onChange={(event) =>
                  setChart((current) => ({
                    ...current,
                    x: event.target.value,
                  }))
                }
                className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
              >
                {dataset.headers.map((header) => (
                  <option key={header} value={header}>
                    {header}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="mt-2 block text-[10px] font-medium text-ink/70">
            {chart.type === "histogram" ? "Value column" : "Y column"}
            <select
              value={chart.y}
              onChange={(event) =>
                setChart((current) => ({
                  ...current,
                  y: event.target.value,
                }))
              }
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
            >
              {(chart.type === "histogram" || chart.type === "scatter"
                ? numericColumns
                : dataset.headers
              ).map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </label>
          {(chart.type === "bar" ||
            chart.type === "line" ||
            chart.type === "area" ||
            chart.type === "pie") && (
            <label className="mt-2 block text-[10px] font-medium text-ink/70">
              Aggregate
              <select
                value={chart.aggregate}
                onChange={(event) =>
                  setChart((current) => ({
                    ...current,
                    aggregate: event.target.value as Aggregate,
                  }))
                }
                className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
              >
                <option value="sum">Sum</option>
                <option value="avg">Average</option>
                <option value="count">Count rows</option>
              </select>
            </label>
          )}
          <label className="mt-3 block text-[10px] font-medium text-ink/70">
            PNG resolution
            <select
              value={exportResolution}
              onChange={(event) =>
                setExportResolution(event.target.value as ExportResolution)
              }
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
            >
              {EXPORT_RESOLUTIONS.map((resolution) => (
                <option key={resolution.id} value={resolution.id}>
                  {resolution.label} · {resolution.detail}
                </option>
              ))}
            </select>
          </label>
          <p className="mt-1 font-mono text-[9px] text-muted">
            {resolutionSizeLabel(exportResolution, 760, 440)} PNG · SVG stays
            vector
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={downloadSvg}
              className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
            >
              <Download className="h-3 w-3" /> SVG
            </button>
            <button
              type="button"
              onClick={() => void downloadPng()}
              className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
            >
              <Download className="h-3 w-3" /> PNG
            </button>
          </div>
          <p className="mt-2 text-[9px] leading-relaxed text-muted/70">
            Charts are drawn as SVG. Open the chart view before exporting.
          </p>
        </StudioPanel>
      )}

      {tab === "export" && (
        <StudioPanel eyebrow="Output" title="Export data">
          <div className="grid gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex h-9 items-center justify-between rounded-lg border border-line bg-card px-3 text-[10px] font-medium text-muted hover:text-ink"
            >
              <span className="inline-flex items-center gap-1.5">
                <FileSpreadsheet className="h-3.5 w-3.5" /> CSV
              </span>
              <Download className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={exportJson}
              className="inline-flex h-9 items-center justify-between rounded-lg border border-line bg-card px-3 text-[10px] font-medium text-muted hover:text-ink"
            >
              <span className="inline-flex items-center gap-1.5">
                <FileJson className="h-3.5 w-3.5" /> JSON
              </span>
              <Download className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={exportSql}
              className="inline-flex h-9 items-center justify-between rounded-lg border border-line bg-card px-3 text-[10px] font-medium text-muted hover:text-ink"
            >
              <span className="inline-flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5" /> SQL inserts
              </span>
              <Download className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => void copyJson()}
              className="inline-flex h-9 items-center justify-between rounded-lg border border-line bg-card px-3 text-[10px] font-medium text-muted hover:text-ink"
            >
              <span className="inline-flex items-center gap-1.5">
                {copied === "json" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                Copy JSON
              </span>
            </button>
          </div>
          <div className="mt-3 rounded-lg border border-line bg-paper/40 p-2 text-[10px] leading-relaxed text-muted">
            {dataset.rows.length} rows × {dataset.headers.length} columns.
            Export includes the current table exactly as shown.
          </div>
        </StudioPanel>
      )}

      {(notice || error) && (
        <p
          className={`px-1 text-[10px] ${error ? "text-coral" : "text-muted"}`}
        >
          {error || notice}
        </p>
      )}
    </div>
  );

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setView("table")}
          className={
            "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium " +
            (view === "table"
              ? "bg-ink text-paper"
              : "border border-line bg-card text-muted hover:text-ink")
          }
        >
          <Table2 className="h-3 w-3" /> Table
        </button>
        <button
          type="button"
          onClick={() => setView("chart")}
          className={
            "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium " +
            (view === "chart"
              ? "bg-ink text-paper"
              : "border border-line bg-card text-muted hover:text-ink")
          }
        >
          <ChartBar className="h-3 w-3" /> Chart
        </button>
        <span className="ml-1 font-mono text-[9px] text-muted">
          {visibleRows.length}/{dataset.rows.length} rows
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(0);
          }}
          placeholder="Search rows…"
          className="h-7 w-32 rounded-md border border-line bg-card px-2 text-[10px] outline-none focus:border-ink/40 sm:w-44"
        />
        <button
          type="button"
          onClick={addRow}
          className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-card px-2 text-[10px] text-muted hover:text-ink"
        >
          <Plus className="h-3 w-3" /> Row
        </button>
      </div>
    </div>
  );

  const stage = (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      {toolbar}
      {view === "table" ? (
        <div className="flex min-h-0 flex-1 flex-col">
          {dataset.headers.length === 0 ? (
            <div className="flex flex-1 items-center justify-center p-6 text-[11px] text-muted">
              Import a CSV, JSON or TSV file to begin.
            </div>
          ) : (
            <>
              <div className="min-h-0 flex-1 overflow-auto">
                <table className="w-full min-w-max border-collapse text-left text-[10px]">
                  <thead className="sticky top-0 z-10 bg-paper/95 backdrop-blur">
                    <tr>
                      <th className="w-8 border-b border-line px-2 py-1.5 font-mono text-[8px] text-muted/50">
                        #
                      </th>
                      {dataset.headers.map((header, index) => {
                        const kind = columnKind(dataset, index);
                        const active = sort?.column === index;
                        return (
                          <th
                            key={`${header}-${index}`}
                            className="min-w-[120px] border-b border-line px-2 py-1.5 font-medium"
                          >
                            <button
                              type="button"
                              onClick={() => sortByColumn(index)}
                              className="flex w-full items-center gap-1 text-left hover:text-brand"
                            >
                              <span className="truncate">{header}</span>
                              <span className="font-mono text-[7px] uppercase text-muted/50">
                                {kind}
                              </span>
                              {active ? (
                                sort?.direction === "asc" ? (
                                  <ArrowUp className="ml-auto h-3 w-3 shrink-0" />
                                ) : (
                                  <ArrowDown className="ml-auto h-3 w-3 shrink-0" />
                                )
                              ) : (
                                <ArrowUpDown className="ml-auto h-3 w-3 shrink-0 text-muted/40" />
                              )}
                            </button>
                          </th>
                        );
                      })}
                      <th className="w-8 border-b border-line" />
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.map(({ row, index }) => (
                      <tr
                        key={index}
                        className="group border-b border-line/60 last:border-0 hover:bg-paper-2/40"
                      >
                        <td className="px-2 py-1 font-mono text-[8px] text-muted/40">
                          {index + 1}
                        </td>
                        {dataset.headers.map((_, columnIndex) => (
                          <td key={columnIndex} className="px-1 py-0.5">
                            <input
                              value={row[columnIndex] ?? ""}
                              onChange={(event) =>
                                setCell(index, columnIndex, event.target.value)
                              }
                              className="h-7 w-full min-w-[110px] rounded border border-transparent bg-transparent px-1.5 text-[10px] outline-none hover:border-line focus:border-ink/30 focus:bg-card"
                            />
                          </td>
                        ))}
                        <td className="px-1">
                          <button
                            type="button"
                            onClick={() => deleteRow(index)}
                            className="rounded p-1 text-muted/30 opacity-0 transition hover:text-coral group-hover:opacity-100"
                            aria-label={`Delete row ${index + 1}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between border-t border-line px-3 py-2">
                <span className="font-mono text-[9px] text-muted">
                  Page {currentPage + 1} of {pageCount}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPage(Math.max(0, currentPage - 1))}
                    disabled={currentPage === 0}
                    className="inline-flex h-7 items-center gap-1 rounded border border-line bg-card px-2 text-[10px] text-muted disabled:opacity-30"
                  >
                    <ChevronLeft className="h-3 w-3" /> Prev
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPage(Math.min(pageCount - 1, currentPage + 1))
                    }
                    disabled={currentPage >= pageCount - 1}
                    className="inline-flex h-7 items-center gap-1 rounded border border-line bg-card px-2 text-[10px] text-muted disabled:opacity-30"
                  >
                    Next <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-auto bg-paper-2/20 p-4">
          {chartModel ? (
            <div
              ref={chartRef}
              className="mx-auto max-w-[920px] overflow-hidden rounded-2xl border border-ink/10 bg-white p-3 shadow-[0_18px_42px_-30px_rgba(28,24,19,0.45)]"
            >
              <ChartSvg model={chartModel} config={chart} />
            </div>
          ) : (
            <div className="flex h-full min-h-[300px] items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-paper/40 p-6 text-center">
              <div>
                <ChartBar className="mx-auto h-8 w-8 text-muted/50" />
                <p className="mt-2 text-[11px] text-muted">
                  Choose a numeric value column and a category column.
                </p>
              </div>
            </div>
          )}
          <div className="mx-auto mt-3 flex max-w-[920px] flex-wrap gap-2">
            {stats
              .filter((stat) => stat.kind === "number")
              .slice(0, 4)
              .map((stat) => (
                <div
                  key={stat.index}
                  className="rounded-lg border border-line bg-card px-2.5 py-1.5"
                >
                  <p className="font-mono text-[8px] uppercase text-muted/60">
                    {stat.name}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium">
                    {formatValue(stat.mean ?? 0)}
                    <span className="ml-1 font-mono text-[8px] font-normal text-muted">
                      avg
                    </span>
                  </p>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">Data</span>
      </div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        <div className="rounded-xl border border-line bg-card p-2.5">
          <p className="truncate text-[10px] font-medium">
            {dataset.name || "Untitled dataset"}
          </p>
          <p className="mt-0.5 font-mono text-[9px] text-muted">
            {dataset.rows.length} rows · {dataset.headers.length} cols
          </p>
        </div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-1.5 text-left text-[10px] text-muted hover:text-ink"
        >
          <Upload className="h-3 w-3" /> Import file
        </button>
        <button
          type="button"
          onClick={() => {
            setPasteOpen(true);
            setPasteText("");
          }}
          className="flex w-full items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-1.5 text-left text-[10px] text-muted hover:text-ink"
        >
          <FileText className="h-3 w-3" /> Paste data
        </button>
        <button
          type="button"
          onClick={() =>
            loadDataset(datasetFromText(SAMPLE_CSV, "Sample customers"))
          }
          className="flex w-full items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-1.5 text-left text-[10px] text-muted hover:text-ink"
        >
          <Table2 className="h-3 w-3" /> Sample data
        </button>
        <button
          type="button"
          onClick={() => setTab("generate")}
          className="flex w-full items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-1.5 text-left text-[10px] text-muted hover:text-ink"
        >
          <Sparkles className="h-3 w-3" /> Generate
        </button>

        {dataset.headers.length > 0 && (
          <div className="pt-1">
            <p className="mono-label px-1 pb-1 text-[8px] text-muted/50">
              Columns
            </p>
            <div className="space-y-0.5">
              {dataset.headers.slice(0, 40).map((header, index) => {
                const kind = columnKind(dataset, index);
                return (
                  <div
                    key={`${header}-${index}`}
                    className="flex items-center gap-1.5 rounded px-1 py-0.5 text-[9px] text-muted"
                  >
                    <span
                      className={
                        "h-1.5 w-1.5 shrink-0 rounded-full " +
                        (kind === "number"
                          ? "bg-brand"
                          : kind === "date"
                            ? "bg-sky-500"
                            : "bg-lime-deep")
                      }
                    />
                    <span className="truncate">{header}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.tsv,.json,.txt,text/csv,application/json"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleFile(file);
          event.target.value = "";
        }}
      />
      <StudioShell
        label="Data studio"
        hint="Import, clean, generate and chart tabular data — locally."
        variant={variant}
        asset={{
          name: dataset.name || "Untitled dataset",
          detail: `${dataset.rows.length} rows · ${dataset.headers.length} columns`,
        }}
        exportConfig={{
          title: "Export data",
          description:
            "Choose the table format, or export the chart as an image or PDF.",
          formats: [
            { id: "csv", label: "CSV", detail: "Table" },
            { id: "json", label: "JSON", detail: "Records" },
            { id: "sql", label: "SQL", detail: "Inserts" },
            { id: "svg", label: "SVG", detail: "Vector chart" },
            { id: "png", label: "PNG", detail: "Chart image" },
            { id: "jpeg", label: "JPEG", detail: "Chart image" },
            { id: "webp", label: "WebP", detail: "Chart image" },
            { id: "pdf", label: "PDF", detail: "Chart document" },
          ],
          sizes: IMAGE_EXPORT_SIZES,
          qualities: EXPORT_QUALITIES,
          defaultFormat: "csv",
          defaultSize: "2",
          defaultQuality: "0.92",
        }}
        onExport={exportWithOptions}
        onClear={() => {
          loadDataset(datasetFromText(SAMPLE_CSV, "Sample customers"));
          setNotice("");
          setError("");
        }}
        rail={rail}
        stage={stage}
        inspector={inspector}
      />

      {pasteOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-ink/60 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-ink/10 bg-card p-4 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="mono-label text-muted">Paste data</p>
                <h2 className="mt-1 text-sm font-medium">CSV, TSV or JSON</h2>
              </div>
              <button
                type="button"
                onClick={() => setPasteOpen(false)}
                className="rounded-full border border-line bg-card p-1.5 text-muted hover:text-ink"
                aria-label="Close paste dialog"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <textarea
              value={pasteText}
              onChange={(event) => setPasteText(event.target.value)}
              rows={14}
              spellCheck={false}
              placeholder={"name,role,city\nAlex,Designer,Lisbon"}
              className="mt-3 w-full resize-y rounded-xl border border-line bg-paper/40 px-3 py-2 font-mono text-[11px] outline-none focus:border-ink/40"
            />
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="font-mono text-[9px] text-muted">
                {pasteText.split(/\r?\n/).filter(Boolean).length} lines
              </span>
              <button
                type="button"
                onClick={() => {
                  try {
                    loadDataset(datasetFromText(pasteText, "Pasted data"));
                    setPasteOpen(false);
                  } catch (err) {
                    setError((err as Error).message);
                  }
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-ink px-3 text-[10px] font-medium text-paper hover:bg-ink-soft"
              >
                <Check className="h-3 w-3 text-lime" /> Load data
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

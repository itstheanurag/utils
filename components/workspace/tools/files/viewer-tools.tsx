"use client";

import { useEffect, useMemo, useState } from "react";
import { marked } from "marked";
import {
  ChevronDown,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  Search,
  Sheet,
  Type,
} from "lucide-react";
import { FileDrop, FieldInput, RunButton, StatusLine } from "../../shared/ui";
import { downloadText, formatBytes, readFileAsText } from "@/lib/utils";
import {
  detectFileType,
  parseDelimited,
  parseXlsx,
  sniffDelimiter,
  type FileTypeMatch,
  type XlsxSheet,
} from "@/lib/ops/file-ops";
import { EmptyHint, ResultCard } from "./shared";

const delimiterOptions = [
  { value: "auto", label: "Detect automatically" },
  { value: ",", label: "Comma ," },
  { value: "\t", label: "Tab" },
  { value: ";", label: "Semicolon ;" },
  { value: "|", label: "Pipe |" },
];

export function CsvViewerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [delimiter, setDelimiter] = useState("auto");
  const [header, setHeader] = useState(true);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setText("");
    setError("");
    setQuery("");
  }, [file]);

  async function load() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const content = await readFileAsText(file);
      setText(content.replace(/^\uFEFF/, ""));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const parsed = useMemo(() => {
    if (!text) return null;
    const separator = delimiter === "auto" ? sniffDelimiter(text) : delimiter;
    return parseDelimited(text, separator);
  }, [delimiter, text]);

  const rows = useMemo(() => {
    if (!parsed) return [];
    const start = header ? 1 : 0;
    const body = parsed.slice(start);
    if (!query.trim()) return body;
    const needle = query.toLowerCase();
    return body.filter((row) =>
      row.some((cell) => cell.toLowerCase().includes(needle)),
    );
  }, [header, parsed, query]);

  const columns =
    parsed?.reduce((max, row) => Math.max(max, row.length), 0) ?? 0;
  const shown = rows.slice(0, 2000);
  const displayHeaders = header ? (parsed?.[0] ?? []) : [];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1fr)_auto] lg:items-end">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          label="Drop a CSV file"
          hint=".csv, .tsv"
          compact
        />
        <div className="grid grid-cols-2 gap-3">
          <FieldInput
            field={{
              key: "delimiter",
              label: "Delimiter",
              type: "select",
              defaultValue: "auto",
              options: delimiterOptions,
            }}
            value={delimiter}
            onChange={(value) => setDelimiter(String(value))}
          />
          <FieldInput
            field={{
              key: "header",
              label: "First row is a header",
              type: "checkbox",
              defaultValue: true,
            }}
            value={header}
            onChange={(value) => setHeader(Boolean(value))}
          />
        </div>
        <RunButton onClick={() => void load()} loading={busy} disabled={!file}>
          Open CSV
        </RunButton>
      </div>
      <StatusLine error={error} />

      {!parsed ? (
        <EmptyHint>
          <FileSpreadsheet className="mx-auto mb-2 h-5 w-5" />
          Add a CSV file to preview it as a table. Nothing is uploaded.
        </EmptyHint>
      ) : (
        <ResultCard
          title="Table"
          meta={`${rows.length.toLocaleString()} rows · ${columns.toLocaleString()} columns`}
        >
          <div className="space-y-3 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Filter rows…"
                  className="h-9 w-full rounded-lg border border-line bg-card pl-9 pr-3 text-xs outline-none placeholder:text-muted/60 focus:border-ink/40"
                />
              </div>
              <span className="font-mono text-[10px] text-muted">
                delimiter:{" "}
                {delimiter === "auto"
                  ? JSON.stringify(sniffDelimiter(text))
                  : JSON.stringify(delimiter)}
              </span>
            </div>
            <div className="max-h-[560px] overflow-auto rounded-lg border border-line">
              <table className="w-full border-collapse text-left text-[11px]">
                <thead className="sticky top-0 z-10 bg-paper">
                  <tr>
                    <th className="w-12 border-b border-line px-2 py-1.5 font-mono text-[9px] text-muted">
                      #
                    </th>
                    {Array.from({ length: columns }).map((_, index) => (
                      <th
                        key={index}
                        className="whitespace-nowrap border-b border-line px-2 py-1.5 font-medium"
                      >
                        {displayHeaders[index] || `Column ${index + 1}`}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((row, rowIndex) => (
                    <tr key={rowIndex} className="odd:bg-paper/30">
                      <td className="border-b border-line/60 px-2 py-1 font-mono text-[9px] text-muted">
                        {rowIndex + (header ? 2 : 1)}
                      </td>
                      {Array.from({ length: columns }).map((_, columnIndex) => (
                        <td
                          key={columnIndex}
                          className="max-w-[320px] truncate border-b border-line/60 px-2 py-1"
                          title={row[columnIndex] ?? ""}
                        >
                          {row[columnIndex] ?? ""}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.length > shown.length && (
              <p className="text-[11px] text-muted">
                Showing the first {shown.length.toLocaleString()} of{" "}
                {rows.length.toLocaleString()} rows. Filter to narrow the table.
              </p>
            )}
            {!rows.length && (
              <p className="text-[11px] text-muted">
                No rows match this filter.
              </p>
            )}
          </div>
        </ResultCard>
      )}
    </div>
  );
}

type JsonNodeProps = {
  value: unknown;
  name?: string;
  depth: number;
  initialOpen?: boolean;
};

function JsonNode({ value, name, depth, initialOpen }: JsonNodeProps) {
  const [open, setOpen] = useState(initialOpen ?? depth < 2);
  if (depth > 30)
    return (
      <div className="py-0.5 pl-4 font-mono text-[11px] text-muted">
        … nested output truncated
      </div>
    );

  if (value === null) return <JsonLeaf name={name} value="null" type="null" />;
  if (typeof value === "string")
    return <JsonLeaf name={name} value={value} type="string" />;
  if (typeof value === "number")
    return <JsonLeaf name={name} value={String(value)} type="number" />;
  if (typeof value === "boolean")
    return <JsonLeaf name={name} value={String(value)} type="boolean" />;

  if (Array.isArray(value)) {
    return (
      <div className="font-mono text-[11px]">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="flex items-start gap-1 text-left hover:text-ink"
        >
          {open ? (
            <ChevronDown className="mt-0.5 h-3 w-3 shrink-0 text-muted" />
          ) : (
            <ChevronRight className="mt-0.5 h-3 w-3 shrink-0 text-muted" />
          )}
          {name !== undefined && <span className="text-ink/80">{name}: </span>}
          <span className="text-muted">[{value.length}]</span>
        </button>
        {open && (
          <div className="ml-3 border-l border-line/70 pl-3">
            {value.slice(0, 500).map((item, index) => (
              <JsonNode
                key={index}
                value={item}
                name={String(index)}
                depth={depth + 1}
                initialOpen={initialOpen}
              />
            ))}
            {value.length > 500 && (
              <div className="py-0.5 text-[10px] text-muted">
                … {value.length - 500} more items
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    return (
      <div className="font-mono text-[11px]">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="flex items-start gap-1 text-left hover:text-ink"
        >
          {open ? (
            <ChevronDown className="mt-0.5 h-3 w-3 shrink-0 text-muted" />
          ) : (
            <ChevronRight className="mt-0.5 h-3 w-3 shrink-0 text-muted" />
          )}
          {name !== undefined && <span className="text-ink/80">{name}: </span>}
          <span className="text-muted">{`{${entries.length}}`}</span>
        </button>
        {open && (
          <div className="ml-3 border-l border-line/70 pl-3">
            {entries.slice(0, 500).map(([key, item]) => (
              <JsonNode
                key={key}
                value={item}
                name={key}
                depth={depth + 1}
                initialOpen={initialOpen}
              />
            ))}
            {entries.length > 500 && (
              <div className="py-0.5 text-[10px] text-muted">
                … {entries.length - 500} more keys
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return <JsonLeaf name={name} value={String(value)} type="unknown" />;
}

function JsonLeaf({
  name,
  value,
  type,
}: {
  name?: string;
  value: string;
  type: string;
}) {
  const color =
    type === "string"
      ? "text-emerald-700"
      : type === "number"
        ? "text-sky-700"
        : type === "boolean"
          ? "text-purple-700"
          : "text-coral";
  return (
    <div className="break-all py-0.5 font-mono text-[11px]">
      {name !== undefined && <span className="text-ink/80">{name}: </span>}
      <span className={color}>
        {type === "string" ? JSON.stringify(value) : value}
      </span>
    </div>
  );
}

export function JsonViewerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<unknown>(null);
  const [formatted, setFormatted] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [treeKey, setTreeKey] = useState(0);
  const [mode, setMode] = useState<"default" | "all" | "none">("default");

  useEffect(() => {
    setData(null);
    setFormatted("");
    setError("");
  }, [file]);

  async function load() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      if (file.size > 25 * 1024 * 1024)
        throw new Error(
          "This JSON file is larger than 25 MB. Open a smaller document or split it first.",
        );
      const text = await readFileAsText(file);
      const parsed = JSON.parse(text.replace(/^\uFEFF/, ""));
      setData(parsed);
      setFormatted(JSON.stringify(parsed, null, 2));
    } catch (err) {
      setData(null);
      setFormatted("");
      setError(`Invalid JSON: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  const nodeCount = useMemo(() => {
    if (data === null) return 0;
    let count = 0;
    const visit = (value: unknown) => {
      if (count > 50_000) return;
      count++;
      if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === "object")
        Object.values(value as Record<string, unknown>).forEach(visit);
    };
    visit(data);
    return count;
  }, [data]);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
      <div className="space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          accept=".json,application/json,text/plain"
          label="Drop a JSON file"
          hint=".json"
          compact
        />
        <RunButton onClick={() => void load()} loading={busy} disabled={!file}>
          Open JSON
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          The file is parsed with the browser&apos;s JSON parser. Large arrays
          and deep nesting are collapsed or truncated so the tree stays
          responsive.
        </p>
      </div>

      <ResultCard
        title="Tree"
        meta={
          data === null
            ? undefined
            : `${nodeCount.toLocaleString()} nodes · ${formatted.length.toLocaleString()} characters`
        }
      >
        {data === null ? (
          <div className="p-3">
            <EmptyHint>
              <FileText className="mx-auto mb-2 h-5 w-5" />
              Add a valid JSON file to explore its structure.
            </EmptyHint>
          </div>
        ) : (
          <div className="space-y-2 p-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode("all");
                  setTreeKey((value) => value + 1);
                }}
                className="rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30"
              >
                Expand all
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("none");
                  setTreeKey((value) => value + 1);
                }}
                className="rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30"
              >
                Collapse all
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadText(formatted, "formatted.json", "application/json")
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30"
              >
                <Download className="h-3 w-3" /> Formatted JSON
              </button>
            </div>
            <div className="max-h-[580px] overflow-auto rounded-lg border border-line bg-paper/40 p-3">
              {nodeCount > 20_000 ? (
                <p className="text-[11px] leading-relaxed text-muted">
                  This document has {nodeCount.toLocaleString()} nodes, which is
                  too many to draw as a tree comfortably. Download the formatted
                  JSON and inspect it in an editor, or filter the document
                  first.
                </p>
              ) : (
                <JsonNode
                  key={`${treeKey}-${mode}`}
                  value={data}
                  depth={0}
                  initialOpen={
                    mode === "all" ? true : mode === "none" ? false : undefined
                  }
                />
              )}
            </div>
          </div>
        )}
      </ResultCard>
    </div>
  );
}

function SheetTable({ sheet }: { sheet: XlsxSheet }) {
  const [query, setQuery] = useState("");
  const columns = sheet.rows.reduce((max, row) => Math.max(max, row.length), 0);
  const rows = useMemo(() => {
    if (!query.trim()) return sheet.rows;
    const needle = query.toLowerCase();
    return sheet.rows.filter((row) =>
      row.some((cell) => cell.toLowerCase().includes(needle)),
    );
  }, [query, sheet.rows]);
  const shown = rows.slice(0, 1000);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter cells…"
            className="h-9 w-full rounded-lg border border-line bg-card pl-9 pr-3 text-xs outline-none placeholder:text-muted/60 focus:border-ink/40"
          />
        </div>
        <span className="font-mono text-[10px] text-muted">
          {sheet.rows.length.toLocaleString()} rows · {columns} columns
        </span>
      </div>
      <div className="max-h-[520px] overflow-auto rounded-lg border border-line">
        <table className="w-full border-collapse text-left text-[11px]">
          <thead className="sticky top-0 z-10 bg-paper">
            <tr>
              <th className="w-12 border-b border-line px-2 py-1.5 font-mono text-[9px] text-muted">
                #
              </th>
              {Array.from({ length: columns }).map((_, index) => (
                <th
                  key={index}
                  className="whitespace-nowrap border-b border-line px-2 py-1.5 font-medium"
                >
                  {columnLabel(index)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, rowIndex) => (
              <tr key={rowIndex} className="odd:bg-paper/30">
                <td className="border-b border-line/60 px-2 py-1 font-mono text-[9px] text-muted">
                  {rowIndex + 1}
                </td>
                {Array.from({ length: columns }).map((_, columnIndex) => (
                  <td
                    key={columnIndex}
                    className="max-w-[300px] truncate border-b border-line/60 px-2 py-1"
                    title={row[columnIndex] ?? ""}
                  >
                    {row[columnIndex] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > shown.length && (
        <p className="text-[11px] text-muted">
          Showing the first {shown.length.toLocaleString()} matching rows.
        </p>
      )}
    </div>
  );
}

function columnLabel(index: number): string {
  let value = index + 1;
  let label = "";
  while (value > 0) {
    const remainder = (value - 1) % 26;
    label = String.fromCharCode(65 + remainder) + label;
    value = Math.floor((value - 1) / 26);
  }
  return label;
}

export function ExcelViewerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [sheets, setSheets] = useState<XlsxSheet[]>([]);
  const [active, setActive] = useState(0);
  const [truncated, setTruncated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setSheets([]);
    setActive(0);
    setTruncated(false);
    setError("");
  }, [file]);

  async function load() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const { sheets: parsed, truncated: cut } = await parseXlsx(
        await file.arrayBuffer(),
      );
      setSheets(parsed);
      setActive(0);
      setTruncated(cut);
    } catch (err) {
      setSheets([]);
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.7fr)_auto] lg:items-end">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          label="Drop an XLSX workbook"
          hint=".xlsx only"
          compact
        />
        <RunButton onClick={() => void load()} loading={busy} disabled={!file}>
          Open workbook
        </RunButton>
      </div>
      <StatusLine error={error} />

      {!sheets.length ? (
        <EmptyHint>
          <FileSpreadsheet className="mx-auto mb-2 h-5 w-5" />
          Open an .xlsx file to read its worksheets. Older .xls files are not
          supported.
        </EmptyHint>
      ) : (
        <ResultCard
          title={sheets[active]?.name ?? "Sheet"}
          meta={`${sheets.length} sheet${sheets.length === 1 ? "" : "s"}`}
        >
          <div className="space-y-3 p-3">
            <div className="flex flex-wrap gap-1.5">
              {sheets.map((sheet, index) => (
                <button
                  key={sheet.name}
                  type="button"
                  onClick={() => setActive(index)}
                  className={
                    index === active
                      ? "rounded-lg border border-ink bg-ink px-3 py-1.5 text-[11px] font-medium text-paper"
                      : "rounded-lg border border-line bg-card px-3 py-1.5 text-[11px] font-medium text-muted hover:border-ink/30 hover:text-ink"
                  }
                >
                  <Sheet className="mr-1 inline h-3 w-3" />
                  {sheet.name}
                </button>
              ))}
            </div>
            {sheets[active] && <SheetTable sheet={sheets[active]} />}
            {truncated && (
              <p className="text-[11px] text-muted">
                This workbook is large. Only the first 2,000 rows and 120
                columns were read to keep the preview responsive.
              </p>
            )}
            <p className="text-[11px] text-muted">
              Cell values are shown as stored in the workbook. Dates may appear
              as serial numbers and formulas show their last calculated value.
            </p>
          </div>
        </ResultCard>
      )}
    </div>
  );
}

function sanitizeHtml(html: string): string {
  const parser = new DOMParser();
  const document = parser.parseFromString(html, "text/html");
  for (const node of Array.from(
    document.querySelectorAll(
      "script, iframe, object, embed, link, meta, style",
    ),
  ))
    node.remove();
  for (const element of Array.from(document.querySelectorAll("*"))) {
    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim().toLowerCase();
      if (name.startsWith("on")) element.removeAttribute(attribute.name);
      if (
        (name === "href" || name === "src") &&
        (value.startsWith("javascript:") || value.startsWith("vbscript:"))
      )
        element.removeAttribute(attribute.name);
    }
    if (element.tagName === "A") {
      element.setAttribute("target", "_blank");
      element.setAttribute("rel", "noreferrer noopener");
    }
  }
  return document.body.innerHTML;
}

export function MarkdownViewerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState("");
  const [html, setHtml] = useState("");
  const [tab, setTab] = useState<"preview" | "source">("preview");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setSource("");
    setHtml("");
    setError("");
  }, [file]);

  async function load() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const text = await readFileAsText(file);
      const rendered = await marked.parse(text, { gfm: true, breaks: true });
      setSource(text);
      setHtml(sanitizeHtml(rendered));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const words = source.trim()
    ? source.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)]">
      <div className="space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          accept=".md,.markdown,.mdown,text/markdown,text/plain"
          label="Drop a Markdown file"
          hint=".md"
          compact
        />
        <RunButton onClick={() => void load()} loading={busy} disabled={!file}>
          Render Markdown
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          Markdown is rendered with marked and sanitised before display.
          Scripts, event handlers and javascript: links are removed. Remote
          images in the document will still load from their source.
        </p>
      </div>

      <ResultCard
        title="Preview"
        meta={source ? `${words.toLocaleString()} words` : undefined}
      >
        {!source ? (
          <div className="p-3">
            <EmptyHint>
              <FileText className="mx-auto mb-2 h-5 w-5" />
              Add a Markdown file to see the rendered document.
            </EmptyHint>
          </div>
        ) : (
          <div className="space-y-2 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-md border border-line p-0.5">
                {(["preview", "source"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTab(item)}
                    className={
                      tab === item
                        ? "rounded px-2.5 py-1 text-[10px] capitalize bg-ink text-paper"
                        : "rounded px-2.5 py-1 text-[10px] capitalize text-muted"
                    }
                  >
                    {item}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadText(
                    `<!doctype html><meta charset="utf-8">${html}`,
                    "document.html",
                    "text/html;charset=utf-8",
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30"
              >
                <Download className="h-3 w-3" /> HTML
              </button>
            </div>
            {tab === "preview" ? (
              <div
                className="max-h-[620px] overflow-auto rounded-lg border border-line bg-white p-5 text-[13px] leading-relaxed text-ink [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-3 [&_blockquote]:text-muted [&_code]:rounded [&_code]:bg-paper [&_code]:px-1 [&_h1]:mb-3 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:font-semibold [&_img]:max-w-full [&_li]:ml-4 [&_li]:list-disc [&_ol_li]:list-decimal [&_p]:mb-2 [&_pre]:overflow-auto [&_pre]:rounded [&_pre]:bg-paper [&_pre]:p-3 [&_table]:border-collapse [&_td]:border [&_td]:border-line [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-line [&_th]:px-2 [&_th]:py-1"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            ) : (
              <pre className="max-h-[620px] overflow-auto whitespace-pre-wrap rounded-lg border border-line bg-paper/50 p-3 font-mono text-[11px] leading-relaxed">
                {source}
              </pre>
            )}
          </div>
        )}
      </ResultCard>
    </div>
  );
}

export function FontViewerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [sample, setSample] = useState(
    "The quick brown fox jumps over the lazy dog",
  );
  const [size, setSize] = useState(48);
  const [match, setMatch] = useState<FileTypeMatch | null>(null);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(false);
    setError("");
    setMatch(null);
    if (!file) return;

    let cancelled = false;
    let face: FontFace | null = null;
    let url = "";
    async function load() {
      try {
        const head = new Uint8Array(await file!.slice(0, 4096).arrayBuffer());
        if (!cancelled) setMatch(detectFileType(head, file!.name, file!.type));
        url = URL.createObjectURL(file!);
        face = new FontFace("UtilsFontPreview", `url(${url})`);
        await face.load();
        if (cancelled) return;
        document.fonts.add(face);
        setReady(true);
      } catch {
        if (!cancelled)
          setError(
            "This font could not be loaded. Try a valid TTF, OTF, WOFF or WOFF2 file.",
          );
      }
    }
    void load();

    return () => {
      cancelled = true;
      if (face) document.fonts.delete(face);
      if (url) URL.revokeObjectURL(url);
    };
  }, [file]);

  const glyphs = Array.from({ length: 95 }, (_, index) =>
    String.fromCharCode(32 + index),
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)]">
      <div className="space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          accept=".ttf,.otf,.woff,.woff2,font/*,application/font-woff"
          label="Drop a font file"
          hint=".ttf, .otf, .woff, .woff2"
          compact
        />
        <FieldInput
          field={{
            key: "sample",
            label: "Sample text",
            type: "textarea",
            defaultValue: "The quick brown fox jumps over the lazy dog",
          }}
          value={sample}
          onChange={(value) => setSample(String(value))}
        />
        <FieldInput
          field={{
            key: "size",
            label: "Preview size",
            type: "range",
            defaultValue: 48,
            min: 14,
            max: 140,
            step: 2,
            suffix: "px",
          }}
          value={size}
          onChange={(value) => setSize(Number(value))}
        />
        <StatusLine error={error} />
        {match && (
          <p className="text-[11px] text-muted">
            {match.label} · {file ? formatBytes(file.size) : ""}
          </p>
        )}
        <p className="text-[11px] leading-relaxed text-muted">
          The font is registered with the browser&apos;s FontFace API for this
          tab only. Variable fonts display their default weight and style.
        </p>
      </div>

      <ResultCard title="Font preview">
        {!file || !ready ? (
          <div className="p-3">
            <EmptyHint>
              <Type className="mx-auto mb-2 h-5 w-5" />
              {file
                ? "Loading the font…"
                : "Add a font file to preview your own text and glyphs."}
            </EmptyHint>
          </div>
        ) : (
          <div className="space-y-4 p-3">
            <div
              className="overflow-auto rounded-lg border border-line bg-paper/40 p-4 leading-tight"
              style={{
                fontFamily: "'UtilsFontPreview', serif",
                fontSize: size,
              }}
            >
              {sample || "Type sample text to preview"}
            </div>
            <div
              className="overflow-auto rounded-lg border border-line bg-card p-4 text-2xl leading-relaxed"
              style={{ fontFamily: "'UtilsFontPreview', serif" }}
            >
              ABCDEFGHIJKLMNOPQRSTUVWXYZ
              <br />
              abcdefghijklmnopqrstuvwxyz
              <br />
              0123456789 !?&amp;@#%
            </div>
            <div className="rounded-lg border border-line bg-card p-3">
              <p className="mono-label mb-2 text-muted">ASCII glyphs</p>
              <div
                className="grid grid-cols-[repeat(auto-fill,minmax(36px,1fr))] gap-1 text-center"
                style={{ fontFamily: "'UtilsFontPreview', serif" }}
              >
                {glyphs.map((glyph, index) => (
                  <div
                    key={index}
                    className="rounded border border-line/60 bg-paper/40 py-1 text-lg"
                  >
                    {glyph === " " ? "␠" : glyph}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </ResultCard>
    </div>
  );
}

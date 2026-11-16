"use client";

import { useState } from "react";
import { FileSpreadsheet, Table2 } from "lucide-react";
import type { Tool } from "@/lib/registry";
import {
  dataFields,
  dataRowsForPreview,
  processData,
} from "@/lib/ops/data-ops";
import { defaultValues } from "@/lib/ops/forms";
import {
  FileDrop,
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
} from "../../shared/ui";
import { readFileAsText } from "@/lib/utils";

const SAMPLE_CSV = `name,role,city,joined
Alex Morgan,Designer,Lisbon,2022-03-14
Sam Reed,Engineer,Berlin,2021-08-02
Priya Patel,Researcher,Mumbai,2023-01-09
Chloe Chen,Writer,Toronto,2020-11-23`;

const SAMPLE_JSONL = `{"name":"Alex Morgan","role":"Designer","city":"Lisbon"}
{"name":"Sam Reed","role":"Engineer","city":"Berlin"}
{"name":"Priya Patel","role":"Researcher","city":"Mumbai"}`;

export function DataTool({ tool }: { tool: Tool }) {
  const fields = dataFields[tool.op] ?? [];
  const [input, setInput] = useState(
    tool.op === "jsonl-to-csv"
      ? SAMPLE_JSONL
      : tool.op.startsWith("json")
        ? `[\n  { "name": "Alex", "role": "Designer", "city": "Lisbon" },\n  { "name": "Sam", "role": "Engineer", "city": "Berlin" }\n]`
        : SAMPLE_CSV,
  );
  const [files, setFiles] = useState<File[]>([]);
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [output, setOutput] = useState("");
  const [filename, setFilename] = useState("data.csv");
  const [meta, setMeta] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadFile(next: File[]) {
    setFiles(next);
    if (next[0]) {
      setInput(await readFileAsText(next[0]));
      setOutput("");
    }
  }

  async function run() {
    setError("");
    setLoading(true);
    try {
      const result = await processData(tool.op, input, values);
      setOutput(result.text);
      setFilename(result.filename ?? "data.csv");
      setMeta(result.meta ?? "");
    } catch (err) {
      setOutput("");
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const previewRows =
    output && (filename.endsWith(".csv") || tool.op === "to-tsv")
      ? dataRowsForPreview(output, 5)
      : [];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-medium text-ink/75">
              Input data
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
        </div>

        <div className="space-y-3">
          {fields.length > 0 && (
            <div className="rounded-xl border border-line bg-paper/50 p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                {fields.map((field) => (
                  <FieldInput
                    key={field.key}
                    field={field}
                    value={values[field.key]}
                    onChange={(value) =>
                      setValues((current) => ({
                        ...current,
                        [field.key]: value,
                      }))
                    }
                  />
                ))}
              </div>
            </div>
          )}
          <RunButton onClick={() => void run()} loading={loading}>
            Convert data
          </RunButton>
          <StatusLine
            error={error}
            success={output ? "Converted locally." : undefined}
          />
          <div className="rounded-xl border border-line bg-paper/40 p-3 text-[11px] leading-relaxed text-muted">
            <p className="flex items-center gap-1.5 font-medium text-ink">
              <Table2 className="h-3.5 w-3.5" /> Handles quoted fields
            </p>
            <p className="mt-1">
              Commas, tabs and pipes are detected automatically. Download the
              result as a file or copy it straight into your app.
            </p>
          </div>
        </div>
      </div>

      <OutputPanel
        text={output}
        filename={filename}
        mime={
          filename.endsWith(".json")
            ? "application/json"
            : filename.endsWith(".jsonl")
              ? "application/x-ndjson"
              : filename.endsWith(".html")
                ? "text/html"
                : filename.endsWith(".tsv")
                  ? "text/tab-separated-values"
                  : filename.endsWith(".yaml")
                    ? "application/yaml"
                    : filename.endsWith(".xml")
                      ? "application/xml"
                      : filename.endsWith(".sql")
                        ? "application/sql"
                        : filename.endsWith(".md")
                          ? "text/markdown"
                          : "text/csv"
        }
        label="Result"
        meta={meta}
        rows={16}
        placeholder="Choose a conversion and press the button."
      />

      {previewRows.length > 1 && (
        <div className="overflow-hidden rounded-xl border border-ink/10 bg-card">
          <div className="flex items-center gap-2 border-b border-line bg-paper/60 px-3 py-2">
            <FileSpreadsheet className="h-3.5 w-3.5 text-muted" />
            <span className="mono-label text-muted">Table preview</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-paper/40">
                <tr>
                  {previewRows[0].map((cell, index) => (
                    <th
                      key={index}
                      className="border-b border-line px-3 py-2 font-medium"
                    >
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewRows.slice(1).map((row, rowIndex) => (
                  <tr
                    key={rowIndex}
                    className="border-b border-line/60 last:border-0"
                  >
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="px-3 py-2 text-muted">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

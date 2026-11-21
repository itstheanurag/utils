"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import {
  FileDrop,
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
} from "../../shared/ui";
import { downloadBlob, formatBytes, readFileAsText } from "@/lib/utils";
import {
  parseDelimited,
  parseXlsx,
  rowsFromJson,
  rowsToDelimited,
  sniffDelimiter,
  writeXlsx,
  type XlsxSheet,
} from "@/lib/ops/file-ops";
import { EmptyHint, ResultCard } from "./shared";

type SpreadsheetMode =
  "xlsx-to-csv" | "csv-to-xlsx" | "xlsx-to-json" | "json-to-xlsx";

export function SpreadsheetConvertTool({ mode }: { mode: SpreadsheetMode }) {
  const [file, setFile] = useState<File | null>(null);
  const [sheets, setSheets] = useState<XlsxSheet[]>([]);
  const [active, setActive] = useState(0);
  const [delimiter, setDelimiter] = useState("auto");
  const [header, setHeader] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    blob?: Blob;
    filename: string;
    text?: string;
  } | null>(null);

  const needsSheets = mode === "xlsx-to-csv" || mode === "xlsx-to-json";

  useEffect(() => {
    setSheets([]);
    setActive(0);
    setResult(null);
    setError("");
  }, [file, mode]);

  const sheet = sheets[active];

  const converted = useMemo(() => {
    if (!result?.text) return "";
    return result.text;
  }, [result]);

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      if (needsSheets) {
        if (!sheets.length) {
          const parsed = await parseXlsx(await file.arrayBuffer(), {
            rows: 10000,
            columns: 200,
          });
          setSheets(parsed.sheets);
          setActive(0);
          if (!parsed.sheets[0])
            throw new Error("No readable worksheet found.");
          const first = parsed.sheets[0];
          setResult(convertSheet(first));
        } else if (sheet) {
          setResult(convertSheet(sheet));
        }
        return;
      }

      if (mode === "csv-to-xlsx") {
        const content = await readFileAsText(file);
        const separator =
          delimiter === "auto" ? sniffDelimiter(content) : delimiter;
        const rows = parseDelimited(content, separator);
        const blob = await writeXlsx([
          {
            name: file.name.replace(/\.[^.]+$/, "") || "Sheet1",
            rows,
          },
        ]);
        const filename = `${file.name.replace(/\.[^.]+$/, "")}.xlsx`;
        setResult({ blob, filename });
        downloadBlob(blob, filename);
        return;
      }

      const parsed = JSON.parse(await readFileAsText(file));
      const rows = rowsFromJson(parsed);
      const blob = await writeXlsx([
        {
          name: file.name.replace(/\.[^.]+$/, "") || "Sheet1",
          rows,
        },
      ]);
      const filename = `${file.name.replace(/\.[^.]+$/, "")}.xlsx`;
      setResult({ blob, filename });
      downloadBlob(blob, filename);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function convertSheet(target: XlsxSheet) {
    if (mode === "xlsx-to-csv") {
      const separator = delimiter === "auto" ? "," : delimiter;
      const text = rowsToDelimited(target.rows, separator);
      return {
        text,
        filename: `${file?.name.replace(/\.[^.]+$/, "") || "sheet"}-${target.name}.csv`,
      };
    }
    const headerRow = header ? (target.rows[0] ?? []) : [];
    const body = header ? target.rows.slice(1) : target.rows;
    const objects = body.map((row) =>
      header && headerRow.length
        ? Object.fromEntries(
            headerRow.map((key, index) => [
              key || `Column ${index + 1}`,
              row[index] ?? "",
            ]),
          )
        : row,
    );
    return {
      text: JSON.stringify(objects, null, 2),
      filename: `${file?.name.replace(/\.[^.]+$/, "") || "sheet"}-${target.name}.json`,
    };
  }

  function runSheet() {
    if (!sheet) return;
    setError("");
    setResult(convertSheet(sheet));
  }

  const accept = needsSheets
    ? ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    : mode === "csv-to-xlsx"
      ? ".csv,text/csv,text/plain"
      : ".json,application/json,text/plain";

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
      <div className="space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          accept={accept}
          label={
            needsSheets
              ? "Drop an XLSX workbook"
              : mode === "csv-to-xlsx"
                ? "Drop a CSV file"
                : "Drop a JSON file"
          }
          hint={
            needsSheets ? ".xlsx" : mode === "csv-to-xlsx" ? ".csv" : ".json"
          }
          compact
        />

        {sheets.length > 1 && (
          <FieldInput
            field={{
              key: "sheet",
              label: "Worksheet",
              type: "select",
              defaultValue: "0",
              options: sheets.map((item, index) => ({
                value: String(index),
                label: item.name,
              })),
            }}
            value={String(active)}
            onChange={(value) => {
              setActive(Number(value));
              const next = sheets[Number(value)];
              if (next) setResult(convertSheet(next));
            }}
          />
        )}

        {(mode === "xlsx-to-csv" || mode === "csv-to-xlsx") && (
          <FieldInput
            field={{
              key: "delimiter",
              label: "CSV delimiter",
              type: "select",
              defaultValue: "auto",
              options: [
                { value: "auto", label: "Detect / comma" },
                { value: ",", label: "Comma ," },
                { value: "\t", label: "Tab" },
                { value: ";", label: "Semicolon ;" },
                { value: "|", label: "Pipe |" },
              ],
            }}
            value={delimiter}
            onChange={(value) => setDelimiter(String(value))}
          />
        )}

        {mode === "xlsx-to-json" && (
          <FieldInput
            field={{
              key: "header",
              label: "Use the first row as keys",
              type: "checkbox",
              defaultValue: true,
            }}
            value={header}
            onChange={(value) => setHeader(Boolean(value))}
          />
        )}

        <RunButton onClick={() => void run()} loading={busy} disabled={!file}>
          {needsSheets ? "Load workbook" : "Convert file"}
        </RunButton>
        {needsSheets && sheets.length > 0 && (
          <button
            type="button"
            onClick={runSheet}
            className="w-full rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium hover:border-ink/30"
          >
            Apply options to this sheet
          </button>
        )}
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          {needsSheets
            ? "The workbook is read locally. Dates may arrive as Excel serial numbers and formulas as their last calculated value."
            : "The file is parsed locally and written as a standard XLSX workbook with one worksheet. Values are stored as text to avoid automatic type changes."}
        </p>
      </div>

      {needsSheets ? (
        result?.text ? (
          <OutputPanel
            text={converted}
            filename={result.filename}
            label={mode === "xlsx-to-csv" ? "CSV output" : "JSON output"}
            rows={22}
            mime={mode === "xlsx-to-csv" ? "text/csv" : "application/json"}
            meta={
              sheet
                ? `${sheet.rows.length.toLocaleString()} rows`
                : file
                  ? formatBytes(file.size)
                  : undefined
            }
          />
        ) : (
          <EmptyHint>
            <FileSpreadsheet className="mx-auto mb-2 h-5 w-5" />
            Load a workbook to convert its first worksheet.
          </EmptyHint>
        )
      ) : result?.blob ? (
        <ResultCard title="XLSX output">
          <div className="space-y-3 p-3">
            <div className="rounded-lg border border-line bg-paper/50 px-3 py-2.5">
              <p className="truncate text-sm font-medium">{result.filename}</p>
              <p className="text-[11px] text-muted">
                {formatBytes(result.blob.size)} · Excel workbook
              </p>
            </div>
            <button
              type="button"
              onClick={() => downloadBlob(result.blob!, result.filename)}
              className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium hover:border-ink/30"
            >
              <Download className="h-3.5 w-3.5" /> Download XLSX
            </button>
          </div>
        </ResultCard>
      ) : (
        <EmptyHint>
          <FileSpreadsheet className="mx-auto mb-2 h-5 w-5" />
          {mode === "csv-to-xlsx"
            ? "Add a CSV file to create a real Excel workbook."
            : "Add a JSON file to create a real Excel workbook."}
        </EmptyHint>
      )}
    </div>
  );
}

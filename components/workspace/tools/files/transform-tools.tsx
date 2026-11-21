"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownToLine,
  Download,
  Files,
  ListRestart,
  Wand2,
} from "lucide-react";
import {
  FileDrop,
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
} from "../../shared/ui";
import {
  bytesToBase64,
  copyText,
  downloadBlob,
  downloadText,
  formatBytes,
  readFileAsArrayBuffer,
  readFileAsText,
} from "@/lib/utils";
import {
  buildRenamePlan,
  convertLineEndings,
  countLineEndings,
  dataUri,
  decodeTextBytes,
  encodeTextBytes,
  lineEndingLabel,
  targetEncodingOptions,
  textEncodingOptions,
  wrapBase64,
  type LineEnding,
  type TargetEncoding,
  type TextEncoding,
} from "@/lib/ops/file-ops";
import { EmptyHint, ResultCard } from "./shared";
import { OrderedFilePicker } from "./shared";

const units = [
  { value: "KB", label: "KB" },
  { value: "MB", label: "MB" },
];

export function FileSplitterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [size, setSize] = useState(5);
  const [unit, setUnit] = useState("MB");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    parts: Array<{ name: string; size: number }>;
  } | null>(null);

  useEffect(() => setResult(null), [file, size, unit]);

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const safeSize = Number.isFinite(size) && size > 0 ? size : 5;
      const chunk = Math.max(
        1024,
        safeSize * (unit === "MB" ? 1024 * 1024 : 1024),
      );
      const count = Math.ceil(file.size / chunk);
      if (count > 500)
        throw new Error(
          `That would create ${count.toLocaleString()} parts. Use a larger part size (500 parts maximum).`,
        );
      const extension = file.name.match(/(\.[a-z0-9]+)$/i)?.[1] ?? "";
      const stem = extension
        ? file.name.slice(0, -extension.length)
        : file.name;
      const digits = String(count).length;
      const JSZipModule = (await import("jszip")).default;
      const zip = new JSZipModule();
      const parts: Array<{ name: string; size: number }> = [];
      for (let index = 0; index < count; index++) {
        const start = index * chunk;
        const end = Math.min(file.size, start + chunk);
        const part = file.slice(start, end);
        const name = `${stem}.part-${String(index + 1).padStart(digits, "0")}${extension}`;
        zip.file(name, part);
        parts.push({ name, size: part.size });
      }
      const blob = await zip.generateAsync({ type: "blob" });
      const filename = `${stem}-parts.zip`;
      setResult({ blob, filename, parts });
      downloadBlob(blob, filename);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          label="Drop a file to split"
          hint="any file type"
          compact
        />
        <div className="grid grid-cols-2 gap-3">
          <FieldInput
            field={{
              key: "size",
              label: "Part size",
              type: "number",
              defaultValue: 5,
              min: 1,
            }}
            value={size}
            onChange={(value) => setSize(Number(value))}
          />
          <FieldInput
            field={{
              key: "unit",
              label: "Unit",
              type: "select",
              defaultValue: "MB",
              options: units,
            }}
            value={unit}
            onChange={(value) => setUnit(String(value))}
          />
        </div>
        <RunButton onClick={() => void run()} loading={busy} disabled={!file}>
          Split and download ZIP
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          Parts are byte-for-byte slices of the original file. Reassemble them
          later with File Joiner or by concatenating them in order. Files over a
          few hundred MB may be limited by device memory.
        </p>
      </div>

      <ResultCard
        title="Split parts"
        meta={result ? `${result.parts.length} parts` : undefined}
      >
        {!result ? (
          <div className="p-3">
            <EmptyHint>
              <ListRestart className="mx-auto mb-2 h-5 w-5" />
              Choose a file and part size to create numbered pieces.
            </EmptyHint>
          </div>
        ) : (
          <div className="space-y-3 p-3">
            <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-paper/50 px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {result.filename}
                </p>
                <p className="text-[11px] text-muted">
                  {formatBytes(result.blob.size)} · {result.parts.length} parts
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadBlob(result.blob, result.filename)}
                className="depth-raised inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium hover:border-ink/30"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>
            </div>
            <ul className="max-h-72 space-y-1 overflow-y-auto">
              {result.parts.map((part) => (
                <li
                  key={part.name}
                  className="flex items-center gap-2 rounded-lg border border-line/70 bg-card px-3 py-1.5 text-xs"
                >
                  <Files className="h-3.5 w-3.5 shrink-0 text-muted" />
                  <span className="min-w-0 flex-1 truncate">{part.name}</span>
                  <span className="shrink-0 font-mono text-[10px] text-muted">
                    {formatBytes(part.size)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </ResultCard>
    </div>
  );
}

export function FileJoinerTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [name, setName] = useState("joined");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
  } | null>(null);

  useEffect(() => setResult(null), [files, name]);

  const total = files.reduce((sum, file) => sum + file.size, 0);

  function run() {
    if (!files.length) return;
    setBusy(true);
    setError("");
    try {
      const blob = new Blob(files, {
        type: files[0]?.type || "application/octet-stream",
      });
      const trimmed = (name || "joined").trim();
      const filename = /\.[a-z0-9]+$/i.test(trimmed)
        ? trimmed
        : `${trimmed}.bin`;
      setResult({ blob, filename });
      downloadBlob(blob, filename);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <OrderedFilePicker
          files={files}
          onFiles={setFiles}
          label="Drop files to join"
          hint="add them in order"
        />
        <FieldInput
          field={{
            key: "name",
            label: "Output file name",
            type: "text",
            placeholder: "joined.bin",
          }}
          value={name}
          onChange={(value) => setName(String(value))}
        />
        <RunButton onClick={run} loading={busy} disabled={!files.length}>
          Join {files.length || ""} files
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          Files are concatenated byte-for-byte in the order shown. To rebuild a
          split file, add the .part-01, .part-02 pieces in order. Use the arrows
          to reorder before joining.
        </p>
      </div>

      <ResultCard title="Joined file">
        {!result ? (
          <div className="p-3">
            <EmptyHint>
              <ArrowDownToLine className="mx-auto mb-2 h-5 w-5" />
              {files.length
                ? `${files.length} files selected · ${formatBytes(total)} total`
                : "Add two or more files to combine them into one."}
            </EmptyHint>
          </div>
        ) : (
          <div className="space-y-3 p-3">
            <div className="rounded-lg border border-line bg-paper/50 px-3 py-2.5">
              <p className="truncate text-sm font-medium">{result.filename}</p>
              <p className="text-[11px] text-muted">
                {formatBytes(result.blob.size)} · {files.length} files joined
              </p>
            </div>
            <button
              type="button"
              onClick={() => downloadBlob(result.blob, result.filename)}
              className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium hover:border-ink/30"
            >
              <Download className="h-3.5 w-3.5" /> Download again
            </button>
          </div>
        )}
      </ResultCard>
    </div>
  );
}

export function BulkRenameTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [pattern, setPattern] = useState("{name}-{n}");
  const [start, setStart] = useState(1);
  const [digits, setDigits] = useState(2);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
  } | null>(null);

  const plan = useMemo(
    () =>
      buildRenamePlan(
        files.map((file) => file.name),
        pattern,
        start,
        digits,
      ),
    [digits, files, pattern, start],
  );

  useEffect(() => setResult(null), [files, pattern, start, digits]);

  async function run() {
    if (!files.length) return;
    setBusy(true);
    setError("");
    try {
      const JSZipModule = (await import("jszip")).default;
      const zip = new JSZipModule();
      files.forEach((file, index) => {
        zip.file(plan[index]?.renamed ?? file.name, file);
      });
      const blob = await zip.generateAsync({ type: "blob" });
      setResult({ blob, filename: "renamed-files.zip" });
      downloadBlob(blob, "renamed-files.zip");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <FileDrop
            files={files}
            onFiles={setFiles}
            multiple
            label="Drop files to rename"
            hint="any file type"
            compact
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <FieldInput
                field={{
                  key: "pattern",
                  label: "Name pattern",
                  type: "text",
                  placeholder: "{name}-{n}",
                  help: "Tokens: {name}, {ext}, {n}, {date}",
                }}
                value={pattern}
                onChange={(value) => setPattern(String(value))}
              />
            </div>
            <FieldInput
              field={{
                key: "start",
                label: "Start number",
                type: "number",
                defaultValue: 1,
                min: 0,
              }}
              value={start}
              onChange={(value) => setStart(Number(value))}
            />
            <FieldInput
              field={{
                key: "digits",
                label: "Digits",
                type: "number",
                defaultValue: 2,
                min: 1,
                max: 8,
              }}
              value={digits}
              onChange={(value) => setDigits(Number(value))}
            />
            <div className="flex items-end">
              <p className="rounded-lg border border-line bg-paper/50 px-3 py-2 text-[10px] leading-snug text-muted">
                Example: {plan[0]?.renamed ?? "photo-01.jpg"}
              </p>
            </div>
          </div>
          <RunButton
            onClick={() => void run()}
            loading={busy}
            disabled={!files.length}
          >
            Rename and download ZIP
          </RunButton>
          <StatusLine error={error} />
        </div>

        <ResultCard
          title="Rename preview"
          meta={files.length ? `${files.length} files` : undefined}
        >
          {!files.length ? (
            <div className="p-3">
              <EmptyHint>
                <Wand2 className="mx-auto mb-2 h-5 w-5" />
                Add files to preview new names. Nothing is renamed on disk — you
                get a ZIP with the new names.
              </EmptyHint>
            </div>
          ) : (
            <div className="max-h-[520px] space-y-1 overflow-y-auto p-3">
              {plan.map((item) => (
                <div
                  key={item.original}
                  className="rounded-lg border border-line/70 bg-card px-3 py-1.5 text-[11px]"
                >
                  <p className="truncate text-muted">{item.original}</p>
                  <p className="mt-0.5 truncate font-medium">{item.renamed}</p>
                </div>
              ))}
            </div>
          )}
        </ResultCard>
      </div>

      {result && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper/60 px-4 py-3">
          <p className="text-xs text-muted">
            {result.filename} · {formatBytes(result.blob.size)}
          </p>
          <button
            type="button"
            onClick={() => downloadBlob(result.blob, result.filename)}
            className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium hover:border-ink/30"
          >
            <Download className="h-3.5 w-3.5" /> Download again
          </button>
        </div>
      )}
    </div>
  );
}

export function FileToBase64Tool() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState("base64");
  const [wrap, setWrap] = useState("0");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setOutput("");
    setError("");
  }, [file, mode, wrap]);

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const buffer = await readFileAsArrayBuffer(file);
      const base64 = bytesToBase64(new Uint8Array(buffer));
      const value =
        mode === "data-uri"
          ? dataUri(file.type || "application/octet-stream", base64)
          : wrapBase64(base64, Number(wrap) || 0);
      setOutput(value);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
      <div className="space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          label="Drop a file to encode"
          hint="any file type"
          compact
        />
        <div className="grid grid-cols-2 gap-3">
          <FieldInput
            field={{
              key: "mode",
              label: "Output",
              type: "select",
              defaultValue: "base64",
              options: [
                { value: "base64", label: "Base64 only" },
                { value: "data-uri", label: "Data URI" },
              ],
            }}
            value={mode}
            onChange={(value) => setMode(String(value))}
          />
          <FieldInput
            field={{
              key: "wrap",
              label: "Line width",
              type: "select",
              defaultValue: "0",
              options: [
                { value: "0", label: "No wrapping" },
                { value: "76", label: "76 characters" },
                { value: "64", label: "64 characters" },
              ],
            }}
            value={wrap}
            onChange={(value) => setWrap(String(value))}
          />
        </div>
        <RunButton onClick={() => void run()} loading={busy} disabled={!file}>
          Encode file
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          Base64 makes a file about 33% larger. Encoding is done in memory, so
          very large files can hit the tab&apos;s memory limit. Use the copy
          button for CSS or API payloads.
        </p>
      </div>

      <OutputPanel
        text={output}
        filename={`${file?.name ?? "file"}.base64.txt`}
        label="Base64 output"
        rows={22}
        meta={file ? formatBytes(file.size) : undefined}
        actions={
          <button
            type="button"
            onClick={async () => {
              const ok = await copyText(output);
              setCopied(ok);
              if (ok) setTimeout(() => setCopied(false), 1500);
            }}
            disabled={!output}
            className="rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30 disabled:opacity-50"
          >
            {copied ? "Copied" : "Copy"}
          </button>
        }
      />
    </div>
  );
}

export function TextEncodingConverterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState<TextEncoding>("auto");
  const [target, setTarget] = useState<TargetEncoding>("utf-8");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    text: string;
    bytes: Uint8Array;
    detected: string;
    replacements: number;
    bom: boolean;
  } | null>(null);

  useEffect(() => setResult(null), [file, source, target]);

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const buffer = await readFileAsArrayBuffer(file);
      const decoded = decodeTextBytes(new Uint8Array(buffer), source);
      const bytes = encodeTextBytes(decoded.text, target);
      setResult({
        text: decoded.text,
        bytes,
        detected: decoded.encoding,
        replacements: decoded.replacements,
        bom: decoded.bom,
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function download() {
    if (!result || !file) return;
    const blob = new Blob([result.bytes as BlobPart], {
      type: target.startsWith("utf-16")
        ? "text/plain;charset=utf-16"
        : "text/plain;charset=utf-8",
    });
    const stem = file.name.replace(/\.[^.]+$/, "");
    const extension = file.name.match(/\.[^.]+$/)?.[0] ?? ".txt";
    downloadBlob(blob, `${stem}-${target}${extension}`);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          label="Drop a text file"
          hint=".txt, .csv, .json…"
          compact
        />
        <FieldInput
          field={{
            key: "source",
            label: "Source encoding",
            type: "select",
            defaultValue: "auto",
            options: textEncodingOptions,
          }}
          value={source}
          onChange={(value) => setSource(value as TextEncoding)}
        />
        <FieldInput
          field={{
            key: "target",
            label: "Output encoding",
            type: "select",
            defaultValue: "utf-8",
            options: targetEncodingOptions,
          }}
          value={target}
          onChange={(value) => setTarget(value as TargetEncoding)}
        />
        <RunButton onClick={() => void run()} loading={busy} disabled={!file}>
          Convert encoding
        </RunButton>
        <StatusLine
          error={error}
          success={
            result
              ? `Detected ${result.detected.toUpperCase()}${result.bom ? " (BOM found)" : ""}. ${result.replacements.toLocaleString()} unreadable character${result.replacements === 1 ? "" : "s"} replaced.`
              : undefined
          }
        />
        <p className="text-[11px] leading-relaxed text-muted">
          Browsers decode legacy encodings reliably; re-encoding is limited to
          UTF-8 and UTF-16. Auto-detect checks for a BOM, then tries strict
          UTF-8 before falling back to Windows-1252.
        </p>
      </div>

      {result ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={download}
              className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium hover:border-ink/30"
            >
              <Download className="h-3.5 w-3.5" /> Download converted file
            </button>
            <span className="font-mono text-[10px] text-muted">
              {formatBytes(result.bytes.byteLength)} ·{" "}
              {result.text.length.toLocaleString()} characters
            </span>
          </div>
          <OutputPanel
            text={result.text.slice(0, 200_000)}
            filename="preview.txt"
            label="Decoded preview"
            rows={20}
            meta={
              result.text.length > 200_000 ? "preview truncated" : undefined
            }
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => downloadText(result.text, "utf8-copy.txt")}
              className="rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30"
            >
              Download as plain UTF-8
            </button>
            <button
              type="button"
              onClick={() => {
                void copyText(result.text);
              }}
              className="rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30"
            >
              Copy text
            </button>
          </div>
        </div>
      ) : (
        <EmptyHint>
          <Files className="mx-auto mb-2 h-5 w-5" />
          Choose a file and encodings to see the decoded preview and download
          the converted copy.
        </EmptyHint>
      )}
    </div>
  );
}

export function LineEndingsTool() {
  const [file, setFile] = useState<File | null>(null);
  const [ending, setEnding] = useState<LineEnding>("lf");
  const [ensureFinal, setEnsureFinal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    text: string;
    before: ReturnType<typeof countLineEndings>;
    after: ReturnType<typeof countLineEndings>;
  } | null>(null);

  useEffect(() => setResult(null), [file, ending, ensureFinal]);

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const text = (await readFileAsText(file)).replace(/^\uFEFF/, "");
      const before = countLineEndings(text);
      const converted = convertLineEndings(text, ending, ensureFinal);
      setResult({
        text: converted,
        before,
        after: countLineEndings(converted),
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function describe(counts: ReturnType<typeof countLineEndings>): string {
    const parts = [
      counts.crlf ? `${counts.crlf.toLocaleString()} CRLF` : "",
      counts.lf ? `${counts.lf.toLocaleString()} LF` : "",
      counts.cr ? `${counts.cr.toLocaleString()} CR` : "",
    ].filter(Boolean);
    return parts.length ? parts.join(" · ") : "No line breaks";
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          label="Drop a text file"
          hint=".txt, .csv, .md…"
          compact
        />
        <FieldInput
          field={{
            key: "ending",
            label: "Target line ending",
            type: "select",
            defaultValue: "lf",
            options: [
              { value: "lf", label: "Unix — LF (\\n)" },
              { value: "crlf", label: "Windows — CRLF (\\r\\n)" },
              { value: "cr", label: "Classic Mac — CR (\\r)" },
            ],
          }}
          value={ending}
          onChange={(value) => setEnding(value as LineEnding)}
        />
        <FieldInput
          field={{
            key: "final",
            label: "Ensure a final newline",
            type: "checkbox",
            defaultValue: false,
          }}
          value={ensureFinal}
          onChange={(value) => setEnsureFinal(Boolean(value))}
        />
        <RunButton onClick={() => void run()} loading={busy} disabled={!file}>
          Convert line endings
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          Mixed endings are normalised to the target style. Use CRLF for Windows
          Notepad compatibility and LF for Git, Unix and most code editors.
        </p>
      </div>

      {result ? (
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg border border-line bg-paper/50 px-3 py-2">
              <p className="mono-label text-muted">Before</p>
              <p className="mt-1 text-sm">{describe(result.before)}</p>
            </div>
            <div className="rounded-lg border border-line bg-paper/50 px-3 py-2">
              <p className="mono-label text-muted">After</p>
              <p className="mt-1 text-sm">{describe(result.after)}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadText(
                  result.text,
                  `${file?.name.replace(/\.[^.]+$/, "") ?? "file"}-${ending}.txt`,
                  "text/plain;charset=utf-8",
                )
              }
              className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium hover:border-ink/30"
            >
              <Download className="h-3.5 w-3.5" /> Download as{" "}
              {lineEndingLabel(ending)}
            </button>
            <span className="font-mono text-[10px] text-muted">
              {result.after.total.toLocaleString()} line breaks
            </span>
          </div>
          <OutputPanel
            text={result.text.slice(0, 200_000)}
            filename="preview.txt"
            label="Converted preview"
            rows={18}
            meta={
              result.text.length > 200_000 ? "preview truncated" : undefined
            }
          />
        </div>
      ) : (
        <EmptyHint>
          <Files className="mx-auto mb-2 h-5 w-5" />
          Add a text file to count its current endings and download a normalised
          copy.
        </EmptyHint>
      )}
    </div>
  );
}

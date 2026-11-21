"use client";

import { useEffect, useState } from "react";
import { Download, FolderOpen, Package } from "lucide-react";
import type JSZip from "jszip";
import { FileDrop, FieldInput, RunButton, StatusLine } from "../../shared/ui";
import { downloadBlob, formatBytes, readFileAsArrayBuffer } from "@/lib/utils";
import { guessMimeFromName } from "@/lib/ops/file-ops";
import {
  createTar,
  gunzipBytes,
  gzipBytes,
  readTarBytes,
} from "@/lib/ops/archive-ops";
import { EmptyHint, ResultCard } from "./shared";

type ZipEntry = {
  name: string;
  directory: boolean;
  size: number;
  entry: JSZip.JSZipObject;
};

const levels = [
  { value: "6", label: "Balanced (default)" },
  { value: "1", label: "Fastest" },
  { value: "9", label: "Smallest file" },
];

export function CreateZipTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [name, setName] = useState("archive");
  const [level, setLevel] = useState("6");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    entries: Array<{ name: string; size: number }>;
  } | null>(null);

  useEffect(() => setResult(null), [files]);

  async function run() {
    if (!files.length) return;
    setBusy(true);
    setError("");
    try {
      const JSZipModule = (await import("jszip")).default;
      const zip = new JSZipModule();
      const used = new Set<string>();
      const entries: Array<{ name: string; size: number }> = [];
      for (const file of files) {
        let entryName = file.name || "file";
        let counter = 2;
        while (used.has(entryName.toLowerCase())) {
          const dot = entryName.lastIndexOf(".");
          entryName =
            dot > 0
              ? `${entryName.slice(0, dot)}-${counter}${entryName.slice(dot)}`
              : `${entryName}-${counter}`;
          counter++;
        }
        used.add(entryName.toLowerCase());
        zip.file(entryName, file);
        entries.push({ name: entryName, size: file.size });
      }
      const blob = await zip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: Number(level) || 6 },
      });
      const filename = `${(name || "archive").replace(/\.zip$/i, "")}.zip`;
      setResult({ blob, filename, entries });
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
          files={files}
          onFiles={setFiles}
          multiple
          label="Drop files to bundle"
          hint="any file type"
          compact
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <FieldInput
            field={{
              key: "name",
              label: "Archive name",
              type: "text",
              placeholder: "archive",
            }}
            value={name}
            onChange={(value) => setName(String(value))}
          />
          <FieldInput
            field={{
              key: "level",
              label: "Compression",
              type: "select",
              options: levels,
            }}
            value={level}
            onChange={(value) => setLevel(String(value))}
          />
        </div>
        <RunButton
          onClick={() => void run()}
          loading={busy}
          disabled={!files.length}
        >
          Create ZIP
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          Files are zipped in memory with the DEFLATE algorithm. The archive is
          built on this device and never uploaded. Already-compressed files such
          as JPEGs and videos will not shrink much.
        </p>
      </div>

      <ResultCard
        title="Archive contents"
        meta={result ? `${result.entries.length} files` : undefined}
      >
        {!result ? (
          <div className="p-3">
            <EmptyHint>
              Add files, choose a name and create a ZIP to see the contents
              here.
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
                  {formatBytes(result.blob.size)} · {result.entries.length}{" "}
                  files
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
              {result.entries.map((entry) => (
                <li
                  key={entry.name}
                  className="flex items-center gap-2 rounded-lg border border-line/70 bg-card px-3 py-1.5 text-xs"
                >
                  <Package className="h-3.5 w-3.5 shrink-0 text-muted" />
                  <span className="min-w-0 flex-1 truncate">{entry.name}</span>
                  <span className="shrink-0 font-mono text-[10px] text-muted">
                    {formatBytes(entry.size)}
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

export function ExtractZipTool() {
  const [file, setFile] = useState<File | null>(null);
  const [entries, setEntries] = useState<ZipEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    setEntries([]);
    setError("");
  }, [file]);

  async function load() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const JSZipModule = (await import("jszip")).default;
      const zip = await JSZipModule.loadAsync(file);
      const next: ZipEntry[] = [];
      zip.forEach((path, entry) => {
        const data = entry as JSZip.JSZipObject & {
          _data?: { uncompressedSize?: number };
        };
        next.push({
          name: path,
          directory: entry.dir,
          size: data._data?.uncompressedSize ?? 0,
          entry,
        });
      });
      next.sort((a, b) => a.name.localeCompare(b.name));
      setEntries(next);
      if (!next.length) setError("The archive is empty.");
    } catch (err) {
      setEntries([]);
      setError(
        (err as Error).message ||
          "This file could not be opened. Encrypted ZIP archives are not supported.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function download(entry: ZipEntry) {
    setDownloading(entry.name);
    setError("");
    try {
      const blob = await entry.entry.async("blob");
      const typed = new Blob([blob], {
        type: guessMimeFromName(entry.name),
      });
      const base = entry.name.split("/").filter(Boolean).pop() ?? "file";
      downloadBlob(typed, base);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setDownloading(null);
    }
  }

  const files = entries.filter((entry) => !entry.directory);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          accept=".zip,application/zip,application/x-zip-compressed"
          label="Drop a ZIP archive"
          hint=".zip"
          compact
        />
        <RunButton onClick={() => void load()} loading={busy} disabled={!file}>
          Read archive
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          The archive is read locally with JSZip. Entry names are shown exactly
          as stored; downloads use the file name only, without folder paths.
          Password-protected ZIPs are not supported.
        </p>
      </div>

      <ResultCard
        title="Files in archive"
        meta={entries.length ? `${files.length} files` : undefined}
      >
        {!entries.length ? (
          <div className="p-3">
            <EmptyHint>
              <FolderOpen className="mx-auto mb-2 h-5 w-5" />
              Open a ZIP archive to list and download its files.
            </EmptyHint>
          </div>
        ) : (
          <ul className="max-h-[520px] space-y-1 overflow-y-auto p-3">
            {entries.map((entry) =>
              entry.directory ? (
                <li
                  key={entry.name}
                  className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-muted"
                >
                  <FolderOpen className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{entry.name}</span>
                </li>
              ) : (
                <li
                  key={entry.name}
                  className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-1.5 text-xs"
                >
                  <Package className="h-3.5 w-3.5 shrink-0 text-muted" />
                  <span className="min-w-0 flex-1 truncate">{entry.name}</span>
                  {entry.size > 0 && (
                    <span className="shrink-0 font-mono text-[10px] text-muted">
                      {formatBytes(entry.size)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => void download(entry)}
                    disabled={downloading === entry.name}
                    className="shrink-0 rounded p-1 text-muted hover:text-ink disabled:opacity-40"
                    aria-label={`Download ${entry.name}`}
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </li>
              ),
            )}
          </ul>
        )}
      </ResultCard>
    </div>
  );
}

export function CreateTarTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [name, setName] = useState("archive");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
  } | null>(null);

  useEffect(() => setResult(null), [files]);

  async function run() {
    if (!files.length) return;
    setBusy(true);
    setError("");
    try {
      const entries = await Promise.all(
        files.map(async (file) => ({
          name: file.name,
          data: new Uint8Array(await file.arrayBuffer()),
        })),
      );
      const bytes = createTar(entries);
      const blob = new Blob([bytes as BlobPart], {
        type: "application/x-tar",
      });
      const filename = `${(name || "archive").replace(/\.tar$/i, "")}.tar`;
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
        <FileDrop
          files={files}
          onFiles={setFiles}
          multiple
          label="Drop files to bundle as TAR"
          hint="any file type"
          compact
        />
        <FieldInput
          field={{
            key: "name",
            label: "Archive name",
            type: "text",
            placeholder: "archive",
          }}
          value={name}
          onChange={(value) => setName(String(value))}
        />
        <RunButton
          onClick={() => void run()}
          loading={busy}
          disabled={!files.length}
        >
          Create TAR
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          TAR stores files without compression. Use GZIP Compress afterwards, or
          create a ZIP if you want compression in one step. Long names are
          stored with the ustar prefix field.
        </p>
      </div>

      <ResultCard title="TAR contents">
        {!result ? (
          <div className="p-3">
            <EmptyHint>
              <Package className="mx-auto mb-2 h-5 w-5" />
              Add files, name the archive and download a .tar.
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
                  {formatBytes(result.blob.size)} · {files.length} files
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
              {files.map((file) => (
                <li
                  key={file.name}
                  className="flex items-center gap-2 rounded-lg border border-line/70 bg-card px-3 py-1.5 text-xs"
                >
                  <Package className="h-3.5 w-3.5 shrink-0 text-muted" />
                  <span className="min-w-0 flex-1 truncate">{file.name}</span>
                  <span className="shrink-0 font-mono text-[10px] text-muted">
                    {formatBytes(file.size)}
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

type TarEntryView = { name: string; size: number; data: Uint8Array };

export function ExtractTarTool() {
  const [file, setFile] = useState<File | null>(null);
  const [entries, setEntries] = useState<TarEntryView[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setEntries([]);
    setError("");
  }, [file]);

  async function load() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const parsed = await readTarBytes(bytes);
      setEntries(
        parsed.map((entry) => ({ ...entry, size: entry.data.length })),
      );
      if (!parsed.length)
        setError("No readable files were found in this archive.");
    } catch (err) {
      setEntries([]);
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
          accept=".tar,.tar.gz,.tgz,application/x-tar,application/gzip"
          label="Drop a TAR or TAR.GZ"
          hint=".tar, .tar.gz"
          compact
        />
        <RunButton onClick={() => void load()} loading={busy} disabled={!file}>
          Read archive
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          Basic ustar archives and gzipped TAR files are supported. PAX extended
          attributes are ignored; file contents are preserved.
        </p>
      </div>

      <ResultCard
        title="Files in archive"
        meta={entries.length ? `${entries.length} files` : undefined}
      >
        {!entries.length ? (
          <div className="p-3">
            <EmptyHint>
              <FolderOpen className="mx-auto mb-2 h-5 w-5" />
              Open a TAR archive to list and download its files.
            </EmptyHint>
          </div>
        ) : (
          <ul className="max-h-[520px] space-y-1 overflow-y-auto p-3">
            {entries.map((entry) => (
              <li
                key={entry.name}
                className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-1.5 text-xs"
              >
                <Package className="h-3.5 w-3.5 shrink-0 text-muted" />
                <span className="min-w-0 flex-1 truncate">{entry.name}</span>
                <span className="shrink-0 font-mono text-[10px] text-muted">
                  {formatBytes(entry.size)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([entry.data as BlobPart], {
                      type: guessMimeFromName(entry.name),
                    });
                    downloadBlob(
                      blob,
                      entry.name.split("/").filter(Boolean).pop() ?? "file",
                    );
                  }}
                  className="shrink-0 rounded p-1 text-muted hover:text-ink"
                  aria-label={`Download ${entry.name}`}
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </ResultCard>
    </div>
  );
}

export function GzipTool({ mode }: { mode: "compress" | "decompress" }) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    input: number;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    setError("");
  }, [file, mode]);

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const source = new Uint8Array(await readFileAsArrayBuffer(file));
      if (mode === "compress") {
        const bytes = await gzipBytes(source);
        const blob = new Blob([bytes as BlobPart], {
          type: "application/gzip",
        });
        const filename = `${file.name.replace(/\.gz$/i, "")}.gz`;
        setResult({ blob, filename, input: file.size });
        downloadBlob(blob, filename);
      } else {
        const bytes = await gunzipBytes(source);
        const filename =
          file.name.replace(/\.(gz|gzip)$/i, "") || "decompressed";
        const blob = new Blob([bytes as BlobPart], {
          type: guessMimeFromName(filename),
        });
        setResult({ blob, filename, input: file.size });
        downloadBlob(blob, filename);
      }
    } catch (err) {
      setError(
        (err as Error).message ||
          "This file could not be processed. A .gz file must contain valid gzip data.",
      );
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
          accept={mode === "decompress" ? ".gz,application/gzip" : "*/*"}
          label={
            mode === "compress"
              ? "Drop a file to compress"
              : "Drop a .gz file to decompress"
          }
          compact
        />
        <RunButton onClick={() => void run()} loading={busy} disabled={!file}>
          {mode === "compress" ? "Compress with gzip" : "Decompress gzip"}
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          GZIP is a stream format with no file list: it stores one file at a
          time. Compression uses the browser&apos;s native CompressionStream
          API.
        </p>
      </div>

      <ResultCard title="GZIP result">
        {!result ? (
          <div className="p-3">
            <EmptyHint>
              <Download className="mx-auto mb-2 h-5 w-5" />
              {mode === "compress"
                ? "Choose a file to create a .gz copy."
                : "Choose a .gz file to restore the original bytes."}
            </EmptyHint>
          </div>
        ) : (
          <div className="space-y-3 p-3">
            <div className="rounded-lg border border-line bg-paper/50 px-3 py-2.5">
              <p className="truncate text-sm font-medium">{result.filename}</p>
              <p className="text-[11px] text-muted">
                {formatBytes(result.input)} → {formatBytes(result.blob.size)}
                {mode === "compress" && result.input > 0
                  ? ` · ${Math.max(0, 100 - (result.blob.size / result.input) * 100).toFixed(0)}% smaller`
                  : ""}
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

export function ArchiveConvertTool({
  direction,
}: {
  direction: "zip-to-tar" | "tar-to-zip";
}) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    count: number;
  } | null>(null);

  useEffect(() => setResult(null), [file]);

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const JSZipModule = (await import("jszip")).default;
      if (direction === "zip-to-tar") {
        const zip = await JSZipModule.loadAsync(file);
        const entries: Array<{ name: string; data: Uint8Array }> = [];
        const files = Object.values(zip.files).filter((entry) => !entry.dir);
        for (const entry of files) {
          entries.push({
            name: entry.name,
            data: await entry.async("uint8array"),
          });
        }
        if (!entries.length) throw new Error("The ZIP archive is empty.");
        const bytes = createTar(entries);
        const blob = new Blob([bytes as BlobPart], {
          type: "application/x-tar",
        });
        const filename = `${file.name.replace(/\.zip$/i, "")}.tar`;
        setResult({ blob, filename, count: entries.length });
        downloadBlob(blob, filename);
      } else {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const entries = await readTarBytes(bytes);
        if (!entries.length) throw new Error("The TAR archive is empty.");
        const zip = new JSZipModule();
        for (const entry of entries) zip.file(entry.name, entry.data);
        const blob = await zip.generateAsync({ type: "blob" });
        const filename = `${file.name.replace(/\.(tar\.gz|tgz|tar)$/i, "")}.zip`;
        setResult({ blob, filename, count: entries.length });
        downloadBlob(blob, filename);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const from = direction === "zip-to-tar" ? "ZIP" : "TAR";
  const to = direction === "zip-to-tar" ? "TAR" : "ZIP";

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          accept={
            direction === "zip-to-tar"
              ? ".zip,application/zip"
              : ".tar,.tar.gz,.tgz,application/x-tar,application/gzip"
          }
          label={`Drop a ${from} archive`}
          compact
        />
        <RunButton onClick={() => void run()} loading={busy} disabled={!file}>
          Convert {from} to {to}
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          The archive is unpacked and rebuilt in the new format. File contents
          are preserved; permissions and timestamps are not.
        </p>
      </div>

      <ResultCard title={`${to} result`}>
        {!result ? (
          <div className="p-3">
            <EmptyHint>
              <Package className="mx-auto mb-2 h-5 w-5" />
              Add a {from} archive to repackage it as {to}.
            </EmptyHint>
          </div>
        ) : (
          <div className="space-y-3 p-3">
            <div className="rounded-lg border border-line bg-paper/50 px-3 py-2.5">
              <p className="truncate text-sm font-medium">{result.filename}</p>
              <p className="text-[11px] text-muted">
                {formatBytes(result.blob.size)} · {result.count} files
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

"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Download, FileSearch, ScanLine } from "lucide-react";
import { FileDrop, FieldInput, RunButton, StatusLine } from "../../shared/ui";
import {
  copyText,
  downloadText,
  formatBytes,
  readFileAsArrayBuffer,
  readFileAsText,
} from "@/lib/utils";
import {
  countLineEndings,
  detectFileType,
  extensionOf,
  hexDump,
  isProbablyText,
  type FileTypeMatch,
} from "@/lib/ops/file-ops";
import { EmptyHint, ResultCard, StatGrid } from "./shared";

export function FileTypeDetectorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [match, setMatch] = useState<FileTypeMatch | null>(null);
  const [mismatch, setMismatch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMatch(null);
    setMismatch("");
    setError("");
  }, [file]);

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const head = new Uint8Array(await file.slice(0, 64 * 1024).arrayBuffer());
      const detected = detectFileType(head, file.name, file.type);
      setMatch(detected);
      if (!detected) {
        setMismatch("");
        return;
      }
      const extension = extensionOf(file.name);
      const expected = new Set(
        detected.extension
          .split("/")
          .flatMap((item) => item.split(","))
          .map((item) => item.trim().toLowerCase())
          .filter(Boolean),
      );
      if (
        extension &&
        !expected.has(extension) &&
        !(extension === "jpeg" && expected.has("jpg")) &&
        !(extension === "tif" && expected.has("tiff"))
      ) {
        setMismatch(
          `The .${extension} extension does not match the detected ${detected.label.toLowerCase()}. The bytes usually tell the truth.`,
        );
      }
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
          label="Drop a file to inspect"
          hint="any file type"
          compact
        />
        <RunButton onClick={() => void run()} loading={busy} disabled={!file}>
          Detect file type
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          Detection reads the first 64 KB and compares magic bytes, container
          signatures and text patterns. A file extension is only a hint — a .jpg
          that is really a ZIP will be reported as a ZIP.
        </p>
      </div>

      <ResultCard title="Detected type" meta={match?.confidence}>
        {!match ? (
          <div className="p-3">
            <EmptyHint>
              <ScanLine className="mx-auto mb-2 h-5 w-5" />
              Add a file to see its real format, MIME type and confidence.
            </EmptyHint>
          </div>
        ) : (
          <div className="space-y-3 p-3">
            <div className="rounded-lg border border-line bg-paper/50 px-3 py-3">
              <p className="text-base font-medium">{match.label}</p>
              <p className="mt-1 font-mono text-[11px] text-muted">
                {match.mime}
              </p>
              {match.note && (
                <p className="mt-2 text-[11px] leading-relaxed text-muted">
                  {match.note}
                </p>
              )}
            </div>
            <StatGrid
              items={[
                { label: "File name", value: file?.name ?? "—" },
                { label: "Detected extension", value: `.${match.extension}` },
                { label: "Family", value: match.category },
                {
                  label: "Declared by browser",
                  value: file?.type || "unknown",
                  mono: true,
                },
              ]}
            />
            {mismatch && (
              <p className="rounded-lg border border-coral/30 bg-coral/10 px-3 py-2 text-[11px] leading-relaxed">
                {mismatch}
              </p>
            )}
          </div>
        )}
      </ResultCard>
    </div>
  );
}

function formatDate(value: number): string {
  if (!value) return "Unknown";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function FileInfoTool() {
  const [file, setFile] = useState<File | null>(null);
  const [report, setReport] = useState<{
    hash: string;
    match: FileTypeMatch | null;
    text: boolean;
    lines: number;
    words: number;
    ending: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setReport(null);
    setError("");
  }, [file]);

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const buffer = await readFileAsArrayBuffer(file);
      const bytes = new Uint8Array(buffer);
      const head = bytes.subarray(0, Math.min(bytes.length, 64 * 1024));
      const match = detectFileType(head, file.name, file.type);
      const text = isProbablyText(head);
      let lines = 0;
      let words = 0;
      let ending = "—";
      if (text && file.size <= 8 * 1024 * 1024) {
        const content = await readFileAsText(file);
        lines = content ? content.split(/\r\n|\r|\n/).length : 0;
        words = content.trim()
          ? content.trim().split(/\s+/).filter(Boolean).length
          : 0;
        const counts = countLineEndings(content);
        const kinds = [
          counts.crlf ? `${counts.crlf.toLocaleString()} CRLF` : "",
          counts.lf ? `${counts.lf.toLocaleString()} LF` : "",
          counts.cr ? `${counts.cr.toLocaleString()} CR` : "",
        ].filter(Boolean);
        ending = kinds.length ? kinds.join(" · ") : "No line breaks";
      }
      const digest = await crypto.subtle.digest("SHA-256", buffer);
      const hash = Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
      setReport({ hash, match, text, lines, words, ending });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const rows =
    report && file
      ? [
          { label: "File name", value: file.name },
          {
            label: "Size",
            value: `${formatBytes(file.size)} (${file.size.toLocaleString()} bytes)`,
          },
          {
            label: "Browser MIME type",
            value: file.type || "unknown",
            mono: true,
          },
          {
            label: "Detected type",
            value: report.match?.label ?? "Unknown binary",
          },
          { label: "Content", value: report.text ? "Text-like" : "Binary" },
          {
            label: "Modified",
            value: formatDate(file.lastModified),
          },
          ...(report.text
            ? [
                { label: "Lines", value: report.lines.toLocaleString() },
                { label: "Words", value: report.words.toLocaleString() },
                { label: "Line endings", value: report.ending },
              ]
            : []),
          { label: "SHA-256", value: report.hash, mono: true },
        ]
      : [];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          label="Drop a file for details"
          hint="any file type"
          compact
        />
        <RunButton onClick={() => void run()} loading={busy} disabled={!file}>
          Read file info
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          Filename, size, detected format and a SHA-256 digest are generated
          locally. Text statistics are skipped above 8 MB to keep the tab
          responsive. The hash matches tools like sha256sum for the same file.
        </p>
      </div>

      <ResultCard title="File report">
        {!report ? (
          <div className="p-3">
            <EmptyHint>
              <FileSearch className="mx-auto mb-2 h-5 w-5" />
              Choose a file to see metadata, detected format and checksum.
            </EmptyHint>
          </div>
        ) : (
          <div className="space-y-3 p-3">
            <StatGrid items={rows} />
            <button
              type="button"
              onClick={async () => {
                const ok = await copyText(report.hash);
                setCopied(ok);
                if (ok) setTimeout(() => setCopied(false), 1500);
              }}
              className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30"
            >
              <Copy className="h-3 w-3" />
              {copied ? "Hash copied" : "Copy SHA-256"}
            </button>
          </div>
        )}
      </ResultCard>
    </div>
  );
}

const PAGE_SIZE = 4096;

export function HexViewerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [offset, setOffset] = useState(0);
  const [jump, setJump] = useState("0");
  const [bytesPerRow, setBytesPerRow] = useState(16);
  const [dump, setDump] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    async (target: File, start: number) => {
      setBusy(true);
      setError("");
      try {
        const safeStart = Math.max(
          0,
          Math.min(start, Math.max(0, target.size - 1)),
        );
        const buffer = await target
          .slice(safeStart, safeStart + PAGE_SIZE)
          .arrayBuffer();
        const bytes = new Uint8Array(buffer);
        setDump(hexDump(bytes, safeStart, bytesPerRow));
        setOffset(safeStart);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setBusy(false);
      }
    },
    [bytesPerRow],
  );

  useEffect(() => {
    if (!file) {
      setDump("");
      setOffset(0);
      return;
    }
    void load(file, 0);
  }, [file, load]);

  function go(direction: -1 | 1) {
    if (!file) return;
    void load(file, offset + direction * PAGE_SIZE);
  }

  function jumpTo() {
    if (!file) return;
    const clean = jump.trim().replace(/^0x/i, "");
    const value = Number.parseInt(clean, 16);
    if (!Number.isFinite(value)) {
      setError("Enter a hexadecimal offset, for example 1a00.");
      return;
    }
    void load(file, value);
  }

  const end = Math.min(offset + PAGE_SIZE, file?.size ?? 0);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
      <div className="space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          label="Drop a file to view bytes"
          hint="any file type"
          compact
        />
        <div className="grid grid-cols-2 gap-3">
          <FieldInput
            field={{
              key: "jump",
              label: "Jump to offset (hex)",
              type: "text",
              placeholder: "0000",
            }}
            value={jump}
            onChange={(value) => setJump(String(value))}
          />
          <FieldInput
            field={{
              key: "row",
              label: "Bytes per row",
              type: "select",
              defaultValue: 16,
              options: [
                { value: "8", label: "8 bytes" },
                { value: "16", label: "16 bytes" },
                { value: "32", label: "32 bytes" },
              ],
            }}
            value={String(bytesPerRow)}
            onChange={(value) => setBytesPerRow(Number(value))}
          />
        </div>
        <RunButton onClick={jumpTo} disabled={!file}>
          Go to offset
        </RunButton>
        <StatusLine error={error} loading={busy} />
        <p className="text-[11px] leading-relaxed text-muted">
          The viewer loads 4 KB at a time, so it opens large files without
          reading everything into memory. Values on the left are hexadecimal;
          the right column shows printable ASCII.
        </p>
      </div>

      <ResultCard
        title="Hex dump"
        meta={
          file
            ? `0x${offset.toString(16)} – 0x${end.toString(16)} of ${formatBytes(file.size)}`
            : undefined
        }
      >
        <div className="space-y-2 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => go(-1)}
              disabled={!file || offset === 0 || busy}
              className="rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              disabled={
                !file || offset + PAGE_SIZE >= (file?.size ?? 0) || busy
              }
              className="rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30 disabled:opacity-40"
            >
              Next
            </button>
            <button
              type="button"
              onClick={() => void copyText(dump)}
              disabled={!dump}
              className="rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30 disabled:opacity-40"
            >
              Copy page
            </button>
            <button
              type="button"
              onClick={() =>
                downloadText(dump, `${file?.name ?? "file"}-hex.txt`)
              }
              disabled={!dump}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30 disabled:opacity-40"
            >
              <Download className="h-3 w-3" /> Download page
            </button>
          </div>
          <pre className="max-h-[560px] overflow-auto rounded-lg border border-line bg-paper/50 p-3 font-mono text-[11px] leading-relaxed">
            {dump ||
              (file ? "No bytes in this range." : "Add a file to begin.")}
          </pre>
        </div>
      </ResultCard>
    </div>
  );
}

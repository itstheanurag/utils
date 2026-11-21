"use client";

import { useEffect, useState } from "react";
import TurndownService from "turndown";
import { Download, FileText } from "lucide-react";
import { FileDrop, OutputPanel, RunButton, StatusLine } from "../../shared/ui";
import { downloadBlob, formatBytes } from "@/lib/utils";
import { docxToHtml, docxToText, textToDocx } from "@/lib/ops/docx-ops";
import { EmptyHint, ResultCard } from "./shared";

type DocxMode = "html" | "text" | "markdown";

export function DocxConvertTool({ mode }: { mode: DocxMode }) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [output, setOutput] = useState("");
  const [notes, setNotes] = useState<string[]>([]);

  useEffect(() => {
    setOutput("");
    setNotes([]);
    setError("");
  }, [file]);

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      if (mode === "html") {
        const result = await docxToHtml(file);
        setOutput(result.value);
        setNotes(result.messages.map((message) => message.message).slice(0, 4));
      } else if (mode === "text") {
        const result = await docxToText(file);
        setOutput(result.value);
        setNotes(result.messages.map((message) => message.message).slice(0, 4));
      } else {
        const result = await docxToHtml(file);
        const turndown = new TurndownService({
          headingStyle: "atx",
          bulletListMarker: "-",
          codeBlockStyle: "fenced",
        });
        setOutput(turndown.turndown(result.value));
        setNotes(result.messages.map((message) => message.message).slice(0, 4));
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const ext = mode === "html" ? "html" : mode === "markdown" ? "md" : "txt";
  const label =
    mode === "html"
      ? "HTML output"
      : mode === "markdown"
        ? "Markdown output"
        : "Plain text output";

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
      <div className="space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => setFile(next[0] ?? null)}
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          label="Drop a DOCX document"
          hint=".docx only"
          compact
        />
        <RunButton onClick={() => void run()} loading={busy} disabled={!file}>
          Extract{" "}
          {mode === "html" ? "HTML" : mode === "markdown" ? "Markdown" : "text"}
        </RunButton>
        <StatusLine error={error} />
        {notes.length > 0 && (
          <div className="space-y-1 rounded-lg border border-line bg-paper/50 px-3 py-2 text-[11px] leading-relaxed text-muted">
            <p className="font-medium text-ink">Conversion notes</p>
            {notes.map((note, index) => (
              <p key={index}>{note}</p>
            ))}
          </div>
        )}
        <p className="text-[11px] leading-relaxed text-muted">
          DOCX files are ZIP packages of XML. The document is parsed with
          Mammoth in this tab; images and complex layout are simplified.
          Headings, lists, bold and links survive best in HTML and Markdown.
        </p>
      </div>

      {output ? (
        <OutputPanel
          text={output}
          filename={`document.${ext}`}
          mime={
            mode === "html"
              ? "text/html;charset=utf-8"
              : mode === "markdown"
                ? "text/markdown;charset=utf-8"
                : "text/plain;charset=utf-8"
          }
          label={label}
          rows={22}
          previewHtml={mode === "html"}
          meta={file ? formatBytes(file.size) : undefined}
        />
      ) : (
        <EmptyHint>
          <FileText className="mx-auto mb-2 h-5 w-5" />
          Choose a .docx file to extract its content.
        </EmptyHint>
      )}
    </div>
  );
}

const SAMPLE_MARKDOWN = `# Project notes

A short document created in the browser.

## What happened

- Reviewed the brief
- Agreed the scope
- Set a delivery date

The next step is to **draft the outline** and share it with the team.`;

export function TextToDocxTool({ mode }: { mode: "text" | "markdown" }) {
  const [source, setSource] = useState(
    mode === "markdown"
      ? SAMPLE_MARKDOWN
      : "Project notes\n\nA short document created in the browser.\n\n- Reviewed the brief\n- Agreed the scope\n- Set a delivery date",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ blob: Blob; filename: string } | null>(
    null,
  );

  useEffect(() => setResult(null), [source, mode]);

  async function run() {
    if (!source.trim()) {
      setError("Add some text first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const blob = await textToDocx(source, mode);
      const filename =
        mode === "markdown" ? "document-from-markdown.docx" : "document.docx";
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
      <div className="space-y-3">
        <label className="text-[11px] font-medium text-ink/75">
          {mode === "markdown" ? "Markdown source" : "Plain text"}
        </label>
        <textarea
          value={source}
          onChange={(event) => setSource(event.target.value)}
          rows={16}
          className="w-full resize-y rounded-xl border border-line bg-card px-4 py-3 font-mono text-[12px] leading-relaxed outline-none focus:border-ink/40"
        />
        <p className="font-mono text-[10px] text-muted">
          {source.length.toLocaleString()} characters
        </p>
        <RunButton onClick={() => void run()} loading={busy}>
          Create DOCX
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          {mode === "markdown"
            ? "Markdown headings, bullets and inline emphasis are converted into Word paragraphs. Images, tables and raw HTML are not embedded."
            : "Each line becomes a paragraph in the Word document. Blank lines become spacing. The file opens in Word, Pages and Google Docs."}
        </p>
      </div>

      <ResultCard title="Word document">
        {!result ? (
          <div className="p-3">
            <EmptyHint>
              <FileText className="mx-auto mb-2 h-5 w-5" />
              Add your content and create a .docx file.
            </EmptyHint>
          </div>
        ) : (
          <div className="space-y-3 p-3">
            <div className="rounded-lg border border-line bg-paper/50 px-3 py-2.5">
              <p className="truncate text-sm font-medium">{result.filename}</p>
              <p className="text-[11px] text-muted">
                {formatBytes(result.blob.size)} · ready to open in Word
              </p>
            </div>
            <button
              type="button"
              onClick={() => downloadBlob(result.blob, result.filename)}
              className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium hover:border-ink/30"
            >
              <Download className="h-3.5 w-3.5" /> Download DOCX
            </button>
          </div>
        )}
      </ResultCard>
    </div>
  );
}

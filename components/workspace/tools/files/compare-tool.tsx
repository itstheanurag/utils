"use client";

import { useEffect, useMemo, useState } from "react";
import { diffLines } from "diff";
import { Columns2, Download } from "lucide-react";
import { FileDrop, FieldInput, RunButton, StatusLine } from "../../shared/ui";
import { downloadText, formatBytes, readFileAsText } from "@/lib/utils";
import { EmptyHint, ResultCard } from "./shared";

function normalize(
  value: string,
  ignoreWhitespace: boolean,
  ignoreCase: boolean,
) {
  let next = value.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  if (ignoreWhitespace)
    next = next
      .split("\n")
      .map((line) => line.replace(/[ \t]+/g, " ").trim())
      .join("\n");
  if (ignoreCase) next = next.toLowerCase();
  return next;
}

export function CompareFilesTool() {
  const [left, setLeft] = useState<File | null>(null);
  const [right, setRight] = useState<File | null>(null);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [texts, setTexts] = useState<{ left: string; right: string } | null>(
    null,
  );

  useEffect(() => {
    setTexts(null);
    setError("");
  }, [left, right]);

  async function run() {
    if (!left || !right) return;
    setBusy(true);
    setError("");
    try {
      const [a, b] = await Promise.all([
        readFileAsText(left),
        readFileAsText(right),
      ]);
      if (a.length > 20 * 1024 * 1024 || b.length > 20 * 1024 * 1024)
        throw new Error(
          "These files are too large to diff comfortably. Split them first.",
        );
      setTexts({ left: a, right: b });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const diff = useMemo(() => {
    if (!texts) return null;
    const a = normalize(texts.left, ignoreWhitespace, ignoreCase);
    const b = normalize(texts.right, ignoreWhitespace, ignoreCase);
    const parts = diffLines(a, b);
    let added = 0;
    let removed = 0;
    const lines: Array<{
      kind: "same" | "added" | "removed";
      text: string;
    }> = [];
    for (const part of parts) {
      const body = part.value.split("\n");
      if (body[body.length - 1] === "") body.pop();
      const kind = part.added ? "added" : part.removed ? "removed" : "same";
      if (part.added) added += body.length;
      if (part.removed) removed += body.length;
      for (const line of body) lines.push({ kind, text: line });
    }
    return { lines, added, removed };
  }, [ignoreCase, ignoreWhitespace, texts]);

  const unified = useMemo(() => {
    if (!diff) return "";
    return diff.lines
      .map(
        (line) =>
          `${line.kind === "added" ? "+" : line.kind === "removed" ? "-" : " "} ${line.text}`,
      )
      .join("\n");
  }, [diff]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <p className="mono-label text-muted">Original file</p>
          <FileDrop
            files={left ? [left] : []}
            onFiles={(next) => setLeft(next[0] ?? null)}
            label="Drop the original"
            hint="text file"
            compact
          />
        </div>
        <div className="space-y-2">
          <p className="mono-label text-muted">Changed file</p>
          <FileDrop
            files={right ? [right] : []}
            onFiles={(next) => setRight(next[0] ?? null)}
            label="Drop the changed copy"
            hint="text file"
            compact
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <FieldInput
          field={{
            key: "whitespace",
            label: "Ignore whitespace differences",
            type: "checkbox",
            defaultValue: false,
          }}
          value={ignoreWhitespace}
          onChange={(value) => setIgnoreWhitespace(Boolean(value))}
        />
        <FieldInput
          field={{
            key: "case",
            label: "Ignore letter case",
            type: "checkbox",
            defaultValue: false,
          }}
          value={ignoreCase}
          onChange={(value) => setIgnoreCase(Boolean(value))}
        />
      </div>

      <RunButton
        onClick={() => void run()}
        loading={busy}
        disabled={!left || !right}
      >
        Compare files
      </RunButton>
      <StatusLine error={error} />

      {!diff ? (
        <EmptyHint>
          <Columns2 className="mx-auto mb-2 h-5 w-5" />
          Add two text files. The comparison is line-based and runs locally.
        </EmptyHint>
      ) : (
        <ResultCard
          title="Differences"
          meta={`${diff.added} added · ${diff.removed} removed`}
        >
          <div className="space-y-3 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-muted">
                {left?.name} ({formatBytes(left?.size ?? 0)}) vs {right?.name} (
                {formatBytes(right?.size ?? 0)})
              </p>
              <button
                type="button"
                onClick={() => downloadText(unified, "diff.txt")}
                className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30"
              >
                <Download className="h-3 w-3" /> Download diff
              </button>
            </div>
            <div className="max-h-[560px] overflow-auto rounded-lg border border-line bg-card">
              {diff.lines.map((line, index) => (
                <div
                  key={index}
                  className={
                    line.kind === "added"
                      ? "flex gap-3 border-b border-line/40 bg-lime/25 px-3 py-0.5 font-mono text-[11px]"
                      : line.kind === "removed"
                        ? "flex gap-3 border-b border-line/40 bg-coral/20 px-3 py-0.5 font-mono text-[11px]"
                        : "flex gap-3 border-b border-line/40 px-3 py-0.5 font-mono text-[11px] text-muted"
                  }
                >
                  <span className="w-4 shrink-0 select-none">
                    {line.kind === "added"
                      ? "+"
                      : line.kind === "removed"
                        ? "-"
                        : " "}
                  </span>
                  <span className="whitespace-pre-wrap break-all">
                    {line.text || " "}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-muted">
              {diff.added === 0 && diff.removed === 0
                ? "The files are identical with the current options."
                : "Green lines exist only in the changed file; red lines only in the original."}
            </p>
          </div>
        </ResultCard>
      )}
    </div>
  );
}

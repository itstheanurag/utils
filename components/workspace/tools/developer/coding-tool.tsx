"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Code2,
  Copy,
  Download,
  FileUp,
  Play,
  RotateCcw,
  X,
  Check,
  Loader2,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import { runTextOp, type TextOptions } from "@/lib/ops/text-ops";
import { fieldsForOptions, defaultValues } from "@/lib/ops/forms";
import { generate, generatorFields } from "@/lib/ops/generator-ops";
import {
  codeToolSample,
  codeToolLanguage,
  codeToolFilename,
} from "@/lib/ops/code-tool-presets";
import { copyText, downloadText } from "@/lib/utils";
import { FieldInput } from "../../shared/ui";
import { ThemedSelect } from "../../shared/themed-select";
import { CodePane } from "./code-pane";

export function CodingTool({ tool }: { tool: Tool }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState(() => codeToolSample(tool.op));
  const [second, setSecond] = useState(
    tool.op === "json-diff"
      ? '{"name":"utils","active":false,"items":[]}'
      : 'const version = 2;\nconst tools = ["editor", "preview", "export"];',
  );
  const fields =
    tool.op === "uuid" ? generatorFields.uuid : fieldsForOptions(tool.op);
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pattern, setPattern] = useState("\\b[A-Z][a-z]+\\b");
  const [flags, setFlags] = useState("g");
  const [algorithm, setAlgorithm] = useState("SHA-256");
  const dialog = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  const backdrop = useRef(false);
  const isDiff = tool.op === "diff" || tool.op === "json-diff";
  const manual = tool.op === "regex" || tool.op === "uuid";
  const [mobileTab, setMobileTab] = useState<"source" | "result">("source");

  useEffect(() => {
    if (!open) return;
    setBusy(false);
    const node = dialog.current;
    node?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      request.current++;
      node?.close();
      document.body.style.overflow = overflow;
      launcher.current?.focus();
    };
  }, [open]);

  const run = useCallback(async () => {
    const id = ++request.current;
    setBusy(true);
    setError("");
    setCopied(false);
    try {
      let result = "";
      if (tool.op === "uuid") result = (await generate("uuid", values)).text;
      else if (tool.op === "hash") {
        const hash = await crypto.subtle.digest(
          algorithm,
          new TextEncoder().encode(input),
        );
        result = Array.from(new Uint8Array(hash), (byte) =>
          byte.toString(16).padStart(2, "0"),
        ).join("");
      } else if (tool.op === "regex") {
        const expression = new RegExp(
          pattern,
          flags.includes("g") ? flags : `${flags}g`,
        );
        const matches = [...input.matchAll(expression)];
        result = matches.length
          ? matches
              .map(
                (match, i) =>
                  `Match ${i + 1}: ${JSON.stringify(match[0])}\nIndex: ${match.index}\nGroups: ${
                    match
                      .slice(1)
                      .map((group, j) => `$${j + 1} = ${group ?? "—"}`)
                      .join(", ") || "none"
                  }`,
              )
              .join("\n\n") + `\n\nTotal matches: ${matches.length}`
          : "No matches found.";
      } else if (input.trim())
        result = await runTextOp(tool.op, input, {
          ...values,
          second,
        } as TextOptions);
      if (id === request.current) setOutput(result);
    } catch (err) {
      if (id === request.current) {
        setError((err as Error).message);
        setOutput("");
      }
    } finally {
      if (id === request.current) setBusy(false);
    }
  }, [tool.op, input, second, values, algorithm, pattern, flags]);

  useEffect(() => {
    if (!open || manual) return;
    setBusy(true);
    const timer = window.setTimeout(() => void run(), 300);
    return () => {
      window.clearTimeout(timer);
      request.current++;
    };
  }, [open, manual, run]);

  function reset() {
    setInput(codeToolSample(tool.op));
    setOutput("");
    setError("");
    setCopied(false);
    setMobileTab("source");
  }
  async function loadFile(file?: File) {
    if (!file) return;
    if (file.size > 1_000_000) {
      setError("Choose a text file smaller than 1 MB.");
      return;
    }
    try {
      setInput(await file.text());
      setError("");
    } catch {
      setError("Could not read that file. Paste the source text instead.");
    }
  }
  async function copy() {
    const ok = await copyText(output);
    setCopied(ok);
    if (!ok)
      setError("Clipboard unavailable. Select and copy the result directly.");
  }
  return (
    <>
      <button
        ref={launcher}
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-medium text-paper hover:bg-ink-soft"
      >
        <Code2 className="h-4 w-4 text-lime" />
        Open {tool.name}
      </button>
      {open &&
        createPortal(
          <dialog
            ref={dialog}
            className="coding-dialog"
            aria-labelledby={`coding-title-${tool.slug}`}
            onCancel={(event) => {
              event.preventDefault();
              setOpen(false);
            }}
            onPointerDown={(event) => {
              const r = event.currentTarget.getBoundingClientRect();
              backdrop.current =
                event.target === event.currentTarget &&
                (event.clientX < r.left ||
                  event.clientX > r.right ||
                  event.clientY < r.top ||
                  event.clientY > r.bottom);
            }}
            onPointerUp={(event) => {
              if (backdrop.current && event.target === event.currentTarget)
                setOpen(false);
              backdrop.current = false;
            }}
          >
            <div className="coding-modal">
              <header className="coding-header">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-paper-2">
                    <Code2 className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h2
                      id={`coding-title-${tool.slug}`}
                      className="truncate text-sm font-semibold"
                    >
                      {tool.name}
                    </h2>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {manual
                        ? "Run when you’re ready"
                        : "Results update as you type"}{" "}
                      · runs locally
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close coding editor"
                  onClick={() => setOpen(false)}
                  className="coding-icon-button"
                >
                  <X className="h-5 w-5" />
                </button>
              </header>
              <div className="coding-body">
                <div className="coding-actions">
                  <div className="flex flex-wrap gap-2">
                    {tool.op !== "uuid" && (
                      <>
                        <input
                          ref={fileInput}
                          type="file"
                          accept="text/*,.json,.js,.ts,.css,.html,.xml,.yaml,.yml,.sql,.csv"
                          className="hidden"
                          onChange={(event) => {
                            void loadFile(event.target.files?.[0]);
                            event.target.value = "";
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => fileInput.current?.click()}
                        >
                          <FileUp className="h-3.5 w-3.5" />
                          Load file
                        </button>
                        <button type="button" onClick={reset}>
                          <RotateCcw className="h-3.5 w-3.5" />
                          Example
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setInput("");
                            setOutput("");
                            setError("");
                          }}
                        >
                          Clear
                        </button>
                      </>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={!output || busy}
                      onClick={() => void copy()}
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copied ? "Copied" : "Copy result"}
                    </button>
                    <button
                      type="button"
                      disabled={!output || busy}
                      onClick={() =>
                        downloadText(
                          output,
                          codeToolFilename(tool.op, tool.slug),
                        )
                      }
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </div>
                </div>
                {(fields.length > 0 ||
                  tool.op === "regex" ||
                  tool.op === "hash") && (
                  <div className="coding-settings">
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
                    {tool.op === "hash" && (
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-medium text-muted">
                          Algorithm
                        </span>
                        <ThemedSelect
                          ariaLabel="Hash algorithm"
                          value={algorithm}
                          onChange={setAlgorithm}
                          options={["SHA-1", "SHA-256", "SHA-512"].map(
                            (value) => ({ value, label: value }),
                          )}
                        />
                      </div>
                    )}
                    {tool.op === "regex" && (
                      <>
                        <label className="space-y-1.5 text-xs font-medium">
                          <span>Pattern</span>
                          <input
                            aria-label="Regular expression"
                            value={pattern}
                            onChange={(event) => setPattern(event.target.value)}
                            className="coding-setting-input font-mono"
                          />
                        </label>
                        <label className="space-y-1.5 text-xs font-medium">
                          <span>Flags</span>
                          <input
                            aria-label="Regex flags"
                            value={flags}
                            onChange={(event) => setFlags(event.target.value)}
                            className="coding-setting-input font-mono"
                          />
                        </label>
                      </>
                    )}
                  </div>
                )}
                {tool.op !== "uuid" && (
                  <div className="coding-mobile-tabs">
                    {(["source", "result"] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        aria-pressed={mobileTab === tab}
                        onClick={() => setMobileTab(tab)}
                      >
                        {tab === "source" ? "Source" : "Result"}
                      </button>
                    ))}
                  </div>
                )}
                <div
                  className={`coding-editors ${tool.op === "uuid" ? "coding-single-editor" : ""}`}
                >
                  {tool.op !== "uuid" && (
                    <div
                      className={`coding-editor-column ${mobileTab !== "source" ? "coding-mobile-hidden" : ""}`}
                    >
                      <CodePane
                        label={isDiff ? "Original" : "Source"}
                        value={input}
                        onChange={setInput}
                        language={codeToolLanguage(tool.op)}
                        placeholder="Paste your source here…"
                      />
                      {isDiff && (
                        <CodePane
                          label="Changed"
                          value={second}
                          onChange={setSecond}
                          language={
                            tool.op === "json-diff" ? "json" : undefined
                          }
                          placeholder="Paste the changed version…"
                        />
                      )}
                    </div>
                  )}
                  <div
                    className={`coding-editor-column ${mobileTab !== "result" && tool.op !== "uuid" ? "coding-mobile-hidden" : ""}`}
                  >
                    <CodePane
                      label={isDiff ? "Difference" : "Result"}
                      value={output}
                      readOnly
                      language={codeToolLanguage(tool.op, true)}
                      placeholder={
                        manual
                          ? "Run the tool to see your result."
                          : "Your result will appear here as you type."
                      }
                    />
                  </div>
                </div>
                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-coral/20 bg-coral/5 px-4 py-3 text-xs leading-relaxed text-ink"
                  >
                    {error}
                  </div>
                )}
                {tool.op === "jwt-decode" && (
                  <p className="text-xs text-muted">
                    Decoding displays the token’s contents. Its signature is not
                    verified.
                  </p>
                )}
              </div>
              <footer className="coding-footer">
                <span
                  role="status"
                  className="flex items-center gap-2 text-xs text-muted"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Processing…
                    </>
                  ) : error ? (
                    "Check your input"
                  ) : output ? (
                    <>
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                      Result ready
                    </>
                  ) : (
                    "Ready for your input"
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void run();
                    if (manual) setMobileTab("result");
                  }}
                  disabled={busy}
                  className="coding-run"
                >
                  <Play className="h-3.5 w-3.5" />
                  {tool.op === "uuid"
                    ? "Generate UUIDs"
                    : tool.op === "regex"
                      ? "Test expression"
                      : isDiff
                        ? "Compare"
                        : "Run again"}
                </button>
              </footer>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}

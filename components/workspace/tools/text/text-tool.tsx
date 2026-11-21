"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Download, Eraser, Play, RotateCcw } from "lucide-react";
import type { Tool } from "@/lib/registry";
import {
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
} from "../../shared/ui";
import {
  defaultValues,
  fieldsForForm,
  fieldsForOptions,
} from "@/lib/ops/forms";
import { runTextOp, type TextOptions } from "@/lib/ops/text-ops";
import { downloadBlob, downloadText } from "@/lib/utils";

const SAMPLE_PARAGRAPH = `A good tool should feel like a clear desk: everything you need is within reach, and nothing else is competing for attention.

That is the idea behind utils. Instead of sending your files to a server, the work happens right here in your browser — fast, private and predictable. Open a tool, use it, and get back to the rest of your day.`;

const SAMPLE_JSON = `{
  "name": "utils",
  "version": 1,
  "private": true,
  "tools": 600,
  "categories": ["image", "pdf", "video", "data"],
  "author": {
    "name": "Alex Morgan",
    "email": "alex@example.com"
  }
}`;

const SAMPLE_MARKDOWN = `# A quieter toolbox

Good tools should get out of the way. **utils** is a collection of small utilities that run entirely in your browser.

## Why local-first?

- No uploads
- No accounts
- No waiting for a server

> The fastest tool is the one already open in your tab.

Try it with your next image, PDF or JSON file.`;

function sampleFor(tool: Tool): string {
  const { op, category } = tool;
  if (op === "svg-optimize")
    return `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
  <!-- a small mark -->
  <metadata>Generator: example</metadata>
  <sodipodi:namedview id="base" pagecolor="#ffffff" />
  <rect x="10.123456" y="10.98765" width="100" height="100" rx="20.5" fill="#c2410c" />
  <circle cx="60.000001" cy="60.000001" r="24.5555" fill="#fbf8f3" />
  <g></g>
</svg>`;
  if (
    op.startsWith("json") ||
    category === "json" ||
    op.startsWith("query-to-json") ||
    op === "yaml-to-json"
  )
    return SAMPLE_JSON;
  if (op === "html-to-markdown")
    return `<h1>Hello</h1><p>This is a <strong>simple</strong> document with a <a href="https://utils.sbs">link</a>.</p>`;
  if (
    op === "markdown-to-html" ||
    op === "markdown-to-pdf" ||
    op === "outline" ||
    op === "headings"
  )
    return SAMPLE_MARKDOWN;
  if (
    op.includes("css") ||
    op === "flexbox" ||
    op === "grid" ||
    op === "button-css" ||
    op === "pattern" ||
    op === "filter" ||
    op === "breakpoints" ||
    op === "z-index" ||
    op === "css-reset"
  )
    return `.card {\n  display: flex;\n  gap: 16px;\n  padding: 24px;\n  background: #f4f1e8;\n  border-radius: 16px;\n}`;
  if (op.includes("js") || op === "curl-to-fetch")
    return `// Fetch some data\nasync function load() {\n  const response = await fetch("/api/tools");\n  const data = await response.json();\n  return data;\n}`;
  if (op.includes("html") && op !== "html-to-markdown")
    return `<section class="intro">\n  <h1>Hello, world</h1>\n  <p>This is a <strong>small</strong> HTML document.</p>\n</section>`;
  if (op.includes("sql"))
    return `select users.id, users.name, count(orders.id) as order_count from users left join orders on orders.user_id = users.id where users.active = true group by users.id, users.name order by order_count desc limit 20;`;
  if (op.includes("url") && op !== "url-parse")
    return "https://utils.sbs/search?q=browser tools&page=2";
  if (op === "url-parse")
    return "https://utils.sbs/tools?q=image&sort=popular#results";
  if (op === "jwt-decode")
    return "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFsaWNlIiwiYWRtaW4iOnRydWUsImlhdCI6MTcwMDAwMDAwMH0.signature";
  if (
    op.includes("base64") ||
    op.includes("hex") ||
    op.includes("binary") ||
    op.includes("ascii") ||
    op.includes("morse") ||
    op.includes("rot13") ||
    op.includes("caesar") ||
    op.includes("base32") ||
    op === "quoted-printable"
  )
    return "Hello, world! 👋";
  if (op.startsWith("limit-") || category === "social")
    return "Small tools, carefully made. The best workflows are the ones that stay out of your way — no accounts, no uploads, no waiting. What would you add?";
  if (
    op.includes("meta") ||
    op.includes("seo") ||
    op.includes("keyword") ||
    op === "headings" ||
    op === "title-check" ||
    op === "description-check" ||
    op.includes("schema") ||
    op.includes("sitemap") ||
    op.includes("robots")
  )
    return SAMPLE_PARAGRAPH;
  if (op === "toml-to-json")
    return `title = "utils"\nversion = 1\n\n[owner]\nname = "Alex Morgan"\nactive = true\ntags = ["browser", "tools"]\n`;
  if (op === "diff") return "";
  if (category === "writing" || category === "docs" || category === "text")
    return SAMPLE_PARAGRAPH;
  if (category === "security") return "Correct horse battery staple";
  return "";
}

function autoRunSafe(op: string): boolean {
  return ![
    "find-replace",
    "replace",
    "diff",
    "json-diff",
    "merge",
    "markdown-to-pdf",
    "text-to-pdf",
    "signature",
    "invoice",
    "business-quote",
    "receipt",
    "purchase-order",
    "payment-reminder",
    "proposal",
    "cover-letter",
    "resume",
    "meeting",
    "notepad",
    "sitemap",
    "faq-schema",
    "schema",
    "hreflang",
    "utm",
    "viewport",
    "flexbox",
    "grid",
    "button-css",
    "pattern",
    "breakpoints",
    "filter",
    "clamp",
    "px-rem",
    "rem-px",
    "aspect-ratio",
    "base",
    "roman",
    "fraction-decimal",
    "convert-length",
    "convert-weight",
    "convert-temperature",
    "convert-area",
    "convert-volume",
    "convert-speed",
    "convert-time",
    "convert-data",
    "convert-pressure",
    "convert-energy",
    "convert-angle",
    "convert-fuel",
    "convert-cooking",
    "convert-bytes",
    "convert-frequency",
    "convert-power",
    "convert-force",
    "convert-torque",
  ].includes(op);
}

export function TextTool({ tool }: { tool: Tool }) {
  const schema = fieldsForForm(tool.op);
  const optionFields = fieldsForOptions(tool.op);
  const isForm = Boolean(schema);
  const isDiff = tool.op === "diff" || tool.op === "json-diff";
  const isMerge = tool.op === "merge";
  const isPdf = tool.op === "markdown-to-pdf" || tool.op === "text-to-pdf";

  const [input, setInput] = useState(sampleFor(tool));
  const [second, setSecond] = useState("");
  const [third, setThird] = useState("");
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => ({
    ...defaultValues(optionFields),
    ...(schema ? defaultValues(schema.fields) : {}),
  }));
  const [content, setContent] = useState(
    tool.op === "svg-optimize" ? sampleFor(tool) : "",
  );
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [notepadReady, setNotepadReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (tool.op !== "notepad") return;
    const saved = localStorage.getItem("utils:notepad");
    if (saved) setInput(saved);
    setNotepadReady(true);
  }, [tool.op]);

  useEffect(() => {
    if (tool.op === "notepad" && notepadReady)
      localStorage.setItem("utils:notepad", input);
  }, [input, tool.op, notepadReady]);

  const execute = useCallback(async () => {
    setError("");
    setPdfBlob(null);
    if (tool.op === "notepad") {
      setOutput(input);
      return;
    }
    if (isPdf) {
      if (!input.trim()) {
        setError("Add some text first.");
        return;
      }
      setLoading(true);
      try {
        const { textToPdf } = await import("@/lib/ops/pdf-ops");
        const plain =
          tool.op === "markdown-to-pdf"
            ? input
                .replace(/```[\s\S]*?```/g, (block) =>
                  block.replace(/```[a-z]*\n?/gi, ""),
                )
                .replace(/^#{1,6}\s+/gm, "")
                .replace(/^[-*+]\s+/gm, "• ")
                .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
                .replace(/[*_`>]/g, "")
            : input;
        const blob = await textToPdf(plain);
        setPdfBlob(blob);
        setOutput(input);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
      return;
    }
    const payload = isForm ? content : input;
    if (!payload.trim() && !isForm) {
      setOutput("");
      return;
    }
    if (isDiff && !second.trim()) {
      setOutput("");
      return;
    }
    if (isMerge && !second.trim() && !third.trim()) {
      setOutput("");
      return;
    }
    try {
      const result = await runTextOp(tool.op, payload, {
        ...values,
        second,
        third,
      } as TextOptions);
      setOutput(result);
    } catch (err) {
      setOutput("");
      setError((err as Error).message);
    }
  }, [
    content,
    input,
    isDiff,
    isForm,
    isMerge,
    isPdf,
    second,
    third,
    tool.op,
    values,
  ]);

  useEffect(() => {
    if (!autoRunSafe(tool.op) || isForm) return;
    if (!input.trim() && !isMerge) return;
    if (isDiff && !second.trim()) return;
    if (isMerge && !second.trim() && !third.trim()) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void execute(), 260);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [input, second, third, values, execute, isDiff, isForm, isMerge, tool.op]);

  useEffect(() => {
    const needsContent = new Set([
      "sitemap",
      "faq-schema",
      "px-rem",
      "rem-px",
      "viewport-convert",
    ]);
    if ((isForm && !needsContent.has(tool.op)) || tool.op === "notepad")
      void execute();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const outputFilename = useMemo(() => {
    if (tool.op.includes("json")) return "data.json";
    if (tool.op.includes("css")) return "styles.css";
    if (tool.op.includes("html")) return "page.html";
    if (tool.op.includes("sql")) return "query.sql";
    if (tool.op === "markdown-to-html") return "document.html";
    if (tool.op === "html-to-markdown") return "document.md";
    if (
      tool.op === "invoice" ||
      tool.op === "business-quote" ||
      tool.op === "receipt" ||
      tool.op === "purchase-order"
    )
      return `${tool.slug}.html`;
    if (tool.op === "payment-reminder" || tool.op === "proposal")
      return `${tool.slug}.txt`;
    if (tool.op === "sitemap") return "sitemap.xml";
    if (tool.op === "robots") return "robots.txt";
    return `${tool.slug}.txt`;
  }, [tool.op, tool.slug]);

  const contentArea = (
    <div className="space-y-2">
      <label className="flex items-center justify-between text-[11px] font-medium text-ink/75">
        <span>{isDiff ? "Original text" : "Input"}</span>
        <button
          onClick={() => {
            setInput("");
            setOutput("");
          }}
          className="inline-flex items-center gap-1 text-[10px] font-normal text-muted hover:text-ink"
        >
          <Eraser className="h-3 w-3" /> Clear
        </button>
      </label>
      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        rows={14}
        spellCheck={false}
        placeholder={
          tool.op === "find-replace"
            ? "Paste the text you want to change…"
            : "Paste or type your text here…"
        }
        className="tool-output depth-inset w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-[12px] leading-relaxed outline-none transition placeholder:font-sans placeholder:text-muted/50 focus:border-ink/40"
      />
      <div className="flex items-center justify-between font-mono text-[10px] text-muted">
        <span>
          {input.length.toLocaleString()} chars ·{" "}
          {input.split(/\s+/).filter(Boolean).length.toLocaleString()} words
        </span>
        <span>Stays in this tab</span>
      </div>
    </div>
  );

  if (tool.op === "notepad") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-xl border border-line bg-paper/60 px-4 py-3">
          <span className="text-xs text-muted">
            Autosaves to this browser only
          </span>
          <button
            onClick={() => {
              setInput("");
              localStorage.removeItem("utils:notepad");
            }}
            className="inline-flex items-center gap-1.5 text-[11px] text-muted hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          rows={20}
          placeholder="Start writing. Everything stays on this device…"
          className="w-full resize-y rounded-xl border border-ink/15 bg-card px-5 py-4 text-sm leading-relaxed outline-none focus:border-ink/40"
        />
        <div className="flex justify-between font-mono text-[10px] text-muted">
          <span>{input.length.toLocaleString()} characters</span>
          <span>
            {input.split(/\s+/).filter(Boolean).length.toLocaleString()} words
          </span>
        </div>
      </div>
    );
  }

  if (isForm && schema) {
    return (
      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {schema.fields.map((field) => (
              <FieldInput
                key={field.key}
                field={field}
                value={values[field.key]}
                onChange={(value) =>
                  setValues((current) => ({ ...current, [field.key]: value }))
                }
              />
            ))}
          </div>
          {schema.contentLabel && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-ink/75">
                {schema.contentLabel}
              </label>
              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={schema.contentRows ?? 5}
                placeholder={schema.contentPlaceholder}
                className="w-full resize-y rounded-lg border border-line bg-card px-3 py-2.5 font-mono text-[12px] leading-relaxed outline-none focus:border-ink/40"
              />
            </div>
          )}
          <RunButton onClick={() => void execute()} loading={loading}>
            {schema.submitLabel ?? "Generate"}
          </RunButton>
          <StatusLine
            error={error}
            success={
              output
                ? "Generated locally — review before publishing."
                : undefined
            }
          />
        </div>
        <div>
          <OutputPanel
            text={output}
            filename={outputFilename}
            mime={
              tool.op.includes("html") ||
              tool.op === "signature" ||
              tool.op === "invoice" ||
              tool.op === "business-quote" ||
              tool.op === "receipt" ||
              tool.op === "purchase-order"
                ? "text/html"
                : undefined
            }
            previewHtml={schema.preview === "html"}
            label="Result"
            meta={
              output ? `${output.length.toLocaleString()} chars` : undefined
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        {optionFields.length > 0 && (
          <div className="rounded-xl border border-line bg-paper/50 p-3">
            <div className="grid gap-3 sm:grid-cols-2">
              {optionFields.map((field) => (
                <FieldInput
                  key={field.key}
                  field={field}
                  value={values[field.key]}
                  onChange={(value) =>
                    setValues((current) => ({ ...current, [field.key]: value }))
                  }
                />
              ))}
            </div>
          </div>
        )}
        {contentArea}
        {isDiff && (
          <div className="space-y-2">
            <label className="text-[11px] font-medium text-ink/75">
              Changed text
            </label>
            <textarea
              value={second}
              onChange={(event) => setSecond(event.target.value)}
              rows={14}
              spellCheck={false}
              placeholder="Paste the changed version…"
              className="tool-output w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-[12px] leading-relaxed outline-none focus:border-ink/40"
            />
          </div>
        )}
        {isMerge && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-[11px] font-medium text-ink/75">
                Second text
              </label>
              <textarea
                value={second}
                onChange={(event) => setSecond(event.target.value)}
                rows={8}
                className="tool-output w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-[12px] outline-none focus:border-ink/40"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-medium text-ink/75">
                Third text (optional)
              </label>
              <textarea
                value={third}
                onChange={(event) => setThird(event.target.value)}
                rows={8}
                className="tool-output w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-[12px] outline-none focus:border-ink/40"
              />
            </div>
          </div>
        )}
        <div className="flex gap-2">
          <RunButton onClick={() => void execute()} loading={loading}>
            {tool.op === "diff" || tool.op === "json-diff"
              ? "Compare"
              : isMerge
                ? "Merge text"
                : isPdf
                  ? "Create PDF"
                  : tool.op.includes("json")
                    ? "Format JSON"
                    : "Transform"}
          </RunButton>
          {isPdf && pdfBlob && (
            <button
              onClick={() => downloadBlob(pdfBlob, `${tool.slug}.pdf`)}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-ink/20 bg-card px-4 text-sm font-medium hover:border-ink/40"
            >
              <Download className="h-4 w-4" /> PDF
            </button>
          )}
        </div>
        <StatusLine
          error={error}
          success={
            isPdf && pdfBlob ? "PDF ready — download it above." : undefined
          }
        />
      </div>
      <div className="space-y-3">
        <OutputPanel
          text={output}
          filename={outputFilename}
          mime={tool.op === "markdown-to-html" ? "text/html" : undefined}
          previewHtml={tool.op === "markdown-to-html"}
          label={
            tool.op === "diff" || tool.op === "json-diff"
              ? "Diff"
              : isPdf
                ? "Preview"
                : "Output"
          }
          meta={output ? `${output.length.toLocaleString()} chars` : undefined}
          rows={isDiff ? 24 : 18}
          actions={
            output && tool.op !== "diff" && tool.op !== "json-diff" ? (
              <button
                onClick={() => setOutput("")}
                className="depth-raised rounded-lg border border-line bg-card px-2 py-1.5 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink"
              >
                Clear
              </button>
            ) : undefined
          }
        />
        {isPdf && (
          <p className="text-[11px] leading-relaxed text-muted">
            The PDF is generated locally with pdf-lib. Nothing is uploaded.
            Complex Markdown formatting is simplified to clean text.
          </p>
        )}
      </div>
    </div>
  );
}

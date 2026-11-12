"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  History,
  Loader2,
  Plus,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import { copyText, downloadBlob } from "@/lib/utils";
import type { StudioExportSelection } from "@/lib/ops/export-options";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD";
type Pair = { id: string; key: string; value: string; enabled: boolean };
type AuthType = "none" | "bearer" | "basic";

type ApiResponse = {
  status: number;
  statusText: string;
  time: number;
  size: number;
  headers: Array<{ key: string; value: string }>;
  body: string;
  contentType: string;
};

type HistoryItem = {
  id: string;
  method: Method;
  url: string;
  status?: number;
  time?: number;
  at: number;
};

const STORAGE_KEY = "utils:api-studio-v1";
const METHODS: Method[] = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"];

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function pair(key = "", value = ""): Pair {
  return { id: makeId(), key, value, enabled: true };
}

function headersFrom(pairs: Pair[]): Record<string, string> {
  return Object.fromEntries(
    pairs
      .filter((item) => item.enabled && item.key.trim())
      .map((item) => [item.key.trim(), item.value]),
  );
}

function prettyBody(body: string, contentType: string) {
  if (!body) return "";
  if (!/json/i.test(contentType) && !/^\s*[\[{]/.test(body)) return body;
  try {
    return JSON.stringify(JSON.parse(body), null, 2);
  } catch {
    return body;
  }
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function ApiStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [method, setMethod] = useState<Method>("GET");
  const [url, setUrl] = useState(
    "https://jsonplaceholder.typicode.com/todos/1",
  );
  const [body, setBody] = useState("");
  const [params, setParams] = useState<Pair[]>([]);
  const [headers, setHeaders] = useState<Pair[]>([
    pair("Accept", "application/json"),
  ]);
  const [authType, setAuthType] = useState<AuthType>("none");
  const [token, setToken] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as { history?: HistoryItem[] };
        if (parsed.history) setHistory(parsed.history);
      }
    } catch {
      // Ignore invalid stored sessions.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ history }));
    } catch {
      // Storage may be unavailable.
    }
  }, [history, hydrated]);

  const finalUrl = useMemo(() => {
    const raw = url.trim();
    if (!raw) return "";
    try {
      const base = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      const parsed = new URL(base);
      params
        .filter((item) => item.enabled && item.key.trim())
        .forEach((item) =>
          parsed.searchParams.set(item.key.trim(), item.value),
        );
      return parsed.toString();
    } catch {
      return raw;
    }
  }, [url, params]);

  function requestHeaders() {
    const next = headersFrom(headers);
    if (authType === "bearer" && token.trim()) {
      next.Authorization = `Bearer ${token.trim()}`;
    }
    if (authType === "basic" && username) {
      next.Authorization = `Basic ${btoa(`${username}:${password}`)}`;
    }
    if (
      body.trim() &&
      !Object.keys(next).some((key) => key.toLowerCase() === "content-type")
    ) {
      next["Content-Type"] = "application/json";
    }
    return next;
  }

  async function send() {
    if (!finalUrl) {
      setError("Enter a request URL first.");
      return;
    }
    setRunning(true);
    setError("");
    setResponse(null);
    const started = performance.now();
    try {
      const res = await fetch(finalUrl, {
        method,
        headers: requestHeaders(),
        body:
          method === "GET" || method === "HEAD"
            ? undefined
            : body.trim() || undefined,
      });
      const text = await res.text();
      const contentType = res.headers.get("content-type") ?? "";
      const time = Math.round(performance.now() - started);
      const item: ApiResponse = {
        status: res.status,
        statusText: res.statusText,
        time,
        size: new TextEncoder().encode(text).length,
        headers: [...res.headers.entries()].map(([key, value]) => ({
          key,
          value,
        })),
        body: prettyBody(text, contentType),
        contentType,
      };
      setResponse(item);
      setHistory((current) =>
        [
          {
            id: makeId(),
            method,
            url: finalUrl,
            status: res.status,
            time,
            at: Date.now(),
          },
          ...current,
        ].slice(0, 24),
      );
    } catch (err) {
      const message = (err as Error).message;
      setError(
        /failed to fetch|networkerror/i.test(message)
          ? "Request failed. The server may block browser requests with CORS."
          : message,
      );
    } finally {
      setRunning(false);
    }
  }

  function loadHistory(item: HistoryItem) {
    setMethod(item.method);
    setUrl(item.url);
    setParams([]);
    setResponse(null);
    setError("");
  }

  function curlCommand() {
    const lines = [`curl -X ${method} '${finalUrl}'`];
    Object.entries(requestHeaders()).forEach(([key, value]) => {
      lines.push(`  -H '${key}: ${value.replace(/'/g, "'\\''")}'`);
    });
    if (body.trim() && method !== "GET" && method !== "HEAD") {
      lines.push(`  --data '${body.replace(/'/g, "'\\''")}'`);
    }
    return lines.join(" \\\n");
  }

  function fetchSnippet() {
    return `fetch("${finalUrl}", {
  method: "${method}",
  headers: ${JSON.stringify(requestHeaders(), null, 2)}${
    body.trim() && method !== "GET" && method !== "HEAD"
      ? `,\n  body: ${JSON.stringify(body)}`
      : ""
  }
})
  .then((response) => response.json())
  .then(console.log);`;
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    if (!response) throw new Error("Send a request before exporting.");
    const isJson = /json/i.test(response.contentType);
    const text =
      selection.format === "json" && isJson
        ? JSON.stringify(JSON.parse(response.body), null, 2)
        : response.body;
    const extension = selection.format === "json" ? "json" : "txt";
    const mime =
      selection.format === "json" ? "application/json" : "text/plain";
    downloadBlob(
      new Blob([text], { type: `${mime};charset=utf-8` }),
      `api-response.${extension}`,
    );
    setError("");
  }

  async function copy(value: string, label: string) {
    const ok = await copyText(value);
    setCopied(ok ? label : "");
    setTimeout(() => setCopied(""), 1600);
  }

  function pairEditor(
    items: Pair[],
    setItems: React.Dispatch<React.SetStateAction<Pair[]>>,
    keyPlaceholder: string,
    valuePlaceholder: string,
  ) {
    return (
      <div className="space-y-1.5">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-1">
            <input
              type="checkbox"
              checked={item.enabled}
              onChange={(event) =>
                setItems((current) =>
                  current.map((entry) =>
                    entry.id === item.id
                      ? { ...entry, enabled: event.target.checked }
                      : entry,
                  ),
                )
              }
              className="h-3 w-3 shrink-0 accent-[#1c1813]"
            />
            <input
              value={item.key}
              onChange={(event) =>
                setItems((current) =>
                  current.map((entry) =>
                    entry.id === item.id
                      ? { ...entry, key: event.target.value }
                      : entry,
                  ),
                )
              }
              placeholder={keyPlaceholder}
              className="h-7 min-w-0 flex-1 rounded border border-line bg-card px-1.5 font-mono text-[9px] outline-none focus:border-ink/40"
            />
            <input
              value={item.value}
              onChange={(event) =>
                setItems((current) =>
                  current.map((entry) =>
                    entry.id === item.id
                      ? { ...entry, value: event.target.value }
                      : entry,
                  ),
                )
              }
              placeholder={valuePlaceholder}
              className="h-7 min-w-0 flex-[1.3] rounded border border-line bg-card px-1.5 font-mono text-[9px] outline-none focus:border-ink/40"
            />
            <button
              type="button"
              onClick={() =>
                setItems((current) =>
                  current.filter((entry) => entry.id !== item.id),
                )
              }
              className="p-0.5 text-muted/50 hover:text-coral"
              aria-label="Remove row"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setItems((current) => [...current, pair()])}
          className="inline-flex h-7 items-center gap-1 rounded border border-line bg-card px-2 text-[9px] text-muted hover:text-ink"
        >
          <Plus className="h-3 w-3" /> Add row
        </button>
      </div>
    );
  }

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <StudioPanel eyebrow="Request" title="Method and URL">
        <div className="flex gap-1.5">
          <select
            value={method}
            onChange={(event) => setMethod(event.target.value as Method)}
            className="h-8 w-24 rounded-lg border border-line bg-card px-1.5 font-mono text-[10px] outline-none"
          >
            {METHODS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <input
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://api.example.com"
            className="h-8 min-w-0 flex-1 rounded-lg border border-line bg-card px-2 font-mono text-[10px] outline-none focus:border-ink/40"
          />
        </div>
        <button
          type="button"
          onClick={() => void send()}
          disabled={running}
          className="mt-2 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft disabled:opacity-40"
        >
          {running ? (
            <Loader2 className="h-3 w-3 animate-spin text-lime" />
          ) : (
            <Send className="h-3 w-3 text-lime" />
          )}
          {running ? "Sending…" : "Send request"}
        </button>
        {finalUrl && finalUrl !== url && (
          <p className="mt-2 break-all font-mono text-[8px] leading-relaxed text-muted">
            {finalUrl}
          </p>
        )}
      </StudioPanel>

      {method !== "GET" && method !== "HEAD" && (
        <StudioPanel eyebrow="Body" title="Request payload">
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder={'{\n  "hello": "world"\n}'}
            className="w-full resize-y rounded-lg border border-line bg-paper/40 px-2.5 py-2 font-mono text-[10px] outline-none focus:border-ink/40"
          />
        </StudioPanel>
      )}

      <StudioPanel eyebrow="Query" title="Parameters">
        {pairEditor(params, setParams, "key", "value")}
      </StudioPanel>

      <StudioPanel eyebrow="Headers" title="Request headers">
        {pairEditor(headers, setHeaders, "Header", "Value")}
      </StudioPanel>

      <StudioPanel eyebrow="Auth" title="Authentication">
        <select
          value={authType}
          onChange={(event) => setAuthType(event.target.value as AuthType)}
          className="h-8 w-full rounded-lg border border-line bg-card px-2 text-[10px] outline-none"
        >
          <option value="none">None</option>
          <option value="bearer">Bearer token</option>
          <option value="basic">Basic auth</option>
        </select>
        {authType === "bearer" && (
          <input
            value={token}
            onChange={(event) => setToken(event.target.value)}
            placeholder="Token"
            className="mt-2 h-8 w-full rounded-lg border border-line bg-card px-2 font-mono text-[10px] outline-none"
          />
        )}
        {authType === "basic" && (
          <div className="mt-2 space-y-1.5">
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Username"
              className="h-8 w-full rounded-lg border border-line bg-card px-2 text-[10px] outline-none"
            />
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              className="h-8 w-full rounded-lg border border-line bg-card px-2 text-[10px] outline-none"
            />
          </div>
        )}
        <p className="mt-2 text-[9px] leading-relaxed text-muted/70">
          Auth values stay in this tab. They are never saved to storage.
        </p>
      </StudioPanel>

      <StudioPanel eyebrow="Copy" title="Reuse request">
        <div className="grid gap-2">
          <button
            type="button"
            onClick={() => void copy(curlCommand(), "cURL")}
            className="inline-flex h-8 items-center justify-between rounded-lg border border-line bg-card px-3 text-[10px] text-muted hover:text-ink"
          >
            <span className="inline-flex items-center gap-1.5">
              {copied === "cURL" ? (
                <Check className="h-3 w-3" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              Copy as cURL
            </span>
          </button>
          <button
            type="button"
            onClick={() => void copy(fetchSnippet(), "Fetch")}
            className="inline-flex h-8 items-center justify-between rounded-lg border border-line bg-card px-3 text-[10px] text-muted hover:text-ink"
          >
            <span className="inline-flex items-center gap-1.5">
              <Copy className="h-3 w-3" /> Copy as fetch
            </span>
          </button>
        </div>
      </StudioPanel>
    </div>
  );

  const stage = (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="rounded bg-ink px-1.5 py-0.5 font-mono text-[9px] text-paper">
            {method}
          </span>
          <span className="truncate font-mono text-[10px] text-muted">
            {finalUrl || "No URL"}
          </span>
        </div>
        {response && (
          <div className="flex items-center gap-2 font-mono text-[9px]">
            <span
              className={
                response.status < 400 ? "text-lime-deep" : "text-coral"
              }
            >
              {response.status} {response.statusText}
            </span>
            <span className="text-muted">{response.time} ms</span>
            <span className="text-muted">{formatBytes(response.size)}</span>
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        {error && (
          <div className="m-3 rounded-xl border border-coral/30 bg-coral/10 p-3 text-[11px] leading-relaxed text-ink">
            {error}
          </div>
        )}
        {response ? (
          <div className="p-3">
            <pre className="min-h-[320px] whitespace-pre-wrap break-words rounded-xl border border-line bg-[#111318] p-3 font-mono text-[10px] leading-relaxed text-[#e8e6e3]">
              {response.body || "(empty response)"}
            </pre>
            <details className="mt-3 rounded-xl border border-line bg-paper/40 p-3">
              <summary className="cursor-pointer text-[10px] font-medium text-muted">
                Response headers · {response.headers.length}
              </summary>
              <div className="mt-2 space-y-1 font-mono text-[9px]">
                {response.headers.map((header) => (
                  <div key={header.key} className="break-all">
                    <span className="text-brand">{header.key}</span>
                    <span className="text-muted">: {header.value}</span>
                  </div>
                ))}
              </div>
            </details>
          </div>
        ) : (
          !error && (
            <div className="flex min-h-[360px] flex-col items-center justify-center p-6 text-center">
              <Send className="h-9 w-9 text-muted/30" />
              <p className="mt-3 text-[12px] text-muted">
                Send a request to inspect the response.
              </p>
              <p className="mt-1 max-w-sm text-[10px] leading-relaxed text-muted/70">
                Requests run from your browser, so the target server must allow
                CORS. Nothing passes through utils.sbs.
              </p>
              <button
                type="button"
                onClick={() => void send()}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[10px] text-paper"
              >
                <Send className="h-3 w-3 text-lime" /> Send sample request
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">History</span>
        <History className="h-3 w-3 text-muted/50" />
      </div>
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2.5">
        {history.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => loadHistory(item)}
            className="w-full rounded-lg border border-line bg-card px-2 py-2 text-left transition hover:border-ink/40"
          >
            <span className="flex items-center gap-1.5">
              <span className="rounded bg-paper-2 px-1 py-0.5 font-mono text-[8px] font-medium">
                {item.method}
              </span>
              <span
                className={
                  "font-mono text-[8px] " +
                  (item.status && item.status < 400
                    ? "text-lime-deep"
                    : "text-coral")
                }
              >
                {item.status ?? "ERR"}
              </span>
              <span className="ml-auto font-mono text-[8px] text-muted/50">
                {item.time ?? 0} ms
              </span>
            </span>
            <span className="mt-1 block truncate font-mono text-[9px] text-muted">
              {item.url}
            </span>
          </button>
        ))}
        {!history.length && (
          <p className="px-1 py-2 text-[10px] leading-relaxed text-muted">
            Requests you send appear here. History is stored locally.
          </p>
        )}
        {history.length > 0 && (
          <button
            type="button"
            onClick={() => setHistory([])}
            className="mt-2 inline-flex items-center gap-1 rounded-lg border border-line bg-card px-2 py-1.5 text-[9px] text-muted hover:text-coral"
          >
            <Trash2 className="h-3 w-3" /> Clear history
          </button>
        )}
        <div className="pt-2">
          <a
            href={finalUrl || "#"}
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-2 text-left text-[10px] text-muted hover:text-ink"
          >
            <ExternalLink className="h-3 w-3" /> Open URL in tab
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <StudioShell
      label="API studio"
      hint="Build requests and inspect responses — from your browser."
      variant={variant}
      asset={{
        name: `${method} ${url.replace(/^https?:\/\//, "").slice(0, 42) || "request"}`,
        detail: response
          ? `${response.status} · ${response.time} ms`
          : "Ready to send",
      }}
      exportConfig={{
        title: "Export response",
        description: "Download the current response body.",
        formats: [
          { id: "json", label: "JSON", detail: "Pretty printed" },
          { id: "txt", label: "TXT", detail: "Raw body" },
        ],
        defaultFormat: "json",
      }}
      onExport={exportWithOptions}
      onClear={() => {
        setMethod("GET");
        setUrl("");
        setBody("");
        setParams([]);
        setHeaders([pair("Accept", "application/json")]);
        setAuthType("none");
        setResponse(null);
        setError("");
      }}
      rail={rail}
      stage={stage}
      inspector={inspector}
    />
  );
}

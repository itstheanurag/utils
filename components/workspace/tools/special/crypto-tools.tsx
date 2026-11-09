"use client";

import { useMemo, useState } from "react";
import {
  FileUp,
  Fingerprint,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import { OutputPanel, RunButton, StatusLine } from "../../shared/ui";
import {
  base64ToBytes,
  bytesToBase64,
  readFileAsArrayBuffer,
  formatBytes,
} from "@/lib/utils";
import { FieldInput } from "../../shared/ui";
import { ThemedSelect } from "../../shared/themed-select";

const encoder = new TextEncoder();

async function digestHex(text: string, algorithm: string): Promise<string> {
  const hash = await crypto.subtle.digest(algorithm, encoder.encode(text));
  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function algorithmFor(tool: Tool): string {
  if (tool.op === "sha512-generator") return "SHA-512";
  if (tool.op === "sha1-generator") return "SHA-1";
  return "SHA-256";
}

export function HashTool({ tool }: { tool: Tool }) {
  const [input, setInput] = useState(
    "The quick brown fox jumps over the lazy dog",
  );
  const [algorithm, setAlgorithm] = useState(algorithmFor(tool));
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    try {
      setOutput(await digestHex(input, algorithm));
      setError("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-ink/75">
            Text to hash
          </label>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={8}
            className="w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-xs outline-none focus:border-ink/40"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-ink/75">
            Algorithm
          </label>
          <ThemedSelect
            value={algorithm}
            onChange={setAlgorithm}
            options={[
              { value: "SHA-1", label: "SHA-1" },
              { value: "SHA-256", label: "SHA-256" },
              { value: "SHA-512", label: "SHA-512" },
            ]}
            ariaLabel="Hash algorithm"
          />
        </div>
        <RunButton onClick={() => void run()} loading={loading}>
          <Fingerprint className="h-4 w-4" /> Generate hash
        </RunButton>
        <StatusLine
          error={error}
          success={output ? "Hash generated with Web Crypto." : undefined}
        />
      </div>
      <OutputPanel
        text={output}
        filename="hash.txt"
        label="Digest"
        meta={output ? `${output.length * 4} bits` : undefined}
        rows={12}
      />
    </div>
  );
}

export function RegexTool() {
  const [pattern, setPattern] = useState("\\b[A-Z][a-z]+\\b");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState(
    "Alex met Sam in Berlin. They discussed utils, JavaScript and the weather.",
  );
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  function run() {
    setError("");
    setOutput("");
    try {
      const regex = new RegExp(
        pattern,
        flags.includes("g") ? flags : `${flags}g`,
      );
      const matches = [...text.matchAll(regex)];
      if (!matches.length) {
        setOutput("No matches found.");
        return;
      }
      setOutput(
        matches
          .map(
            (match, index) =>
              `Match ${index + 1}: “${match[0]}”\n  Index: ${match.index}\n  Groups: ${
                match
                  .slice(1)
                  .map(
                    (group, groupIndex) =>
                      `$${groupIndex + 1} = ${group ?? "—"}`,
                  )
                  .join(", ") || "none"
              }`,
          )
          .join("\n\n") + `\n\nTotal matches: ${matches.length}`,
      );
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="grid grid-cols-[1fr_90px] gap-3">
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium">Pattern</label>
            <input
              value={pattern}
              onChange={(event) => setPattern(event.target.value)}
              className="h-10 w-full rounded-lg border border-line bg-card px-3 font-mono text-sm outline-none focus:border-ink/40"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium">Flags</label>
            <input
              value={flags}
              onChange={(event) => setFlags(event.target.value)}
              className="h-10 w-full rounded-lg border border-line bg-card px-3 font-mono text-sm outline-none focus:border-ink/40"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium">Test text</label>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={9}
            className="w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-xs outline-none focus:border-ink/40"
          />
        </div>
        <RunButton onClick={run}>Test expression</RunButton>
        <StatusLine error={error} />
      </div>
      <OutputPanel
        text={output}
        filename="regex-matches.txt"
        label="Matches"
        rows={20}
        placeholder="Matches and capture groups will appear here."
      />
    </div>
  );
}

export function HmacTool() {
  const [text, setText] = useState("message to sign");
  const [key, setKey] = useState("super-secret-key");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    try {
      const cryptoKey = await crypto.subtle.importKey(
        "raw",
        encoder.encode(key),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
      );
      const signature = await crypto.subtle.sign(
        "HMAC",
        cryptoKey,
        encoder.encode(text),
      );
      setOutput(
        Array.from(new Uint8Array(signature))
          .map((byte) => byte.toString(16).padStart(2, "0"))
          .join(""),
      );
      setError("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium">Message</label>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={5}
            className="w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-xs outline-none focus:border-ink/40"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium">Secret key</label>
          <input
            value={key}
            onChange={(event) => setKey(event.target.value)}
            className="h-10 w-full rounded-lg border border-line bg-card px-3 font-mono text-sm outline-none focus:border-ink/40"
          />
        </div>
        <RunButton onClick={() => void run()} loading={loading}>
          Sign with HMAC-SHA256
        </RunButton>
        <StatusLine
          error={error}
          success={output ? "Signature generated." : undefined}
        />
      </div>
      <OutputPanel
        text={output}
        filename="hmac.txt"
        label="HMAC signature"
        rows={8}
      />
    </div>
  );
}

async function deriveKey(
  password: string,
  salt: Uint8Array,
): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations: 150000,
      hash: "SHA-256",
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export function AesTool({ mode }: { mode: "encrypt" | "decrypt" }) {
  const [text, setText] = useState(
    mode === "encrypt" ? "A private note that should stay private." : "",
  );
  const [password, setPassword] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function run() {
    setError("");
    if (!password) {
      setError("Enter a password first.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "encrypt") {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await deriveKey(password, salt);
        const cipher = await crypto.subtle.encrypt(
          { name: "AES-GCM", iv: iv as BufferSource },
          key,
          encoder.encode(text),
        );
        setOutput(
          JSON.stringify(
            {
              v: 1,
              kdf: "PBKDF2-SHA256-150000",
              cipher: "AES-GCM-256",
              salt: bytesToBase64(salt),
              iv: bytesToBase64(iv),
              data: bytesToBase64(new Uint8Array(cipher)),
            },
            null,
            2,
          ),
        );
      } else {
        const parsed = JSON.parse(text);
        if (!parsed.salt || !parsed.iv || !parsed.data)
          throw new Error(
            "That does not look like a utils encrypted payload.",
          );
        const key = await deriveKey(password, base64ToBytes(parsed.salt));
        const plain = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: base64ToBytes(parsed.iv) as BufferSource },
          key,
          base64ToBytes(parsed.data) as BufferSource,
        );
        setOutput(new TextDecoder().decode(plain));
      }
    } catch (err) {
      setOutput("");
      setError(
        (err as Error).message ||
          "Could not decrypt. Check the password and payload.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium">
            {mode === "encrypt" ? "Plain text" : "Encrypted payload (JSON)"}
          </label>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={10}
            className="w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-xs outline-none focus:border-ink/40"
            placeholder={
              mode === "decrypt"
                ? '{"v":1,"salt":"…","iv":"…","data":"…"}'
                : "Write something private…"
            }
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium">Password</label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="h-10 w-full rounded-lg border border-line bg-card px-3 text-sm outline-none focus:border-ink/40"
            placeholder="Use a strong password"
          />
        </div>
        <RunButton onClick={() => void run()} loading={loading}>
          {mode === "encrypt" ? (
            <>
              <Lock className="h-4 w-4" /> Encrypt
            </>
          ) : (
            <>
              <KeyRound className="h-4 w-4" /> Decrypt
            </>
          )}
        </RunButton>
        <StatusLine
          error={error}
          success={output ? "Done with Web Crypto." : undefined}
        />
        <p className="text-[11px] leading-relaxed text-muted">
          AES-GCM with PBKDF2 key derivation. Keep the password safe — it cannot
          be recovered.
        </p>
      </div>
      <OutputPanel
        text={output}
        filename={mode === "encrypt" ? "encrypted.json" : "decrypted.txt"}
        label="Result"
        rows={16}
      />
    </div>
  );
}

export function FileHashTool() {
  const [file, setFile] = useState<File | null>(null);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function run() {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      const buffer = await readFileAsArrayBuffer(file);
      const hash = await crypto.subtle.digest("SHA-256", buffer);
      const hex = Array.from(new Uint8Array(hash))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
      setOutput(
        `File: ${file.name}\nSize: ${formatBytes(file.size)}\nType: ${file.type || "unknown"}\n\nSHA-256:\n${hex}`,
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-ink/20 bg-paper/50 px-6 py-10 text-center hover:border-ink/40">
          <input
            type="file"
            className="sr-only"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setOutput("");
            }}
          />
          <FileUp className="h-6 w-6 text-muted" />
          <span className="mt-3 text-sm font-medium">
            {file ? file.name : "Choose a file to checksum"}
          </span>
          <span className="mt-1 text-[11px] text-muted">
            {file ? formatBytes(file.size) : "Any file type · never uploaded"}
          </span>
        </label>
        <RunButton
          onClick={() => void run()}
          loading={loading}
          disabled={!file}
        >
          Compute SHA-256
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] text-muted">
          Hashes are computed with the native Web Crypto API. For release
          verification, compare against the published checksum.
        </p>
      </div>
      <OutputPanel
        text={output}
        filename="checksum.txt"
        label="Checksum"
        rows={9}
      />
    </div>
  );
}

export function CryptoDispatcher({ tool }: { tool: Tool }) {
  if (tool.op === "regex") return <RegexTool />;
  if (tool.op === "hash" || tool.op.startsWith("sha"))
    return <HashTool tool={tool} />;
  if (tool.op === "hmac") return <HmacTool />;
  if (tool.op === "aes-encrypt") return <AesTool mode="encrypt" />;
  if (tool.op === "aes-decrypt") return <AesTool mode="decrypt" />;
  if (tool.op === "file-hash") return <FileHashTool />;
  return null;
}

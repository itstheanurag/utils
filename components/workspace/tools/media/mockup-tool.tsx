"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Image as ImageIcon, Layers, Loader2 } from "lucide-react";
import type { Tool } from "@/lib/registry";
import {
  mockupFields,
  renderMockup,
  type MockupOutput,
} from "@/lib/ops/mockup-ops";
import { defaultValues } from "@/lib/ops/forms";
import { FileDrop, FieldInput, RunButton, StatusLine } from "../../shared/ui";
import { downloadBlob } from "@/lib/utils";

export function MockupTool({
  tool,
  initialFile,
  hideUpload = false,
  onResult,
}: {
  tool: Tool;
  initialFile?: File | null;
  hideUpload?: boolean;
  onResult?: (result: MockupOutput | null) => void;
}) {
  const fields = mockupFields[tool.op] ?? [];
  const [files, setFiles] = useState<File[]>(initialFile ? [initialFile] : []);
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [result, setResult] = useState<MockupOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstRun = useRef(true);

  useEffect(() => {
    if (initialFile) {
      setFiles([initialFile]);
      setResult(null);
    }
  }, [initialFile]);

  useEffect(() => {
    onResult?.(result);
  }, [result, onResult]);

  async function run(nextValues = values, nextFiles = files) {
    if (!nextFiles[0]) return;
    setLoading(true);
    setError("");
    try {
      const output = await renderMockup(tool.op, nextFiles[0], nextValues);
      setResult(output);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!files[0]) return;
    if (firstRun.current) {
      firstRun.current = false;
      void run(values, files);
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void run(values, files), 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, values]);

  function update(key: string, value: string | number | boolean) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
      <div className="space-y-4">
        {!hideUpload && (
          <FileDrop
            files={files}
            onFiles={(next) => {
              setFiles(next);
              setResult(null);
            }}
            accept="image/*"
            label="Drop a screenshot or artwork"
            hint="PNG, JPG, WebP"
          />
        )}
        {fields.length > 0 && (
          <div className="rounded-xl border border-line bg-paper/50 p-3">
            <div className="grid gap-3 sm:grid-cols-2">
              {fields.map((field) => (
                <FieldInput
                  key={field.key}
                  field={field}
                  value={values[field.key]}
                  onChange={(value) => update(field.key, value)}
                />
              ))}
            </div>
          </div>
        )}
        <RunButton
          onClick={() => void run()}
          loading={loading}
          disabled={!files.length}
        >
          Render mockup
        </RunButton>
        <StatusLine
          loading={loading}
          error={error}
          success={result ? "Mockup rendered locally." : undefined}
        />
        <div className="flex items-start gap-2 rounded-xl border border-line bg-paper/40 p-3 text-[11px] leading-relaxed text-muted">
          <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p>
            These are stylised canvas scenes rather than stock photography. Your
            uploaded artwork is placed with cover or contain fitting, and the
            final PNG is generated on this device.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="overflow-hidden rounded-xl border border-ink/10 bg-card">
          <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
            <span className="mono-label text-muted">Mockup preview</span>
            {result?.meta && (
              <span className="rounded-full bg-lime/60 px-2 py-0.5 font-mono text-[9px]">
                {result.meta}
              </span>
            )}
          </div>
          <div className="dot-grid flex min-h-[340px] items-center justify-center bg-paper/50 p-3">
            {result?.previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={result.previewUrl}
                alt="Rendered mockup"
                className="max-h-[560px] w-full rounded-lg object-contain shadow-sm"
              />
            ) : (
              <div className="text-center">
                <ImageIcon className="mx-auto h-8 w-8 text-muted/40" />
                <p className="mt-3 text-xs text-muted">
                  Add an image to see the scene.
                </p>
              </div>
            )}
            {loading && (
              <div className="absolute rounded-full bg-ink/70 p-3 text-paper">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            )}
          </div>
          {result && (
            <div className="flex items-center justify-between gap-3 border-t border-line p-3">
              <p className="truncate font-mono text-[10px] text-muted">
                {result.filename}
              </p>
              <button
                onClick={() => downloadBlob(result.blob, result.filename)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
              >
                <Download className="h-3.5 w-3.5" /> Download PNG
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

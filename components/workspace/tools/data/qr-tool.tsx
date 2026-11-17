"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Download, QrCode, ScanLine, Square } from "lucide-react";
import type { Tool } from "@/lib/registry";
import {
  dataUrlToBlob,
  makeQr,
  qrFields,
  type QrOutput,
} from "@/lib/ops/qr-ops";
import { defaultValues } from "@/lib/ops/forms";
import {
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
} from "../../shared/ui";
import { downloadBlob } from "@/lib/utils";

type DetectedCode = { rawValue: string };
type Detector = {
  detect: (source: HTMLVideoElement) => Promise<DetectedCode[]>;
};
type DetectorConstructor = new (options?: { formats?: string[] }) => Detector;

export function QrTool({ tool }: { tool: Tool }) {
  if (tool.op === "scanner") return <QrScanner />;
  return <QrGenerator tool={tool} />;
}

function QrGenerator({ tool }: { tool: Tool }) {
  const fields = qrFields[tool.op] ?? [];
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [result, setResult] = useState<QrOutput | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const run = useCallback(
    async (nextValues: Record<string, string | number | boolean> = values) => {
      setLoading(true);
      try {
        const output = await makeQr(tool.op, nextValues);
        setResult(output);
        setError("");
      } catch (err) {
        setResult(null);
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [tool.op, values],
  );

  useEffect(() => {
    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function update(key: string, value: string | number | boolean) {
    const next = { ...values, [key]: value };
    setValues(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void run(next), 280);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="space-y-4">
        <div className="rounded-xl border border-line bg-paper/50 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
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
        <RunButton onClick={() => void run()} loading={loading}>
          Generate {tool.op === "barcode" ? "barcode" : "QR code"}
        </RunButton>
        <StatusLine
          error={error}
          success={result ? "Ready to scan or download." : undefined}
        />
        <div className="flex items-start gap-2 rounded-xl border border-line bg-paper/40 p-3 text-[11px] leading-relaxed text-muted">
          <QrCode className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p>
            Generated entirely in this tab. Test-scan before printing; keep good
            contrast and quiet space around the code.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {result?.dataUrl && (
          <div className="overflow-hidden rounded-xl border border-ink/10 bg-card">
            <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
              <span className="mono-label text-muted">
                {tool.op === "barcode" ? "Barcode" : "QR code"}
              </span>
              <button
                onClick={() => {
                  const blob = dataUrlToBlob(result.dataUrl as string);
                  downloadBlob(blob, `${tool.slug}.png`);
                }}
                className="inline-flex items-center gap-1 text-[10px] font-medium"
              >
                <Download className="h-3 w-3" /> PNG
              </button>
            </div>
            <div className="checkerboard flex min-h-[280px] items-center justify-center p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={result.dataUrl}
                alt={
                  tool.op === "barcode"
                    ? "Generated barcode"
                    : "Generated QR code"
                }
                className="max-h-[360px] w-full max-w-[360px] rounded-lg bg-white p-2 shadow-sm"
              />
            </div>
            <div className="border-t border-line px-3 py-3">
              <p className="mono-label mb-1 text-muted">Encoded payload</p>
              <p className="max-h-24 overflow-auto whitespace-pre-wrap break-words font-mono text-[10px] leading-relaxed text-muted">
                {result.payload}
              </p>
            </div>
          </div>
        )}
        {result?.text && !result.dataUrl && (
          <OutputPanel
            text={result.text}
            filename={`${tool.slug}.txt`}
            label="Result"
            rows={8}
          />
        )}
        {!result && !loading && (
          <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-6">
            <div className="text-center">
              <QrCode className="mx-auto h-8 w-8 text-muted/50" />
              <p className="mt-3 text-xs text-muted">
                Your code preview appears here.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QrScanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  useEffect(
    () => () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (intervalRef.current) clearInterval(intervalRef.current);
    },
    [],
  );

  async function start() {
    setError("");
    setResult("");
    const Detector = (
      window as unknown as { BarcodeDetector?: DetectorConstructor }
    ).BarcodeDetector;
    if (!Detector) {
      setError(
        "This browser does not expose the BarcodeDetector API. Try Chrome or Edge on desktop/Android.",
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setScanning(true);
      const detector = new Detector({ formats: ["qr_code"] });
      intervalRef.current = setInterval(async () => {
        if (!videoRef.current) return;
        try {
          const codes = await detector.detect(videoRef.current);
          if (codes.length) {
            setResult(codes[0].rawValue);
            stop();
          }
        } catch {
          // Keep scanning; some frames fail while the camera adjusts.
        }
      }, 450);
    } catch {
      setError(
        "Camera access was refused. Allow camera permissions and try again.",
      );
    }
  }

  function stop() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setScanning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="overflow-hidden rounded-xl border border-ink/15 bg-ink">
        <div className="relative flex aspect-square items-center justify-center bg-ink/95">
          <video
            ref={videoRef}
            muted
            playsInline
            className="h-full w-full object-cover"
          />
          {!scanning && (
            <div className="absolute inset-0 flex items-center justify-center text-center text-paper/50">
              <div>
                <ScanLine className="mx-auto h-8 w-8" />
                <p className="mt-3 text-xs">Camera preview appears here</p>
              </div>
            </div>
          )}
          {scanning && (
            <div className="pointer-events-none absolute inset-12 rounded-xl border-2 border-lime/70" />
          )}
        </div>
        <div className="flex items-center justify-between gap-3 p-3">
          <div>
            <p className="text-xs font-medium text-paper">QR scanner</p>
            <p className="text-[10px] text-paper/40">
              Runs locally with BarcodeDetector
            </p>
          </div>
          <button
            onClick={scanning ? stop : () => void start()}
            className="inline-flex items-center gap-2 rounded-full bg-lime px-4 py-2 text-[11px] font-medium text-ink"
          >
            {scanning ? (
              <>
                <Square className="h-3 w-3 fill-current" /> Stop
              </>
            ) : (
              <>
                <Camera className="h-3.5 w-3.5" /> Start camera
              </>
            )}
          </button>
        </div>
      </div>
      <div className="space-y-3">
        <OutputPanel
          text={result}
          filename="scan-result.txt"
          label="Scan result"
          placeholder="Scan a QR code to see its contents."
          rows={10}
        />
        <StatusLine
          error={error}
          success={result ? "QR code detected." : undefined}
        />
        <div className="rounded-xl border border-line bg-paper/40 p-3 text-[11px] leading-relaxed text-muted">
          The camera feed is processed in your browser. Frames are never
          recorded or uploaded.
        </div>
      </div>
    </div>
  );
}

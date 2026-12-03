"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Eraser, PenTool, Type, Upload } from "lucide-react";
import { createTypedSignatureDataUrl } from "@/lib/ops/pdf/studio-renderer";
import { cn } from "@/lib/utils";

type Mode = "draw" | "type" | "upload";
type TypedStyle = "script" | "serif" | "clean";

const INK_COLORS = ["#111827", "#1d4ed8", "#b91c1c", "#047857"];

export function PdfSignaturePad({
  activeSignature,
  onSelectSignature,
}: {
  activeSignature: string | null;
  onSelectSignature: (dataUrl: string, label: string) => void;
}) {
  const [mode, setMode] = useState<Mode>("draw");
  const [inkColor, setInkColor] = useState("#111827");
  const [typedText, setTypedText] = useState("Jane Doe");
  const [typedStyle, setTypedStyle] = useState<TypedStyle>("script");
  const [hasDrawing, setHasDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = inkColor;
  }, [inkColor, mode]);

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function startStroke(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    setHasDrawing(true);
  }

  function moveStroke(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  }

  function endStroke() {
    drawingRef.current = false;
  }

  function clearCanvas() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawing(false);
  }

  function useDrawnSignature() {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawing) return;
    onSelectSignature(canvas.toDataURL("image/png"), "Drawn signature");
  }

  function useTypedSignature() {
    const url = createTypedSignatureDataUrl(typedText, typedStyle, inkColor);
    if (url) onSelectSignature(url, typedText.trim() || "Typed signature");
  }

  function handleUpload(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onSelectSignature(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-paper p-1">
        {(
          [
            { id: "draw", label: "Draw", icon: PenTool },
            { id: "type", label: "Type", icon: Type },
            { id: "upload", label: "Upload", icon: Upload },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={cn(
                "flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition",
                mode === tab.id
                  ? "bg-ink text-paper"
                  : "text-muted hover:text-ink",
              )}
            >
              <Icon className="h-3 w-3" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {mode !== "upload" && (
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
            Ink colour
          </span>
          <div className="flex items-center gap-1.5">
            {INK_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setInkColor(color)}
                aria-label={`Ink ${color}`}
                className={cn(
                  "h-5 w-5 rounded-full border transition",
                  inkColor === color
                    ? "scale-110 border-ink ring-2 ring-brand/40"
                    : "border-line",
                )}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      )}

      {mode === "draw" && (
        <div className="space-y-2">
          <div className="relative overflow-hidden rounded-xl border border-line bg-white">
            <canvas
              ref={canvasRef}
              width={480}
              height={180}
              onPointerDown={startStroke}
              onPointerMove={moveStroke}
              onPointerUp={endStroke}
              onPointerLeave={endStroke}
              className="h-[116px] w-full cursor-crosshair touch-none"
            />
            {!hasDrawing && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] text-muted/50">
                Sign here with mouse or touch
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={clearCanvas}
              disabled={!hasDrawing}
              className="flex items-center gap-1 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] text-muted hover:text-ink"
            >
              <Eraser className="h-3 w-3" /> Clear
            </button>
            <button
              type="button"
              onClick={useDrawnSignature}
              disabled={!hasDrawing}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-[11px] font-medium text-paper hover:bg-ink-soft"
            >
              <Check className="h-3 w-3 text-lime" /> Ready to place
            </button>
          </div>
        </div>
      )}

      {mode === "type" && (
        <div className="space-y-2.5">
          <input
            type="text"
            value={typedText}
            onChange={(e) => setTypedText(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink outline-none focus:border-ink/40"
          />
          <div className="grid grid-cols-3 gap-1.5">
            {(["script", "serif", "clean"] as const).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setTypedStyle(style)}
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-[10px] capitalize transition",
                  typedStyle === style
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-card text-muted hover:text-ink",
                )}
              >
                {style}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={useTypedSignature}
            disabled={!typedText.trim()}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
          >
            <Check className="h-3 w-3 text-lime" /> Use typed signature
          </button>
        </div>
      )}

      {mode === "upload" && (
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              handleUpload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-line bg-paper/60 px-4 py-6 text-center text-[11px] text-muted transition hover:border-ink/40 hover:text-ink"
          >
            <Upload className="h-4 w-4" />
            <span>Upload PNG or JPG signature</span>
            <span className="text-[10px] text-muted/70">
              Transparent PNG works best
            </span>
          </button>
        </div>
      )}

      {activeSignature && (
        <div className="rounded-xl border border-brand/40 bg-brand-soft/40 p-2.5">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-brand">
            Active signature — click page to place
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeSignature}
            alt="Active signature preview"
            className="mt-1.5 max-h-14 w-auto max-w-full rounded bg-white/90 p-1 object-contain"
          />
        </div>
      )}
    </div>
  );
}

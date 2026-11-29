"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, Download, Loader2, Sparkles, Volume2 } from "lucide-react";
import { StatusLine } from "../../shared/ui";
import { ThemedSelect } from "../../shared/themed-select";
import { cn, downloadBlob } from "@/lib/utils";
import {
  generateKokoroSpeech,
  getKokoroStatus,
  preloadKokoroModel,
  subscribeKokoro,
  type KokoroStatus,
} from "@/lib/ops/tts/kokoro";

const VOICES = [
  ["af_heart", "Heart · US English, female"],
  ["af_bella", "Bella · US English, female"],
  ["af_nicole", "Nicole · US English, female"],
  ["af_aoede", "Aoede · US English, female"],
  ["af_kore", "Kore · US English, female"],
  ["af_nova", "Nova · US English, female"],
  ["af_sarah", "Sarah · US English, female"],
  ["af_sky", "Sky · US English, female"],
  ["af_alloy", "Alloy · US English, female"],
  ["af_jessica", "Jessica · US English, female"],
  ["af_river", "River · US English, female"],
  ["am_fenrir", "Fenrir · US English, male"],
  ["am_michael", "Michael · US English, male"],
  ["am_puck", "Puck · US English, male"],
  ["am_adam", "Adam · US English, male"],
  ["am_echo", "Echo · US English, male"],
  ["am_eric", "Eric · US English, male"],
  ["am_liam", "Liam · US English, male"],
  ["am_onyx", "Onyx · US English, male"],
  ["am_santa", "Santa · US English, male"],
  ["bf_emma", "Emma · British English, female"],
  ["bf_isabella", "Isabella · British English, female"],
  ["bf_alice", "Alice · British English, female"],
  ["bf_lily", "Lily · British English, female"],
  ["bm_george", "George · British English, male"],
  ["bm_fable", "Fable · British English, male"],
  ["bm_lewis", "Lewis · British English, male"],
  ["bm_daniel", "Daniel · British English, male"],
].map(([value, label]) => ({ value, label }));

function formatDuration(seconds: number) {
  const whole = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return minutes ? `${minutes}:${String(rest).padStart(2, "0")}` : `${rest}s`;
}

export function LocalVoice() {
  const [text, setText] = useState(
    "A private voice should not need an account. This narration runs inside your browser, using a small model that downloads once and then stays on your device.",
  );
  const [voice, setVoice] = useState("af_heart");
  const [speed, setSpeed] = useState(1);
  const [status, setStatus] = useState<KokoroStatus | null>(() =>
    getKokoroStatus(),
  );
  const [ready, setReady] = useState(
    () => getKokoroStatus()?.stage === "ready",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [audio, setAudio] = useState<{ url: string; duration: number } | null>(
    null,
  );
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const unsubscribe = subscribeKokoro((next) => {
      setStatus(next);
      if (next.stage === "ready") setReady(true);
    });
    if (!ready) preloadKokoroModel();
    return unsubscribe;
  }, [ready]);

  useEffect(() => {
    return () => {
      if (audio) URL.revokeObjectURL(audio.url);
    };
  }, [audio]);

  async function generate() {
    const trimmed = text.trim();
    if (!trimmed || !ready || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await generateKokoroSpeech({
        text: trimmed,
        voice,
        speed,
      });
      setAudio((previous) => {
        if (previous) URL.revokeObjectURL(previous.url);
        return {
          url: URL.createObjectURL(result.blob),
          duration: result.duration,
        };
      });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The local voice could not finish.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "rounded-xl border px-3.5 py-3 transition-colors",
            ready
              ? "border-line bg-paper/70"
              : status?.stage === "error"
                ? "border-coral/30 bg-coral/10"
                : "border-line bg-paper/70",
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium">
              {ready ? (
                <Sparkles className="h-3.5 w-3.5 text-lime-deep" />
              ) : (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-muted" />
              )}
              <span>
                {ready
                  ? "Neural voice ready"
                  : (status?.message ?? "Starting the local voice model…")}
              </span>
            </div>
            {!ready && status?.progress !== undefined && (
              <span className="font-mono text-[10px] tabular-nums text-muted">
                {Math.round(status.progress * 100)}%
              </span>
            )}
          </div>
          {!ready && (
            <>
              <div
                role="progressbar"
                aria-label="Voice model download"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round((status?.progress ?? 0) * 100)}
                className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-ink/10"
              >
                <div
                  className="h-full rounded-full bg-lime-deep transition-[width] duration-300"
                  style={{
                    width: `${Math.max(
                      4,
                      Math.round((status?.progress ?? 0) * 100),
                    )}%`,
                  }}
                />
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-muted">
                One-time download of about 88 MB. It is cached by your browser,
                so later visits are instant and nothing leaves your device.
              </p>
            </>
          )}
        </div>

        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={9}
          maxLength={5000}
          placeholder="Paste or write the text you want narrated…"
          className="w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 text-sm leading-relaxed outline-none focus:border-ink/40"
        />
        <div className="flex justify-between text-[10px] text-muted">
          <span>Read with a local neural voice, not a server.</span>
          <span className="font-mono tabular-nums">{text.length} / 5000</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className="text-[11px] text-muted">Voice</span>
            <ThemedSelect
              value={voice}
              onChange={setVoice}
              options={VOICES}
              ariaLabel="Neural voice"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-[11px] text-muted">Speed · {speed}×</span>
            <input
              type="range"
              min={0.7}
              max={1.3}
              step={0.05}
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
              className="h-10 w-full"
            />
          </label>
        </div>

        <button
          onClick={generate}
          disabled={!ready || busy || !text.trim()}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-ink text-sm font-medium text-paper transition disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
          {busy ? (status?.message ?? "Generating…") : "Generate speech"}
        </button>

        <StatusLine error={error} />
      </div>

      <div className="flex min-h-[320px] flex-col justify-between rounded-2xl border border-ink/10 bg-ink p-6 text-paper">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-paper/40">
          <AudioLines className="h-3.5 w-3.5 text-lime" />
          Local narration
        </div>

        {audio ? (
          <div className="space-y-4">
            <div
              className="flex items-end gap-1 overflow-hidden"
              aria-hidden="true"
            >
              {Array.from({ length: 48 }).map((_, index) => (
                <span
                  key={index}
                  className="w-1 flex-1 rounded-full bg-lime/70"
                  style={{
                    height: `${18 + Math.abs(Math.sin(index * 1.7)) * 64}px`,
                  }}
                />
              ))}
            </div>
            <audio ref={audioRef} src={audio.url} controls className="w-full" />
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-paper/60">
                {formatDuration(audio.duration)} of speech
              </p>
              <button
                onClick={async () => {
                  const response = await fetch(audio.url);
                  downloadBlob(await response.blob(), "local-narration.wav");
                }}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-paper/20 px-3 text-xs text-paper transition hover:border-lime/60 hover:text-lime"
              >
                <Download className="h-3.5 w-3.5" /> Download WAV
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-lime/10">
              <AudioLines className="h-9 w-9 text-lime" />
            </div>
            <p className="mt-4 text-sm">
              {ready ? "Ready when you are" : "Warming up the voice"}
            </p>
            <p className="mt-1 max-w-[240px] text-[11px] leading-relaxed text-paper/40">
              {ready
                ? "Generate a clip, then play it here or download the WAV."
                : "The model is downloaded once and cached for future visits."}
            </p>
          </div>
        )}

        <p className="mt-6 text-[10px] leading-relaxed text-paper/35">
          Kokoro-82M (q8) runs through ONNX Runtime Web on your CPU. Audio never
          touches a server, and the model stays in your browser cache.
        </p>
      </div>
    </div>
  );
}

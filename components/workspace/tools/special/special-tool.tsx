"use client";

import type { Tool } from "@/lib/registry";
import { CryptoDispatcher } from "./crypto-tools";
import {
  CountdownTimer,
  PomodoroTimer,
  Stopwatch,
  WorldClock,
} from "./time-special";
import {
  BrowserInfo,
  EmojiPicker,
  ScreenRuler,
  SpeechToText,
  SymbolPicker,
  TextToSpeech,
} from "./utility-special";

const cryptoOps = new Set([
  "regex",
  "hash",
  "sha256-generator",
  "sha512-generator",
  "sha1-generator",
  "hmac",
  "aes-encrypt",
  "aes-decrypt",
  "file-hash",
  "totp",
]);

export function SpecialTool({ tool }: { tool: Tool }) {
  if (cryptoOps.has(tool.op)) return <CryptoDispatcher tool={tool} />;
  switch (tool.op) {
    case "pomodoro":
      return <PomodoroTimer />;
    case "stopwatch":
      return <Stopwatch />;
    case "countdown-timer":
      return <CountdownTimer />;
    case "world-clock":
      return <WorldClock />;
    case "tts":
      return <TextToSpeech />;
    case "stt":
      return <SpeechToText />;
    case "emoji-picker":
      return <EmojiPicker />;
    case "symbol-picker":
      return <SymbolPicker />;
    case "browser-info":
      return <BrowserInfo />;
    case "screen-ruler":
      return <ScreenRuler />;
    default:
      return (
        <div className="rounded-xl border border-line bg-card p-6 text-sm text-muted">
          This tool is being prepared. Try another tool in the meantime.
        </div>
      );
  }
}

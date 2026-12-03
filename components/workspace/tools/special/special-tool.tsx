"use client";

import type { Tool } from "@/lib/registry";
import { CryptoDispatcher } from "./crypto-tools";
import { SocialExtras } from "../social/social-extras";
import {
  CountdownTimer,
  PomodoroTimer,
  Stopwatch,
  WorldClock,
} from "./time-special";
import { EmojiSelector } from "./emoji-selector";
import {
  BrowserInfo,
  ScreenRuler,
  SpeechToText,
  SymbolPicker,
} from "./utility-special";
import { LocalVoice } from "./local-voice";

const socialOps = new Set([
  "x-payout",
  "invisible",
  "instagram-grid",
  "whatsapp-link",
  "share-links",
  "youtube-thumbnail",
  "youtube-timestamp",
  "youtube-embed",
]);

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
  if (socialOps.has(tool.op)) return <SocialExtras tool={tool} />;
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
    case "local-tts":
      return <LocalVoice />;
    case "stt":
      return <SpeechToText />;
    case "emoji-picker":
      return <EmojiSelector />;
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

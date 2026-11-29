"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  CircleStop,
  Copy,
  Globe2,
  Info,
  Mic,
  Monitor,
  Play,
  Ruler,
  Search,
  Volume2,
} from "lucide-react";
import { OutputPanel, StatusLine } from "../../shared/ui";
import { ThemedSelect } from "../../shared/themed-select";
import { cn } from "@/lib/utils";

export function TextToSpeech() {
  const [text, setText] = useState(
    "A good tool should get out of the way. This text is being read by your browser, not an API.",
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = useState("");
  const [rate, setRate] = useState(1);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    const load = () => {
      const list = window.speechSynthesis?.getVoices() ?? [];
      setVoices(list);
      if (!voiceName && list[0]) setVoiceName(list[0].name);
    };
    load();
    window.speechSynthesis?.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis?.removeEventListener("voiceschanged", load);
      window.speechSynthesis?.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function speak() {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find((item) => item.name === voiceName);
    if (voice) utterance.voice = voice;
    utterance.rate = rate;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={9}
          className="w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 text-sm leading-relaxed outline-none focus:border-ink/40"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className="text-[11px] text-muted">Voice</span>
            <ThemedSelect
              value={voiceName}
              onChange={setVoiceName}
              options={
                voices.length
                  ? voices.map((voice) => ({
                      value: voice.name,
                      label: voice.name,
                    }))
                  : [{ value: "", label: "System default voice" }]
              }
              ariaLabel="Speech voice"
              placeholder="System voice"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-[11px] text-muted">Speed · {rate}×</span>
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.1}
              value={rate}
              onChange={(event) => setRate(Number(event.target.value))}
              className="h-10 w-full"
            />
          </label>
        </div>
        <div className="flex gap-2">
          <button
            onClick={speak}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-ink text-sm font-medium text-paper"
          >
            <Volume2 className="h-4 w-4" />{" "}
            {speaking ? "Speaking…" : "Read aloud"}
          </button>
          <button
            onClick={() => {
              window.speechSynthesis?.cancel();
              setSpeaking(false);
            }}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-ink/20 px-4 text-sm"
          >
            <CircleStop className="h-4 w-4" /> Stop
          </button>
        </div>
        <p className="text-[11px] leading-relaxed text-muted">
          Uses the voices installed on your device via the Web Speech API. No
          text is sent to a server.
        </p>
      </div>
      <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-ink/10 bg-ink p-8 text-center text-paper">
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-lime/10">
          <Volume2
            className={cn("h-9 w-9 text-lime", speaking && "animate-pulse")}
          />
        </div>
        <p className="mt-6 font-mono text-xs text-paper/50">
          {text.length} characters
        </p>
        <p className="mt-2 max-w-xs text-sm text-paper/70">
          {(() => {
            const words = text.trim() ? text.trim().split(/\s+/).length : 0;
            const mins = Math.max(1, Math.round(words / 160));
            return `About ${mins} minute${mins === 1 ? "" : "s"} of listening.`;
          })()}
        </p>
      </div>
    </div>
  );
}

type RecognitionEvent = {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
};
type Recognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

export function SpeechToText() {
  const [text, setText] = useState("");
  const [interim, setInterim] = useState("");
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const recognitionRef = useRef<Recognition | null>(null);

  function start() {
    setError("");
    const Ctor =
      (
        window as unknown as {
          SpeechRecognition?: new () => Recognition;
          webkitSpeechRecognition?: new () => Recognition;
        }
      ).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => Recognition })
        .webkitSpeechRecognition;
    if (!Ctor) {
      setError(
        "Speech recognition is not available in this browser. Try Chrome or Edge.",
      );
      return;
    }
    const recognition = new Ctor();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      let final = "";
      let current = "";
      for (
        let index = event.resultIndex;
        index < event.results.length;
        index++
      ) {
        const result = event.results[index];
        if (result.isFinal) final += result[0].transcript;
        else current += result[0].transcript;
      }
      if (final)
        setText((value) => `${value}${value ? " " : ""}${final.trim()}`);
      setInterim(current);
    };
    recognition.onerror = (event) => {
      setError(
        event.error === "not-allowed"
          ? "Microphone access was refused."
          : `Recognition error: ${event.error ?? "unknown"}`,
      );
      setListening(false);
    };
    recognition.onend = () => {
      setListening(false);
      setInterim("");
    };
    recognition.start();
    setListening(true);
  }

  function stop() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="flex flex-col items-center rounded-2xl border border-ink/10 bg-ink p-8 text-paper">
          <button
            onClick={listening ? stop : start}
            className={cn(
              "flex h-20 w-20 items-center justify-center rounded-full transition",
              listening ? "bg-coral text-white" : "bg-lime text-ink",
            )}
          >
            {listening ? (
              <CircleStop className="h-7 w-7" />
            ) : (
              <Mic className="h-7 w-7" />
            )}
          </button>
          <p className="mt-4 text-sm">
            {listening ? "Listening…" : "Tap to dictate"}
          </p>
          <p className="mt-1 text-[10px] text-paper/40">
            Uses your browser’s speech engine
          </p>
        </div>
        <StatusLine
          error={error}
          success={text ? "Transcript captured locally." : undefined}
        />
      </div>
      <div className="space-y-3">
        <OutputPanel
          text={text + (interim ? ` ${interim}` : "")}
          filename="transcript.txt"
          label="Transcript"
          rows={12}
          placeholder="Your words will appear here."
        />
        <button
          onClick={() => {
            setText("");
            setInterim("");
          }}
          className="text-[11px] text-muted underline decoration-line underline-offset-2 hover:text-ink"
        >
          Clear transcript
        </button>
        <p className="text-[11px] leading-relaxed text-muted">
          Some browsers send audio to their speech service to transcribe. If
          that matters, use a browser with on-device recognition or skip this
          tool.
        </p>
      </div>
    </div>
  );
}

const EMOJIS = [
  ["😀", "grin happy smile"],
  ["😂", "laugh tears funny"],
  ["🥹", "holding back tears"],
  ["😍", "love heart eyes"],
  ["😎", "cool sunglasses"],
  ["🤔", "think question"],
  ["🫠", "melting"],
  ["😴", "sleep tired"],
  ["🤯", "mind blown"],
  ["🥳", "party celebrate"],
  ["❤️", "love heart red"],
  ["🧡", "orange heart"],
  ["💛", "yellow heart"],
  ["💚", "green heart"],
  ["💙", "blue heart"],
  ["💜", "purple heart"],
  ["🖤", "black heart"],
  ["🤍", "white heart"],
  ["💔", "broken heart"],
  ["👍", "thumbs up yes"],
  ["👎", "thumbs down no"],
  ["👏", "clap applause"],
  ["🙌", "hands up celebrate"],
  ["🤝", "handshake deal"],
  ["🫶", "heart hands"],
  ["✌️", "peace victory"],
  ["🤞", "fingers crossed luck"],
  ["👋", "wave hello"],
  ["🔥", "fire hot"],
  ["✨", "sparkles magic"],
  ["💡", "idea lightbulb"],
  ["⚡", "lightning fast"],
  ["🎉", "party tada"],
  ["🎨", "art design"],
  ["📸", "camera photo"],
  ["🎬", "clapper video"],
  ["🎧", "headphones audio"],
  ["🎵", "music note"],
  ["💻", "laptop code"],
  ["📱", "phone mobile"],
  ["🖥️", "desktop computer"],
  ["⌨️", "keyboard"],
  ["🖱️", "mouse"],
  ["🛠️", "tools build"],
  ["⚙️", "gear settings"],
  ["🧩", "puzzle piece"],
  ["🚀", "rocket launch"],
  ["📈", "chart up growth"],
  ["📉", "chart down loss"],
  ["💰", "money bag"],
  ["💸", "money wings spend"],
  ["💳", "credit card"],
  ["🧾", "receipt invoice"],
  ["🛒", "cart shop"],
  ["🏷️", "tag price"],
  ["📦", "package box"],
  ["🎁", "gift"],
  ["📚", "books read"],
  ["✍️", "write pen"],
  ["📝", "memo note"],
  ["📄", "page document"],
  ["📊", "bar chart data"],
  ["📋", "clipboard"],
  ["📌", "pin"],
  ["🔍", "search magnify"],
  ["🔒", "lock secure"],
  ["🔑", "key password"],
  ["🛡️", "shield security"],
  ["🌿", "leaf plant"],
  ["🌱", "seedling grow"],
  ["🌞", "sun"],
  ["🌙", "moon night"],
  ["⭐", "star"],
  ["🌈", "rainbow"],
  ["☁️", "cloud"],
  ["🌊", "wave water"],
  ["🏔️", "mountain"],
  ["🌵", "cactus"],
  ["🍋", "lemon"],
  ["🍜", "noodles food"],
  ["🥑", "avocado"],
  ["☕", "coffee"],
  ["🍕", "pizza"],
  ["🍰", "cake"],
  ["🍫", "chocolate"],
  ["🥂", "champagne cheers"],
  ["🧊", "ice"],
  ["🍳", "egg cooking"],
  ["🏃", "run exercise"],
  ["💪", "strong muscle"],
  ["🧘", "yoga meditate"],
  ["🚴", "cycle bike"],
  ["🏋️", "weight lift"],
  ["✈️", "plane travel"],
  ["🧳", "luggage"],
  ["🌍", "world globe"],
  ["🏠", "home house"],
  ["🛋️", "sofa"],
  ["✅", "check done"],
  ["❌", "cross no"],
  ["⚠️", "warning"],
  ["❓", "question"],
  ["❗", "exclamation"],
  ["💬", "chat comment"],
  ["📣", "megaphone announce"],
  ["🔔", "bell notification"],
  ["⏰", "alarm time"],
  ["📅", "calendar date"],
  ["👀", "eyes look"],
  ["🧠", "brain smart"],
  ["🫡", "salute"],
  ["🤖", "robot ai"],
  ["👾", "alien game"],
  ["🧑‍💻", "technologist"],
  ["🧑‍🎨", "artist"],
  ["🧑‍🍳", "chef"],
  ["🧑‍🔬", "scientist"],
  ["🪄", "magic wand"],
];

const SYMBOLS: Record<string, string[]> = {
  Arrows: [
    "←",
    "→",
    "↑",
    "↓",
    "↔",
    "↕",
    "⇐",
    "⇒",
    "⇑",
    "⇓",
    "⇔",
    "↗",
    "↘",
    "↙",
    "↖",
    "↩",
    "↪",
    "⟵",
    "⟶",
    "⟷",
  ],
  Currency: [
    "$",
    "€",
    "£",
    "¥",
    "₹",
    "₽",
    "₩",
    "₪",
    "₫",
    "₴",
    "₦",
    "₱",
    "฿",
    "₺",
    "₡",
    "₲",
    "₵",
    "₸",
    "₼",
    "₾",
  ],
  Math: [
    "±",
    "×",
    "÷",
    "≠",
    "≈",
    "≤",
    "≥",
    "∞",
    "√",
    "∑",
    "∏",
    "∫",
    "∂",
    "∆",
    "∇",
    "∈",
    "∉",
    "⊂",
    "⊃",
    "∪",
    "∩",
    "∅",
    "π",
    "µ",
    "°",
    "‰",
    "¼",
    "½",
    "¾",
  ],
  Punctuation: [
    "—",
    "–",
    "…",
    "•",
    "·",
    "†",
    "‡",
    "§",
    "¶",
    "©",
    "®",
    "™",
    "°",
    "′",
    "″",
    "‹",
    "›",
    "«",
    "»",
    "¿",
    "¡",
    "„",
    "“",
    "”",
    "‘",
    "’",
  ],
  Shapes: [
    "●",
    "○",
    "◐",
    "◑",
    "◒",
    "◓",
    "◔",
    "◕",
    "■",
    "□",
    "▪",
    "▫",
    "▲",
    "△",
    "▼",
    "▽",
    "◆",
    "◇",
    "★",
    "☆",
    "✦",
    "✧",
    "⬢",
    "⬡",
  ],
  Misc: [
    "✓",
    "✔",
    "✗",
    "✘",
    "☐",
    "☑",
    "☒",
    "♠",
    "♣",
    "♥",
    "♦",
    "♪",
    "♫",
    "♬",
    "☀",
    "☂",
    "☃",
    "⚑",
    "⚡",
    "⌘",
    "⌥",
    "⇧",
    "⌫",
    "⏎",
    "⎋",
  ],
};

export function EmojiPicker() {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");
  const filtered = EMOJIS.filter(
    ([emoji, words]) =>
      !query || words.includes(query.toLowerCase()) || emoji === query,
  );
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 rounded-xl border border-ink/15 bg-card px-3">
        <Search className="h-4 w-4 text-muted" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search emojis — heart, fire, work…"
          className="h-11 w-full bg-transparent text-sm outline-none"
        />
      </div>
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-10 lg:grid-cols-[repeat(14,minmax(0,1fr))]">
        {filtered.map(([emoji, words]) => (
          <button
            key={emoji}
            onClick={async () => {
              await navigator.clipboard.writeText(emoji);
              setCopied(emoji);
              setTimeout(() => setCopied(""), 1200);
            }}
            title={words}
            className={cn(
              "flex aspect-square items-center justify-center rounded-lg border border-line bg-card text-2xl transition hover:-translate-y-0.5 hover:border-ink/30",
              copied === emoji && "border-ink bg-lime",
            )}
          >
            {emoji}
          </button>
        ))}
      </div>
      <p className="text-[11px] text-muted">
        Click an emoji to copy it. {filtered.length} shown.
      </p>
    </div>
  );
}

export function SymbolPicker() {
  const [copied, setCopied] = useState("");
  return (
    <div className="space-y-6">
      {Object.entries(SYMBOLS).map(([group, symbols]) => (
        <div key={group}>
          <p className="mono-label mb-2 text-muted">{group}</p>
          <div className="flex flex-wrap gap-1.5">
            {symbols.map((symbol) => (
              <button
                key={symbol}
                onClick={async () => {
                  await navigator.clipboard.writeText(symbol);
                  setCopied(symbol);
                  setTimeout(() => setCopied(""), 1200);
                }}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-card text-lg transition hover:border-ink/30",
                  copied === symbol && "border-ink bg-lime",
                )}
              >
                {symbol}
              </button>
            ))}
          </div>
        </div>
      ))}
      <p className="text-[11px] text-muted">
        Click to copy. Every symbol is plain Unicode and can be pasted anywhere.
      </p>
    </div>
  );
}

export function BrowserInfo() {
  const [info, setInfo] = useState<Array<[string, string]>>([]);
  const [caps, setCaps] = useState<Array<[string, boolean]>>([]);

  useEffect(() => {
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      userAgentData?: { platform?: string; mobile?: boolean };
    };
    setInfo([
      ["User agent", nav.userAgent],
      ["Language", nav.language],
      ["Platform", nav.userAgentData?.platform ?? nav.platform],
      ["Mobile", nav.userAgentData?.mobile ? "Yes" : "No"],
      ["CPU threads", String(nav.hardwareConcurrency ?? "unknown")],
      [
        "Device memory",
        nav.deviceMemory ? `${nav.deviceMemory} GB` : "not exposed",
      ],
      ["Viewport", `${window.innerWidth} × ${window.innerHeight}`],
      ["Screen", `${screen.width} × ${screen.height}`],
      ["Pixel ratio", `${window.devicePixelRatio}×`],
      ["Colour depth", `${screen.colorDepth}-bit`],
      ["Time zone", Intl.DateTimeFormat().resolvedOptions().timeZone],
      ["Language locale", Intl.DateTimeFormat().resolvedOptions().locale],
      ["Online", navigator.onLine ? "Yes" : "No"],
      ["Cookies", navigator.cookieEnabled ? "Enabled" : "Disabled"],
      ["Touch points", String(navigator.maxTouchPoints)],
    ]);
    setCaps([
      ["Web Crypto", "crypto" in window && "subtle" in crypto],
      [
        "Canvas",
        (() => {
          try {
            return Boolean(document.createElement("canvas").getContext("2d"));
          } catch {
            return false;
          }
        })(),
      ],
      ["Web Audio", "AudioContext" in window],
      ["MediaRecorder", "MediaRecorder" in window],
      [
        "WebGL",
        (() => {
          try {
            return Boolean(
              document.createElement("canvas").getContext("webgl2") ||
              document.createElement("canvas").getContext("webgl"),
            );
          } catch {
            return false;
          }
        })(),
      ],
      ["Speech synthesis", "speechSynthesis" in window],
      [
        "Speech recognition",
        "SpeechRecognition" in window || "webkitSpeechRecognition" in window,
      ],
      ["BarcodeDetector", "BarcodeDetector" in window],
      ["Clipboard API", Boolean(navigator.clipboard)],
      ["Service workers", "serviceWorker" in navigator],
      [
        "Reduced motion",
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      ],
      ["Dark mode", window.matchMedia("(prefers-color-scheme: dark)").matches],
    ]);
  }, []);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="overflow-hidden rounded-xl border border-ink/10 bg-card">
        <div className="border-b border-line bg-paper/60 px-4 py-3">
          <p className="mono-label text-muted">Browser & device</p>
        </div>
        <div className="divide-y divide-line/70">
          {info.map(([key, value]) => (
            <div
              key={key}
              className="flex items-start justify-between gap-6 px-4 py-2.5"
            >
              <span className="text-[11px] text-muted">{key}</span>
              <span className="max-w-[65%] break-words text-right font-mono text-[10px] leading-relaxed">
                {value}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-ink/10 bg-card">
        <div className="border-b border-line bg-paper/60 px-4 py-3">
          <p className="mono-label text-muted">Capabilities</p>
        </div>
        <div className="divide-y divide-line/70">
          {caps.map(([key, supported]) => (
            <div
              key={key}
              className="flex items-center justify-between px-4 py-2.5"
            >
              <span className="text-[11px]">{key}</span>
              <span
                className={
                  supported
                    ? "inline-flex items-center gap-1.5 text-[10px] font-medium"
                    : "inline-flex items-center gap-1.5 text-[10px] text-muted"
                }
              >
                {supported ? (
                  <>
                    <Check className="h-3 w-3" /> Available
                  </>
                ) : (
                  "Unavailable"
                )}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ScreenRuler() {
  const [length, setLength] = useState(420);
  const [vertical, setVertical] = useState(false);
  const [dragging, setDragging] = useState(false);
  const px = length;
  const cm = (px / 96) * 2.54;
  const inches = px / 96;

  useEffect(() => {
    if (!dragging) return;
    const move = (event: PointerEvent) => {
      const value = vertical ? event.clientY : event.clientX;
      setLength(
        Math.max(
          40,
          Math.min(vertical ? 900 : 1200, value - (vertical ? 200 : 240)),
        ),
      );
    };
    const up = () => setDragging(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [dragging, vertical]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Ruler className="h-4 w-4 text-muted" />
          <p className="text-sm font-medium">Drag the handle to measure</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setVertical((value) => !value)}
            className="rounded-full border border-line bg-card px-3 py-1.5 text-[11px]"
          >
            {vertical ? "Vertical" : "Horizontal"}
          </button>
          <span className="rounded-full bg-ink px-3 py-1.5 font-mono text-[11px] text-lime">
            {px}px · {cm.toFixed(1)}cm · {inches.toFixed(2)}in
          </span>
        </div>
      </div>
      <div className="relative flex min-h-[520px] items-center justify-center overflow-hidden rounded-xl border border-ink/10 bg-paper-2 dot-grid">
        <div
          className={cn("relative flex", vertical ? "flex-col" : "flex-row")}
        >
          <div
            className={cn(
              "relative rounded-lg border border-ink/20 bg-card shadow-sm",
              vertical ? "w-28" : "h-28",
            )}
            style={vertical ? { height: length } : { width: length }}
          >
            <div
              className={cn(
                "absolute flex items-start",
                vertical
                  ? "left-0 top-0 h-full w-full flex-col justify-between px-2 py-1"
                  : "left-0 top-0 flex h-full w-full justify-between px-1 py-2",
              )}
            >
              {Array.from({ length: Math.floor(length / 10) + 1 })
                .slice(0, 200)
                .map((_, index) => index * 10)
                .map((tick) => (
                  <span
                    key={tick}
                    className={vertical ? "h-px bg-ink/40" : "w-px bg-ink/40"}
                    style={{
                      [vertical ? "width" : "height"]:
                        tick % 50 === 0 ? 18 : tick % 20 === 0 ? 12 : 7,
                    }}
                  />
                ))}
            </div>
            <span className="absolute left-2 top-2 font-mono text-[8px] text-muted">
              0
            </span>
            <span
              className={cn(
                "absolute font-mono text-[8px] text-muted",
                vertical ? "bottom-2 left-2" : "bottom-2 right-2",
              )}
            >
              {length}
            </span>
            <button
              onPointerDown={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              className={cn(
                "absolute rounded-full border-2 border-ink bg-lime shadow-md",
                vertical
                  ? "-bottom-4 left-1/2 h-5 w-5 -translate-x-1/2 cursor-ns-resize"
                  : "-right-4 top-1/2 h-5 w-5 -translate-y-1/2 cursor-ew-resize",
              )}
              aria-label="Drag to resize ruler"
            />
          </div>
          <div
            className={cn(
              "flex items-center justify-center",
              vertical ? "mt-6" : "ml-6",
            )}
          >
            <div className="rounded-xl border border-ink/10 bg-card px-4 py-3 text-center">
              <p className="serif text-3xl">{px}</p>
              <p className="mono-label mt-1 text-muted">pixels</p>
            </div>
          </div>
        </div>
      </div>
      <p className="text-[11px] leading-relaxed text-muted">
        CSS pixels assume 96 PPI and vary by display scaling. For physical print
        measurements, calibrate against a known object on screen.
      </p>
    </div>
  );
}

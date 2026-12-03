"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Plus, Search, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";

type EmojiCategory =
  | "smileys"
  | "hands"
  | "hearts"
  | "tech"
  | "objects"
  | "nature"
  | "symbols";

type EmojiEntry = {
  emoji: string;
  name: string;
  keywords: string;
  category: EmojiCategory;
  toneable?: boolean;
};

const CATEGORIES: Array<{ id: "all" | EmojiCategory; label: string }> = [
  { id: "all", label: "All" },
  { id: "smileys", label: "Smileys" },
  { id: "hands", label: "Hands" },
  { id: "hearts", label: "Hearts & Vibes" },
  { id: "tech", label: "Work & Tech" },
  { id: "objects", label: "Objects" },
  { id: "nature", label: "Nature & Food" },
  { id: "symbols", label: "Symbols" },
];

const SKIN_TONES = [
  { id: "", label: "Default", swatch: "#facc15" },
  { id: "\u{1F3FB}", label: "Light", swatch: "#f7d7c4" },
  { id: "\u{1F3FC}", label: "Medium-Light", swatch: "#e0ac69" },
  { id: "\u{1F3FD}", label: "Medium", swatch: "#c68642" },
  { id: "\u{1F3FE}", label: "Medium-Dark", swatch: "#8d5524" },
  { id: "\u{1F3FF}", label: "Dark", swatch: "#4a2c18" },
] as const;

const EMOJI_CATALOG: EmojiEntry[] = [
  // Smileys
  { emoji: "😀", name: "Grinning", keywords: "smile happy grin joy", category: "smileys" },
  { emoji: "😁", name: "Beaming", keywords: "smile happy teeth excited", category: "smileys" },
  { emoji: "😂", name: "Joy", keywords: "laugh cry funny lol haha", category: "smileys" },
  { emoji: "🤣", name: "ROFL", keywords: "laugh rolling floor funny", category: "smileys" },
  { emoji: "😊", name: "Blush", keywords: "smile warm kind happy", category: "smileys" },
  { emoji: "😇", name: "Halo", keywords: "angel innocent blessed", category: "smileys" },
  { emoji: "🙂", name: "Slight smile", keywords: "smile ok polite", category: "smileys" },
  { emoji: "😉", name: "Wink", keywords: "flirt joke playful", category: "smileys" },
  { emoji: "😍", name: "Heart eyes", keywords: "love adore crush wow", category: "smileys" },
  { emoji: "🥰", name: "Smiling hearts", keywords: "love cute warm adore", category: "smileys" },
  { emoji: "🤩", name: "Star struck", keywords: "wow amazed excited star", category: "smileys" },
  { emoji: "😘", name: "Blowing kiss", keywords: "kiss love heart", category: "smileys" },
  { emoji: "😋", name: "Yum", keywords: "delicious food tasty", category: "smileys" },
  { emoji: "😎", name: "Cool", keywords: "sunglasses chill confident", category: "smileys" },
  { emoji: "🤓", name: "Nerd", keywords: "glasses smart geek study", category: "smileys" },
  { emoji: "🧐", name: "Monocle", keywords: "inspect curious examine", category: "smileys" },
  { emoji: "🤔", name: "Thinking", keywords: "hmm wonder question idea", category: "smileys" },
  { emoji: "🫡", name: "Salute", keywords: "respect yes sir ok", category: "smileys" },
  { emoji: "🤗", name: "Hugging", keywords: "hug warm support", category: "smileys" },
  { emoji: "🤭", name: "Giggle", keywords: "oops secret shy", category: "smileys" },
  { emoji: "🤫", name: "Shushing", keywords: "quiet secret hush", category: "smileys" },
  { emoji: "😮", name: "Surprised", keywords: "wow shock open mouth", category: "smileys" },
  { emoji: "🤯", name: "Mind blown", keywords: "explode amazed crazy wow", category: "smileys" },
  { emoji: "🥳", name: "Party face", keywords: "celebrate birthday congrats", category: "smileys" },
  { emoji: "😅", name: "Sweat smile", keywords: "nervous relief phew", category: "smileys" },
  { emoji: "😬", name: "Grimace", keywords: "awkward yikes nervous", category: "smileys" },
  { emoji: "😌", name: "Relieved", keywords: "calm peaceful zen", category: "smileys" },
  { emoji: "😴", name: "Sleeping", keywords: "tired zzz nap night", category: "smileys" },
  { emoji: "😢", name: "Crying", keywords: "sad tear hurt", category: "smileys" },
  { emoji: "😭", name: "Sobbing", keywords: "cry sad emotional laugh", category: "smileys" },
  { emoji: "😤", name: "Triumph", keywords: "huff proud determined", category: "smileys" },
  { emoji: "😡", name: "Angry", keywords: "mad furious rage", category: "smileys" },
  { emoji: "👀", name: "Eyes", keywords: "look watch see peek", category: "smileys" },
  { emoji: "🫠", name: "Melting", keywords: "hot awkward overwhelmed", category: "smileys" },

  // Hands & People
  { emoji: "👋", name: "Wave", keywords: "hello hi bye welcome", category: "hands", toneable: true },
  { emoji: "👍", name: "Thumbs up", keywords: "yes good approve like ok", category: "hands", toneable: true },
  { emoji: "👎", name: "Thumbs down", keywords: "no bad dislike", category: "hands", toneable: true },
  { emoji: "👏", name: "Clap", keywords: "applause bravo congrats", category: "hands", toneable: true },
  { emoji: "🙌", name: "Raising hands", keywords: "celebrate hooray yay", category: "hands", toneable: true },
  { emoji: "🤝", name: "Handshake", keywords: "deal partner agree", category: "hands" },
  { emoji: "🙏", name: "Folded hands", keywords: "thanks please pray grateful", category: "hands", toneable: true },
  { emoji: "✌️", name: "Peace", keywords: "victory two chill", category: "hands", toneable: true },
  { emoji: "🤞", name: "Crossed fingers", keywords: "luck hope wish", category: "hands", toneable: true },
  { emoji: "👌", name: "OK hand", keywords: "perfect nice fine", category: "hands", toneable: true },
  { emoji: "🤌", name: "Pinched fingers", keywords: "chef kiss perfect italian", category: "hands", toneable: true },
  { emoji: "💪", name: "Flexed bicep", keywords: "strong gym power work", category: "hands", toneable: true },
  { emoji: "🫶", name: "Heart hands", keywords: "love care appreciate", category: "hands", toneable: true },
  { emoji: "👉", name: "Point right", keywords: "arrow link look here", category: "hands", toneable: true },
  { emoji: "👇", name: "Point down", keywords: "below thread comments link", category: "hands", toneable: true },
  { emoji: "👆", name: "Point up", keywords: "above this agree", category: "hands", toneable: true },
  { emoji: "✍️", name: "Writing hand", keywords: "write note blog edit", category: "hands", toneable: true },
  { emoji: "🙋", name: "Raising hand", keywords: "question me volunteer", category: "hands", toneable: true },
  { emoji: "🤷", name: "Shrug", keywords: "dunno whatever idk", category: "hands", toneable: true },
  { emoji: "🤦", name: "Facepalm", keywords: "doh mistake sigh", category: "hands", toneable: true },

  // Hearts & Vibes
  { emoji: "❤️", name: "Red heart", keywords: "love heart like", category: "hearts" },
  { emoji: "🧡", name: "Orange heart", keywords: "love warm autumn", category: "hearts" },
  { emoji: "💛", name: "Yellow heart", keywords: "love friend happy", category: "hearts" },
  { emoji: "💚", name: "Green heart", keywords: "love nature eco", category: "hearts" },
  { emoji: "💙", name: "Blue heart", keywords: "love trust calm", category: "hearts" },
  { emoji: "💜", name: "Purple heart", keywords: "love vibe royal", category: "hearts" },
  { emoji: "🖤", name: "Black heart", keywords: "love dark minimal", category: "hearts" },
  { emoji: "🤍", name: "White heart", keywords: "love pure clean", category: "hearts" },
  { emoji: "🔥", name: "Fire", keywords: "hot lit trending awesome", category: "hearts" },
  { emoji: "✨", name: "Sparkles", keywords: "magic shine new clean aesthetic", category: "hearts" },
  { emoji: "⚡", name: "Lightning", keywords: "fast quick power energy", category: "hearts" },
  { emoji: "💥", name: "Boom", keywords: "impact launch big bang", category: "hearts" },
  { emoji: "🎉", name: "Party popper", keywords: "celebrate launch congrats", category: "hearts" },
  { emoji: "🎊", name: "Confetti", keywords: "celebrate party win", category: "hearts" },
  { emoji: "💯", name: "100", keywords: "perfect agree true score", category: "hearts" },
  { emoji: "👑", name: "Crown", keywords: "king queen best top", category: "hearts" },
  { emoji: "🏆", name: "Trophy", keywords: "win award champion best", category: "hearts" },
  { emoji: "🥇", name: "Gold medal", keywords: "first place winner top", category: "hearts" },
  { emoji: "💎", name: "Gem", keywords: "diamond rare valuable", category: "hearts" },
  { emoji: "🌟", name: "Glowing star", keywords: "star favorite featured", category: "hearts" },
  { emoji: "💫", name: "Dizzy star", keywords: "magic sparkle vibe", category: "hearts" },
  { emoji: "🎯", name: "Bullseye", keywords: "target goal focus hit", category: "hearts" },

  // Work & Tech
  { emoji: "🚀", name: "Rocket", keywords: "launch ship startup fast", category: "tech" },
  { emoji: "💻", name: "Laptop", keywords: "code dev computer work", category: "tech" },
  { emoji: "🖥️", name: "Desktop", keywords: "screen monitor computer", category: "tech" },
  { emoji: "📱", name: "Phone", keywords: "mobile app smartphone", category: "tech" },
  { emoji: "⌨️", name: "Keyboard", keywords: "type code write", category: "tech" },
  { emoji: "🛠️", name: "Tools", keywords: "build fix utils settings", category: "tech" },
  { emoji: "⚙️", name: "Gear", keywords: "settings config system", category: "tech" },
  { emoji: "🧠", name: "Brain", keywords: "ai smart think idea", category: "tech" },
  { emoji: "🤖", name: "Robot", keywords: "ai bot automation", category: "tech" },
  { emoji: "💡", name: "Lightbulb", keywords: "idea tip insight bright", category: "tech" },
  { emoji: "📈", name: "Chart up", keywords: "growth metrics analyticsstonks", category: "tech" },
  { emoji: "📊", name: "Bar chart", keywords: "data stats report", category: "tech" },
  { emoji: "📌", name: "Pushpin", keywords: "pin important save note", category: "tech" },
  { emoji: "📎", name: "Paperclip", keywords: "attach file link", category: "tech" },
  { emoji: "📝", name: "Memo", keywords: "note write doc edit", category: "tech" },
  { emoji: "📄", name: "Document", keywords: "file pdf page", category: "tech" },
  { emoji: "📁", name: "Folder", keywords: "files directory organize", category: "tech" },
  { emoji: "🔒", name: "Locked", keywords: "private secure password safe", category: "tech" },
  { emoji: "🔓", name: "Unlocked", keywords: "open free access", category: "tech" },
  { emoji: "🔑", name: "Key", keywords: "password access secret", category: "tech" },
  { emoji: "🔗", name: "Link", keywords: "url website share", category: "tech" },
  { emoji: "📧", name: "Email", keywords: "mail newsletter contact", category: "tech" },
  { emoji: "📅", name: "Calendar", keywords: "date schedule event", category: "tech" },
  { emoji: "⏱️", name: "Stopwatch", keywords: "fast timer speed", category: "tech" },
  { emoji: "🎨", name: "Palette", keywords: "design art color studio", category: "tech" },
  { emoji: "🎬", name: "Clapperboard", keywords: "video film studio movie", category: "tech" },
  { emoji: "📸", name: "Camera", keywords: "photo screenshot capture", category: "tech" },
  { emoji: "🎧", name: "Headphones", keywords: "audio music podcast", category: "tech" },
  { emoji: "🎙️", name: "Microphone", keywords: "voice podcast record", category: "tech" },
  { emoji: "🧵", name: "Thread", keywords: "twitter x thread story", category: "tech" },

  // Objects
  { emoji: "📢", name: "Loudspeaker", keywords: "announce news update", category: "objects" },
  { emoji: "🔔", name: "Bell", keywords: "notify subscribe alert", category: "objects" },
  { emoji: "🎁", name: "Gift", keywords: "free bonus present", category: "objects" },
  { emoji: "💸", name: "Money wings", keywords: "cash pay spend finance", category: "objects" },
  { emoji: "💰", name: "Money bag", keywords: "rich profit revenue", category: "objects" },
  { emoji: "💳", name: "Credit card", keywords: "pay checkout billing", category: "objects" },
  { emoji: "📚", name: "Books", keywords: "learn guide read docs", category: "objects" },
  { emoji: "🔖", name: "Bookmark", keywords: "save later read", category: "objects" },
  { emoji: "🏷️", name: "Label", keywords: "tag price deal", category: "objects" },
  { emoji: "🧭", name: "Compass", keywords: "guide explore navigate", category: "objects" },
  { emoji: "🗺️", name: "Map", keywords: "roadmap travel plan", category: "objects" },
  { emoji: "✈️", name: "Airplane", keywords: "travel flight trip", category: "objects" },
  { emoji: "🌍", name: "Globe", keywords: "world web global earth", category: "objects" },
  { emoji: "🏠", name: "House", keywords: "home remote local", category: "objects" },

  // Nature & Food
  { emoji: "☀️", name: "Sun", keywords: "morning bright summer", category: "nature" },
  { emoji: "🌙", name: "Moon", keywords: "night dark mode sleep", category: "nature" },
  { emoji: "🌈", name: "Rainbow", keywords: "color pride vibrant", category: "nature" },
  { emoji: "🌊", name: "Wave", keywords: "ocean flow surf", category: "nature" },
  { emoji: "🌿", name: "Herb", keywords: "plant nature fresh green", category: "nature" },
  { emoji: "🌱", name: "Seedling", keywords: "grow start new", category: "nature" },
  { emoji: "🌸", name: "Cherry blossom", keywords: "flower pink spring aesthetic", category: "nature" },
  { emoji: "☕", name: "Coffee", keywords: "morning work cafe", category: "nature" },
  { emoji: "🍵", name: "Matcha", keywords: "tea green calm", category: "nature" },
  { emoji: "🍕", name: "Pizza", keywords: "food party lunch", category: "nature" },
  { emoji: "🍔", name: "Burger", keywords: "food dinner", category: "nature" },
  { emoji: "🍜", name: "Ramen", keywords: "noodles food warm", category: "nature" },
  { emoji: "🍰", name: "Cake", keywords: "birthday dessert sweet", category: "nature" },
  { emoji: "🥂", name: "Cheers", keywords: "toast celebrate drink", category: "nature" },

  // Symbols
  { emoji: "✅", name: "Check mark", keywords: "done yes verified ok", category: "symbols" },
  { emoji: "❌", name: "Cross mark", keywords: "no wrong cancel error", category: "symbols" },
  { emoji: "⚠️", name: "Warning", keywords: "alert caution important", category: "symbols" },
  { emoji: "❗", name: "Exclamation", keywords: "important alert notice", category: "symbols" },
  { emoji: "❓", name: "Question", keywords: "ask help faq", category: "symbols" },
  { emoji: "🆕", name: "NEW", keywords: "launch fresh update", category: "symbols" },
  { emoji: "🆓", name: "FREE", keywords: "free open zero cost", category: "symbols" },
  { emoji: "🔝", name: "TOP", keywords: "best top up", category: "symbols" },
  { emoji: "➡️", name: "Right arrow", keywords: "next go link", category: "symbols" },
  { emoji: "⬇️", name: "Down arrow", keywords: "below download", category: "symbols" },
  { emoji: "⬆️", name: "Up arrow", keywords: "up growth top", category: "symbols" },
  { emoji: "🔄", name: "Refresh", keywords: "sync loop repeat", category: "symbols" },
  { emoji: "➕", name: "Plus", keywords: "add more extra", category: "symbols" },
  { emoji: "➖", name: "Minus", keywords: "remove subtract", category: "symbols" },
  { emoji: "🔴", name: "Red circle", keywords: "live dot stop", category: "symbols" },
  { emoji: "🟢", name: "Green circle", keywords: "online go active", category: "symbols" },
  { emoji: "🔵", name: "Blue circle", keywords: "dot info", category: "symbols" },
  { emoji: "🟡", name: "Yellow circle", keywords: "dot warn", category: "symbols" },
];

const RECENT_KEY = "utils-emoji-recent";

function loadRecents(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function applySkinTone(entry: EmojiEntry, tone: string): string {
  if (!tone || !entry.toneable) return entry.emoji;
  // Strip variation selector-16 before appending Fitzpatrick skin tone modifier
  return entry.emoji.replace(/\uFE0F$/, "") + tone;
}

export function EmojiSelector() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | EmojiCategory>("all");
  const [skinTone, setSkinTone] = useState<string>("");
  const [copied, setCopied] = useState("");
  const [combo, setCombo] = useState("");
  const [comboCopied, setComboCopied] = useState(false);
  const [recents, setRecents] = useState<string[]>(() => loadRecents());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EMOJI_CATALOG.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.emoji === q
      );
    });
  }, [query, category]);

  async function pickEmoji(char: string, addToCombo = false) {
    setRecents((prev) => {
      const next = [char, ...prev.filter((e) => e !== char)].slice(0, 14);
      try {
        window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors.
      }
      return next;
    });

    if (addToCombo) {
      setCombo((prev) => prev + char);
      return;
    }

    try {
      await navigator.clipboard.writeText(char);
      setCopied(char);
      setTimeout(() => setCopied((cur) => (cur === char ? "" : cur)), 1300);
    } catch {
      // Clipboard unavailable.
    }
  }

  async function copyCombo() {
    if (!combo) return;
    try {
      await navigator.clipboard.writeText(combo);
      setComboCopied(true);
      setTimeout(() => setComboCopied(false), 1400);
    } catch {
      // Clipboard unavailable.
    }
  }

  return (
    <div className="space-y-4">
      {/* Search + Skin tone bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-ink/15 bg-card px-3">
          <Search className="h-4 w-4 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search emojis — rocket, fire, heart, check, launch…"
            className="h-11 w-full bg-transparent text-sm outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="rounded p-1 text-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div
          className="flex items-center gap-1 rounded-xl border border-line bg-card px-2.5 py-2"
          aria-label="Skin tone"
        >
          <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
            Tone
          </span>
          {SKIN_TONES.map((tone) => (
            <button
              key={tone.label}
              type="button"
              onClick={() => setSkinTone(tone.id)}
              title={tone.label}
              aria-label={`Skin tone: ${tone.label}`}
              aria-pressed={skinTone === tone.id}
              className={cn(
                "h-5 w-5 rounded-full border transition",
                skinTone === tone.id
                  ? "scale-110 border-ink ring-2 ring-brand/40"
                  : "border-line hover:scale-105",
              )}
              style={{ backgroundColor: tone.swatch }}
            />
          ))}
        </div>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={cn(
              "rounded-full border px-3 py-1 text-[11px] font-medium transition",
              category === cat.id
                ? "border-ink bg-ink text-paper"
                : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink",
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Combo tray (build multi-emoji strings like 🚀✨🔥) */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-paper/60 px-3 py-2">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
          Combo tray
        </span>
        <input
          type="text"
          value={combo}
          onChange={(e) => setCombo(e.target.value)}
          placeholder="Click + on any emoji to build a combo (e.g. 🚀✨🔥)…"
          className="min-w-[160px] flex-1 bg-transparent text-base outline-none placeholder:text-xs placeholder:text-muted/70"
        />
        <button
          type="button"
          disabled={!combo}
          onClick={() => void copyCombo()}
          className="inline-flex items-center gap-1 rounded-lg bg-ink px-2.5 py-1.5 text-[11px] font-medium text-paper transition hover:bg-ink-soft disabled:opacity-35"
        >
          {comboCopied ? (
            <>
              <Check className="h-3 w-3 text-lime" /> Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 text-lime" /> Copy combo
            </>
          )}
        </button>
        {combo && (
          <button
            type="button"
            onClick={() => setCombo("")}
            aria-label="Clear combo"
            className="rounded-lg border border-line bg-card p-1.5 text-muted hover:text-coral"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Recently used */}
      {recents.length > 0 && !query && (
        <div className="space-y-1.5">
          <p className="mono-label text-muted">Recently copied</p>
          <div className="flex flex-wrap gap-1.5">
            {recents.map((char) => (
              <button
                key={char}
                type="button"
                onClick={() => void pickEmoji(char)}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-card text-xl transition hover:-translate-y-0.5 hover:border-ink/30",
                  copied === char && "border-ink bg-lime",
                )}
              >
                {char}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main emoji grid */}
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-12">
        {filtered.map((entry) => {
          const display = applySkinTone(entry, skinTone);
          const isCopied = copied === display;
          return (
            <div
              key={`${entry.category}-${entry.emoji}`}
              className={cn(
                "group relative flex aspect-square items-center justify-center rounded-xl border transition",
                isCopied
                  ? "border-ink bg-lime"
                  : "border-line bg-card hover:-translate-y-0.5 hover:border-ink/30",
              )}
            >
              <button
                type="button"
                onClick={() => void pickEmoji(display)}
                title={`${entry.name} — click to copy`}
                className="flex h-full w-full items-center justify-center text-2xl"
              >
                {display}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void pickEmoji(display, true);
                }}
                title={`Add ${entry.name} to combo tray`}
                aria-label={`Add ${entry.name} to combo tray`}
                className="absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-paper/90 text-muted opacity-0 shadow-sm transition group-hover:opacity-100 hover:bg-ink hover:text-paper"
              >
                <Plus className="h-2.5 w-2.5" />
              </button>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-muted">
        Click any emoji to copy immediately, or tap <strong>+</strong> to build
        a multi-emoji combo. {filtered.length} shown.
        {copied ? ` · Copied ${copied}` : ""}
      </p>
    </div>
  );
}

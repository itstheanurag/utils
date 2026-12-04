"use client";

import { useMemo, useState } from "react";
import {
  Accessibility,
  Check,
  Copy,
  Search,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import {
  DEFAULT_FONT_SAMPLE,
  fontPlatforms,
  fontStyleCategories,
  fontStyles,
  type FontStyleCategory,
} from "@/lib/ops/font-ops";
import { cn } from "@/lib/utils";

const QUICK_EMOJIS = ["✨", "🔥", "🚀", "⚡", "💡", "🎯", "❤️", "👇", "🙌", "✅"];

const FAV_KEY = "utils-social-fonts-favorites";

function loadFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(FAV_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function SocialFontGenerator() {
  const [text, setText] = useState(DEFAULT_FONT_SAMPLE);
  const [platform, setPlatform] = useState<string>(fontPlatforms[0].id);
  const [category, setCategory] = useState<"all" | FontStyleCategory>("all");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());

  const active =
    fontPlatforms.find((item) => item.id === platform) ?? fontPlatforms[0];

  function toggleFavorite(id: string) {
    setFavorites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [id, ...prev];
      try {
        window.localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  }

  async function copyStyle(id: string, value: string) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1500);
    } catch {
      // Clipboard unavailable.
    }
  }

  const visibleStyles = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = fontStyles.filter((style) => {
      if (category !== "all" && style.category !== category) return false;
      if (q && !style.label.toLowerCase().includes(q) && !style.id.includes(q)) {
        return false;
      }
      return true;
    });
    // Sort favorites to the top
    return [...list].sort((a, b) => {
      const af = favorites.includes(a.id) ? 0 : 1;
      const bf = favorites.includes(b.id) ? 0 : 1;
      return af - bf;
    });
  }, [category, query, favorites]);

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="font-input"
                className="text-[11px] font-medium text-ink/75"
              >
                Your text
              </label>
              {text && (
                <button
                  type="button"
                  onClick={() => setText("")}
                  className="inline-flex items-center gap-1 text-[10px] text-muted hover:text-ink"
                >
                  <X className="h-3 w-3" /> Clear
                </button>
              )}
            </div>
            <textarea
              id="font-input"
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={5}
              placeholder={DEFAULT_FONT_SAMPLE}
              className="w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 text-sm leading-relaxed outline-none focus:border-ink/40"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10px] text-muted">
                {text.length.toLocaleString()} characters
              </p>
              {text !== DEFAULT_FONT_SAMPLE && (
                <button
                  type="button"
                  onClick={() => setText(DEFAULT_FONT_SAMPLE)}
                  className="text-[10px] text-brand hover:underline"
                >
                  Use sample text
                </button>
              )}
            </div>
          </div>

          {/* Quick emoji accents */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-ink/75">
              Quick emoji accents
            </p>
            <div className="flex flex-wrap gap-1">
              {QUICK_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() =>
                    setText((prev) =>
                      prev ? `${prev.trimEnd()} ${emoji}` : emoji,
                    )
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-base transition hover:-translate-y-0.5 hover:border-ink/30"
                  title={`Append ${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-medium text-ink/75">Platform</p>
            <div className="flex flex-wrap gap-1.5">
              {fontPlatforms.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPlatform(item.id)}
                  className={
                    item.id === platform
                      ? "rounded-full border border-ink bg-ink px-3 py-1.5 text-[11px] font-medium text-paper"
                      : "rounded-full border border-line bg-card px-3 py-1.5 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
                  }
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="rounded-lg border border-line bg-paper/60 px-3 py-2 text-[11px] leading-relaxed text-muted">
              {active.tip}
            </p>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-line bg-paper/40 p-3 text-[11px] leading-relaxed text-muted">
            <Accessibility className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <p>
              These styles use standard Unicode characters so they paste into
              Instagram, X, LinkedIn, TikTok, and YouTube even when keyboards
              don&apos;t support font formatting.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {/* Category tabs + search */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {fontStyleCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[10px] font-medium transition",
                    category === cat.id
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink",
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative min-w-[150px] flex-1 sm:max-w-[200px]">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter styles…"
                className="h-8 w-full rounded-full border border-line bg-card pr-3 pl-8 text-[11px] outline-none focus:border-ink/40"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="mono-label text-muted">
              {visibleStyles.length} styles for {active.label}
            </p>
            <span className="rounded-full bg-lime/60 px-2 py-0.5 font-mono text-[9px] text-ink">
              click any card to copy
            </span>
          </div>

          <div className="max-h-[680px] space-y-2 overflow-y-auto pr-0.5">
            {visibleStyles.map((style) => {
              const previewSource = text.trim() || DEFAULT_FONT_SAMPLE;
              const styled = style.transform(previewSource);
              const isCopied = copiedId === style.id;
              const isFav = favorites.includes(style.id);

              return (
                <div
                  key={style.id}
                  onClick={() => void copyStyle(style.id, styled)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      void copyStyle(style.id, styled);
                    }
                  }}
                  className={cn(
                    "group cursor-pointer rounded-xl border p-3.5 transition",
                    isCopied
                      ? "border-brand bg-brand-soft/40"
                      : "border-line bg-card hover:border-ink/35",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <p className="mono-label text-muted">{style.label}</p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(style.id);
                        }}
                        aria-label={
                          isFav
                            ? `Unpin ${style.label}`
                            : `Pin ${style.label} to top`
                        }
                        className={cn(
                          "rounded p-0.5 transition",
                          isFav
                            ? "text-amber-500"
                            : "text-muted/40 opacity-0 group-hover:opacity-100 hover:text-ink",
                        )}
                      >
                        <Star
                          className="h-3.5 w-3.5"
                          fill={isFav ? "currentColor" : "none"}
                        />
                      </button>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition",
                        isCopied
                          ? "border-brand bg-brand text-white"
                          : "border-line bg-paper text-muted group-hover:border-ink/30 group-hover:text-ink",
                      )}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3 w-3" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy
                        </>
                      )}
                    </span>
                  </div>
                  <p className="mt-2 break-words text-[15px] leading-relaxed text-ink">
                    {styled}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-ink/10 bg-lime/40 p-3 text-[11px] leading-relaxed text-ink/75">
        <Sparkles className="h-4 w-4 shrink-0" />
        <p>
          Tip: paste the styled text directly into your {active.label} bio,
          caption, or comment. Pin your favourite styles with the star icon to
          keep them at the top.
        </p>
      </div>
    </div>
  );
}

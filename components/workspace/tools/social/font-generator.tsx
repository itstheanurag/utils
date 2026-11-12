"use client";

import { useState } from "react";
import { Accessibility, Sparkles } from "lucide-react";
import { fontPlatforms, fontStyles } from "@/lib/ops/font-ops";
import { CopyButton } from "../../shared/ui";

export function SocialFontGenerator() {
  const [text, setText] = useState("Make your captions stand out");
  const [platform, setPlatform] = useState<string>(fontPlatforms[0].id);
  const active =
    fontPlatforms.find((item) => item.id === platform) ?? fontPlatforms[0];

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="font-input"
              className="text-[11px] font-medium text-ink/75"
            >
              Text
            </label>
            <textarea
              id="font-input"
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={8}
              placeholder="Type the caption, bio or title you want to style…"
              className="w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 text-sm leading-relaxed outline-none focus:border-ink/40"
            />
            <p className="font-mono text-[10px] text-muted">
              {text.length.toLocaleString()} characters
            </p>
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
              These styles use Unicode characters, not fonts. Screen readers may
              read them differently, so use them for short accents rather than
              whole posts.
            </p>
          </div>

          <p className="text-[11px] leading-relaxed text-muted">
            Font styles work in captions, bios, titles and comments. Some
            platforms limit or strip unusual characters in specific fields.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="mono-label text-muted">
              {fontStyles.length} styles for {active.label}
            </p>
            <span className="rounded-full bg-lime/60 px-2 py-0.5 font-mono text-[9px] text-ink">
              tap copy
            </span>
          </div>

          <div className="max-h-[720px] space-y-2 overflow-y-auto pr-0.5">
            {fontStyles.map((style) => {
              const styled = text ? style.transform(text) : "";
              return (
                <div
                  key={style.id}
                  className="rounded-xl border border-line bg-card p-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="mono-label text-muted">{style.label}</p>
                    <CopyButton text={styled} />
                  </div>
                  <p className="mt-2 break-words text-sm leading-relaxed">
                    {styled || (
                      <span className="text-muted">
                        Type something to preview this style.
                      </span>
                    )}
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
          Tip: paste the styled text into your {active.label} caption or bio. For
          long posts, style only the opening line so the rest stays easy to read
          and search.
        </p>
      </div>
    </div>
  );
}

"use client";

import { useRef } from "react";
import { THEMES, MONO, tokenize, type Language } from "@/lib/ops/code-image";

export function CodePane({
  label,
  value,
  onChange,
  language,
  placeholder,
  readOnly = false,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  language?: Language;
  placeholder?: string;
  readOnly?: boolean;
}) {
  const overlay = useRef<HTMLPreElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const lines = value.split("\n");
  const palette = THEMES.find((theme) => theme.id === "ink-light")!;
  const style = {
    fontFamily: MONO,
    fontSize: 13,
    lineHeight: "24px",
    tabSize: 2,
    fontVariantLigatures: "none",
  } as const;
  return (
    <section className="coding-pane" aria-label={`${label} panel`}>
      <header>
        <span>{label}</span>
        <span className="font-mono text-[10px] text-muted">
          {language ?? "Plain text"}
        </span>
      </header>
      <div className="coding-editor">
        <div
          ref={gutter}
          aria-hidden="true"
          className="coding-gutter"
          style={style}
        >
          {lines.map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <pre
            ref={overlay}
            aria-hidden="true"
            className="coding-highlight"
            style={{ ...style, color: palette.text }}
          >
            {lines.map((line, i) => (
              <span key={i}>
                {(language
                  ? tokenize(line, language, palette)
                  : [{ text: line, color: palette.text }]
                ).map((token, j) => (
                  <span key={j} style={{ color: token.color }}>
                    {token.text}
                  </span>
                ))}
                {"\n"}
              </span>
            ))}
          </pre>
          <textarea
            aria-label={label}
            value={value}
            onChange={(event) => onChange?.(event.target.value)}
            readOnly={readOnly}
            placeholder={placeholder}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            className="coding-textarea"
            style={{ ...style, caretColor: palette.text }}
            onScroll={(event) => {
              if (overlay.current) {
                overlay.current.scrollTop = event.currentTarget.scrollTop;
                overlay.current.scrollLeft = event.currentTarget.scrollLeft;
              }
              if (gutter.current)
                gutter.current.scrollTop = event.currentTarget.scrollTop;
            }}
          />
        </div>
      </div>
      <footer>
        <span>
          {lines.length} {lines.length === 1 ? "line" : "lines"}
        </span>
        <span>{value.length.toLocaleString()} characters</span>
      </footer>
    </section>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Code2, Download, Moon, Sun, X } from "lucide-react";
import {
  BACKGROUNDS,
  CODE_THEME_PRESETS,
  applyCodeTheme,
  LANGUAGES,
  THEMES,
  STARTER_CONFIG,
  MONO,
  renderDocument,
  resizeCodeImageWidth,
  type VisualLine,
  slugify,
  type CodeConfig,
} from "@/lib/ops/code-image";
import { ThemedSelect } from "@/components/workspace/shared/themed-select";
import { downloadBlob } from "@/lib/utils";

type Format = "png" | "webp" | "jpg" | "jpeg" | "avif";
const PRESETS = CODE_THEME_PRESETS;

export function CodeImageTool() {
  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState<CodeConfig>({
    ...STARTER_CONFIG,
    theme: "ink",
    background: "paper",
    padding: 32,
    lineNumbers: false,
  });
  const [preset, setPreset] = useState(0);
  const [dark, setDark] = useState(true);
  const background = config.background !== "transparent";
  const [format, setFormat] = useState<Format>("png");
  const [scale, setScale] = useState(2);
  const [quality, setQuality] = useState(0.92);
  const [avif, setAvif] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [exporting, setExporting] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 900, height: 500 });
  const [documentSize, setDocumentSize] = useState({ width: 700, height: 500 });
  const [visualLines, setVisualLines] = useState<VisualLine[]>([]);
  const [gutter, setGutter] = useState(0);
  const [resizing, setResizing] = useState(false);
  const resizeRef = useRef<{
    x: number;
    width: number;
    scale: number;
    side: "left" | "right";
  } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const backdropPointer = useRef(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const overlay = useRef<HTMLPreElement>(null);
  const theme = THEMES.find((item) => item.id === config.theme) ?? THEMES[0];
  const lines = useMemo(
    () => config.code.replace(/\r\n/g, "\n").split("\n"),
    [config.code],
  );
  const update = (patch: Partial<CodeConfig>) => {
    setConfig((current) => ({ ...current, ...patch }));
    setError("");
    setNotice("");
  };
  const exportConfig = {
    ...config,
    background: background ? config.background : ("transparent" as const),
  };

  useEffect(() => {
    if (!open) return;
    const element = dialog.current;
    element?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    setAvif(canvas.toDataURL("image/avif").startsWith("data:image/avif"));
    const dismissMenus = (event: PointerEvent) => {
      const target = event.target as HTMLElement;
      const current = target.closest("details");
      element
        ?.querySelectorAll<HTMLDetailsElement>("details[open]")
        .forEach((menu) => {
          if (menu !== current) menu.open = false;
        });
    };
    document.addEventListener("pointerdown", dismissMenus, true);
    return () => {
      document.removeEventListener("pointerdown", dismissMenus, true);
      element?.close();
      document.body.style.overflow = previous;
      launcher.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open || !stageRef.current) return;
    const node = stageRef.current;
    const observer = new ResizeObserver(() =>
      setStageSize({
        width: Math.max(100, node.clientWidth - 48),
        height: Math.max(100, node.clientHeight - 48),
      }),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    try {
      const rendered = renderDocument(
        {
          ...config,
          background: background ? config.background : "transparent",
        },
        1,
      );
      setDocumentSize({ width: rendered.width, height: rendered.height });
      setVisualLines(rendered.visual);
      setGutter(rendered.gutter);
      setError("");
    } catch (err) {
      setError((err as Error).message);
    }
  }, [open, config, background]);

  function choosePreset(index: number) {
    setPreset(index);
    setConfig((current) => applyCodeTheme(current, index, dark));
    setNotice("");
  }
  function toggleMode() {
    const next = !dark;
    setDark(next);
    setConfig((current) => applyCodeTheme(current, preset, next));
    setNotice("");
  }
  async function download() {
    setExporting(true);
    setError("");
    setNotice("");
    try {
      const { canvas } = renderDocument(exportConfig, scale);
      const mime =
        format === "jpg" || format === "jpeg"
          ? "image/jpeg"
          : `image/${format}`;
      if (mime === "image/jpeg" && !background) {
        const ctx = canvas.getContext("2d")!;
        ctx.globalCompositeOperation = "destination-over";
        ctx.fillStyle = dark ? "#111318" : "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (value) =>
            value
              ? resolve(value)
              : reject(
                  new Error(
                    "Export failed. Try a smaller snippet or resolution.",
                  ),
                ),
          mime,
          quality,
        ),
      );
      if (blob.type !== mime)
        throw new Error(
          `This browser cannot export ${format.toUpperCase()}. Choose PNG, JPEG or WebP.`,
        );
      downloadBlob(blob, `${slugify(config.filename)}.${format}`);
      setNotice(
        `${canvas.width} × ${canvas.height} ${format.toUpperCase()} downloaded.`,
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setExporting(false);
    }
  }
  const textStyle = {
    fontFamily: MONO,
    fontSize: config.fontSize,
    lineHeight: `${Math.round(config.fontSize * config.lineHeight)}px`,
    tabSize: 2,
    fontVariantLigatures: "none",
  } as const;
  const codePad = Math.round(config.fontSize * 1.3);
  const editorHeight =
    (visualLines.length || lines.length) *
      Math.round(config.fontSize * config.lineHeight) +
    codePad * 2;
  const computedScale = Math.min(
    1,
    stageSize.width / documentSize.width,
    stageSize.height / documentSize.height,
  );
  const fitScale =
    resizing && resizeRef.current ? resizeRef.current.scale : computedScale;
  function startResize(
    event: React.PointerEvent<HTMLButtonElement>,
    side: "left" | "right",
  ) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    resizeRef.current = {
      x: event.clientX,
      width: documentSize.width,
      scale: fitScale,
      side,
    };
    setResizing(true);
  }
  function moveResize(event: React.PointerEvent<HTMLButtonElement>) {
    const drag = resizeRef.current;
    if (!drag) return;
    const delta =
      ((event.clientX - drag.x) / drag.scale) *
      (drag.side === "right" ? 2 : -2);
    setConfig((current) => resizeCodeImageWidth(current, drag.width + delta));
    setNotice("");
  }
  function endResize() {
    resizeRef.current = null;
    setResizing(false);
  }
  const backdrop = BACKGROUNDS.find((item) => item.id === config.background);

  return (
    <>
      <button
        ref={launcher}
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-medium text-paper hover:bg-ink-soft"
      >
        <Code2 className="h-4 w-4 text-lime" />
        Create code image
      </button>
      {open &&
        createPortal(
          <dialog
            ref={dialog}
            className="code-image-dialog"
            aria-labelledby="code-image-title"
            onCancel={(event) => {
              event.preventDefault();
              setOpen(false);
            }}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || event.defaultPrevented) return;
              const expanded =
                event.currentTarget.querySelectorAll("details[open]");
              if (expanded.length) {
                event.preventDefault();
                event.stopPropagation();
                expanded.forEach((node) => node.removeAttribute("open"));
              }
            }}
            onPointerDown={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              backdropPointer.current =
                event.target === event.currentTarget &&
                (event.clientX < rect.left ||
                  event.clientX > rect.right ||
                  event.clientY < rect.top ||
                  event.clientY > rect.bottom);
            }}
            onPointerUp={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              if (
                backdropPointer.current &&
                event.target === event.currentTarget &&
                (event.clientX < rect.left ||
                  event.clientX > rect.right ||
                  event.clientY < rect.top ||
                  event.clientY > rect.bottom)
              )
                setOpen(false);
              backdropPointer.current = false;
            }}
          >
            <div className="code-image-modal">
              <header className="code-image-header">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="code-image-logo">
                    <Code2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 id="code-image-title" className="text-sm font-semibold">
                      Code to Image
                    </h2>
                    <p className="text-[11px] opacity-50">
                      Your code, ready to share.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <ThemedSelect
                    ariaLabel="Export format"
                    value={format}
                    onChange={(value) => setFormat(value as Format)}
                    options={[
                      "png",
                      "webp",
                      "jpg",
                      "jpeg",
                      ...(avif ? ["avif"] : []),
                    ].map((value) => ({ value, label: value.toUpperCase() }))}
                    className="w-24"
                  />
                  <ThemedSelect
                    ariaLabel="Export resolution"
                    value={String(scale)}
                    onChange={(value) => setScale(Number(value))}
                    options={[1, 2, 3].map((value) => ({
                      value: String(value),
                      label: `${value}×`,
                    }))}
                    className="w-20"
                  />
                  <button
                    type="button"
                    onClick={() => void download()}
                    disabled={exporting || !config.code.trim()}
                    className="code-image-export"
                  >
                    <Download className="h-4 w-4" />
                    <span>{exporting ? "Exporting…" : "Export image"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close code image editor"
                    className="code-image-icon"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </header>
              <div ref={stageRef} className="code-image-stage">
                <div
                  style={{
                    width: documentSize.width * fitScale,
                    height: documentSize.height * fitScale,
                    flexShrink: 0,
                    position: "relative",
                  }}
                >
                  {(["left", "right"] as const).map((side) => (
                    <button
                      key={side}
                      type="button"
                      role="slider"
                      aria-label={`${side === "left" ? "Left" : "Right"} image width handle`}
                      aria-valuemin={320}
                      aria-valuemax={2400}
                      aria-valuenow={documentSize.width}
                      aria-valuetext={`${documentSize.width} pixels`}
                      aria-orientation="horizontal"
                      className={`code-image-width-handle code-image-width-handle-${side}`}
                      onPointerDown={(event) => startResize(event, side)}
                      onPointerMove={moveResize}
                      onPointerUp={endResize}
                      onPointerCancel={endResize}
                      onLostPointerCapture={endResize}
                      onKeyDown={(event) => {
                        if (
                          !["ArrowLeft", "ArrowRight", "Home", "End"].includes(
                            event.key,
                          )
                        )
                          return;
                        event.preventDefault();
                        setConfig((current) =>
                          resizeCodeImageWidth(
                            current,
                            event.key === "Home"
                              ? 320
                              : event.key === "End"
                                ? 2400
                                : documentSize.width +
                                  (event.key === "ArrowRight" ? 1 : -1) *
                                    (event.shiftKey ? 100 : 20),
                          ),
                        );
                      }}
                    >
                      <span />
                    </button>
                  ))}
                  <div
                    className="code-image-shot"
                    style={{
                      padding: config.padding,
                      width: documentSize.width,
                      transform: `scale(${fitScale})`,
                      transformOrigin: "top left",
                      background:
                        background && backdrop?.colors
                          ? `linear-gradient(135deg,${backdrop.colors[0]},${backdrop.colors[1]})`
                          : undefined,
                    }}
                  >
                    <div
                      className="code-image-window"
                      style={{
                        background: theme.background,
                        color: theme.text,
                        borderRadius: config.radius,
                        border: `1px solid ${theme.border}`,
                        boxShadow: config.shadow
                          ? "0 20px 50px -12px #0008"
                          : "none",
                      }}
                    >
                      {config.frame !== "none" && (
                        <div
                          className="code-image-window-header"
                          style={{
                            background: theme.header,
                            height: Math.round(config.fontSize * 2.3),
                            borderColor: theme.border,
                          }}
                        >
                          <div
                            className={`flex gap-1.5 ${config.frame === "bar" ? "invisible" : ""}`}
                            aria-hidden="true"
                          >
                            {["#ff5f57", "#febc2e", "#28c840"].map((color) => (
                              <span
                                key={color}
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ background: color }}
                              />
                            ))}
                          </div>
                          <input
                            aria-label="Filename"
                            value={config.filename}
                            onChange={(event) =>
                              update({ filename: event.target.value })
                            }
                            className="min-w-0 flex-1 bg-transparent text-center text-[11px] outline-none"
                            style={{ color: theme.text }}
                          />
                          <span className="w-10" />
                        </div>
                      )}
                      <div className="flex" style={{ height: editorHeight }}>
                        {config.lineNumbers && (
                          <div
                            aria-hidden="true"
                            className="shrink-0 overflow-hidden text-right"
                            style={{
                              ...textStyle,
                              color: theme.gutter,
                              paddingTop: codePad,
                              width: gutter,
                              boxSizing: "border-box",
                            }}
                          >
                            {visualLines.map((line, index) => (
                              <div key={index}>{line.lineNo ?? "\u00a0"}</div>
                            ))}
                          </div>
                        )}
                        <div className="relative min-w-0 flex-1">
                          <pre
                            ref={overlay}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre p-5"
                            style={{
                              ...textStyle,
                              padding: codePad,
                              color: theme.text,
                            }}
                          >
                            {visualLines.map((line, index) => (
                              <span key={index}>
                                {line.tokens.map((token, i) => (
                                  <span key={i} style={{ color: token.color }}>
                                    {token.text}
                                  </span>
                                ))}
                                {"\n"}
                              </span>
                            ))}
                          </pre>
                          <textarea
                            autoFocus
                            aria-label="Code editor"
                            value={config.code}
                            onChange={(event) =>
                              update({ code: event.target.value })
                            }
                            onScroll={(event) => {
                              if (overlay.current) {
                                overlay.current.scrollTop =
                                  event.currentTarget.scrollTop;
                                overlay.current.scrollLeft =
                                  event.currentTarget.scrollLeft;
                              }
                            }}
                            spellCheck={false}
                            autoCapitalize="off"
                            autoCorrect="off"
                            wrap={config.wrap ? "soft" : "off"}
                            className="absolute inset-0 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent p-5 text-transparent outline-none selection:bg-sky-500/30"
                            style={{
                              ...textStyle,
                              padding: codePad,
                              caretColor: theme.text,
                              whiteSpace: config.wrap ? "pre-wrap" : "pre",
                              overflowWrap: config.wrap ? "anywhere" : "normal",
                              wordBreak: config.wrap ? "break-all" : "normal",
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="code-image-bottom">
                <div className="code-image-toolbar">
                  <div className="code-image-option">
                    <span>Theme</span>
                    <details className="code-image-presets code-image-labeled-preset">
                      <summary
                        className="code-image-control cursor-pointer"
                        aria-label="Code theme"
                      >
                        <span className="font-medium">
                          {PRESETS[preset].name} ▴
                        </span>
                      </summary>
                      <div
                        className="code-image-preset-menu"
                        onClick={(event) => {
                          if ((event.target as HTMLElement).closest("button"))
                            event.currentTarget
                              .closest("details")
                              ?.removeAttribute("open");
                        }}
                      >
                        <p className="mb-3 text-xs opacity-60">Code themes</p>
                        <div className="grid grid-cols-3 gap-2">
                          {PRESETS.map((item, index) => (
                            <button
                              key={item.name}
                              type="button"
                              aria-pressed={preset === index}
                              onClick={() => choosePreset(index)}
                              className="code-image-preset"
                            >
                              <span
                                className="flex h-14 items-center justify-center rounded-md p-3"
                                style={{
                                  background: THEMES.find(
                                    (t) =>
                                      t.id === (dark ? item.dark : item.light),
                                  )?.background,
                                }}
                              >
                                <span
                                  className="w-full rounded p-1.5 text-left font-mono text-[9px]"
                                  style={{
                                    background: THEMES.find(
                                      (t) =>
                                        t.id ===
                                        (dark ? item.dark : item.light),
                                    )?.background,
                                    color: THEMES.find(
                                      (t) =>
                                        t.id ===
                                        (dark ? item.dark : item.light),
                                    )?.keyword,
                                  }}
                                >
                                  const x = 1;
                                </span>
                              </span>
                              <span className="mt-1.5 block text-[11px]">
                                {item.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </details>
                  </div>
                  <div className="code-image-option">
                    <span>Background</span>
                    <details className="code-image-presets code-image-background-preset">
                      <summary
                        className="code-image-control cursor-pointer"
                        aria-label="Image background"
                      >
                        <span className="font-medium">
                          {backdrop?.name ?? "None"} ▴
                        </span>
                      </summary>
                      <div
                        className="code-image-preset-menu"
                        onClick={(event) => {
                          if ((event.target as HTMLElement).closest("button"))
                            event.currentTarget
                              .closest("details")
                              ?.removeAttribute("open");
                        }}
                      >
                        <p className="mb-3 text-xs opacity-60">
                          Image background
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {BACKGROUNDS.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              aria-label={`${item.name} background`}
                              aria-pressed={config.background === item.id}
                              onClick={() => update({ background: item.id })}
                              className="code-image-preset"
                            >
                              <span
                                className={`block h-12 rounded-md ${item.colors ? "" : "checkerboard"}`}
                                style={{
                                  background: item.colors
                                    ? `linear-gradient(135deg,${item.colors[0]},${item.colors[1]})`
                                    : undefined,
                                }}
                              />
                              <span className="mt-1.5 block text-[11px]">
                                {item.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </details>
                  </div>
                  <button
                    type="button"
                    aria-label="Dark code"
                    aria-pressed={dark}
                    onClick={toggleMode}
                    className="code-image-option"
                  >
                    <span>Code appearance</span>
                    <span className="flex items-center gap-2">
                      {dark ? "Dark" : "Light"}
                      {dark ? (
                        <Moon className="h-4 w-4" />
                      ) : (
                        <Sun className="h-4 w-4" />
                      )}
                    </span>
                  </button>
                  <label className="code-image-option">
                    <span>Line numbers</span>
                    <span className="code-image-control-row">
                      <input
                        type="checkbox"
                        checked={config.lineNumbers}
                        onChange={(event) =>
                          update({ lineNumbers: event.target.checked })
                        }
                      />
                    </span>
                  </label>
                  <div className="code-image-option">
                    <span>Language</span>
                    <ThemedSelect
                      ariaLabel="Code language"
                      value={config.language}
                      onChange={(value) =>
                        update({ language: value as CodeConfig["language"] })
                      }
                      options={LANGUAGES.map((item) => ({
                        value: item.id,
                        label: item.name,
                      }))}
                      side="top"
                      className="min-w-32"
                    />
                  </div>
                  <details className="code-image-presets">
                    <summary className="code-image-control cursor-pointer">
                      More options ▴
                    </summary>
                    <div className="code-image-preset-menu space-y-4">
                      <label className="code-image-option">
                        <span>Font size · {config.fontSize}px</span>
                        <input
                          aria-label="Font size"
                          type="range"
                          min={12}
                          max={28}
                          value={config.fontSize}
                          onChange={(event) =>
                            update({ fontSize: Number(event.target.value) })
                          }
                        />
                      </label>
                      <label className="code-image-option">
                        <span>Window shadow</span>
                        <input
                          type="checkbox"
                          checked={config.shadow}
                          onChange={(event) =>
                            update({ shadow: event.target.checked })
                          }
                        />
                      </label>
                      {format !== "png" && (
                        <label className="code-image-option">
                          <span>Quality · {Math.round(quality * 100)}%</span>
                          <input
                            type="range"
                            min={0.1}
                            max={1}
                            step={0.01}
                            value={quality}
                            onChange={(event) =>
                              setQuality(Number(event.target.value))
                            }
                          />
                        </label>
                      )}
                      <p className="text-[11px] opacity-50">
                        PNG, WebP and AVIF support transparency. JPEG uses a
                        solid background.
                      </p>
                    </div>
                  </details>
                </div>
                <div className="code-image-status">
                  <span>
                    {lines.length} lines · {config.code.length} characters ·
                    stays on your device
                  </span>
                  <span>
                    Drag either side to resize · {documentSize.width}px wide
                  </span>
                </div>
                {(error || notice) && (
                  <p
                    role={error ? "alert" : "status"}
                    className={`mt-2 text-center text-xs ${error ? "text-red-400" : "opacity-70"}`}
                  >
                    {error || notice}
                  </p>
                )}
              </div>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Archive,
  BarChart3,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  Copy,
  Download,
  Eye,
  FileText,
  Hash,
  Heart,
  Image as ImageIcon,
  Layers,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Repeat2,
  Send,
  Share2,
  Sparkles,
  Square,
  ThumbsUp,
  Trash2,
  Type as TypeIcon,
  X,
} from "lucide-react";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import {
  EXPORT_RESOLUTIONS,
  resolutionSizeLabel,
  resolveBrowserExportScale,
  type ExportResolution,
} from "@/lib/ops/export-scale";
import {
  canvasExtension,
  canvasToBlob,
  type CanvasExportFormat,
} from "@/lib/ops/export-canvas";
import {
  EXPORT_QUALITIES,
  IMAGE_EXPORT_FORMATS,
  IMAGE_EXPORT_SIZES,
  type StudioExportSelection,
} from "@/lib/ops/export-options";
import { copyText, downloadBlob } from "@/lib/utils";

type Preset = {
  id: string;
  name: string;
  platform: string;
  width: number;
  height: number;
  captionLimit: number;
  safe: number;
};

const PRESETS: Preset[] = [
  {
    id: "x",
    name: "X post",
    platform: "X / Twitter",
    width: 1600,
    height: 900,
    captionLimit: 280,
    safe: 48,
  },
  {
    id: "linkedin",
    name: "LinkedIn post",
    platform: "LinkedIn",
    width: 1200,
    height: 1200,
    captionLimit: 3000,
    safe: 56,
  },
  {
    id: "instagram",
    name: "Instagram feed",
    platform: "Instagram",
    width: 1080,
    height: 1080,
    captionLimit: 2200,
    safe: 56,
  },
  {
    id: "story",
    name: "Story / Reel cover",
    platform: "Instagram",
    width: 1080,
    height: 1920,
    captionLimit: 2200,
    safe: 120,
  },
  {
    id: "tiktok",
    name: "TikTok cover",
    platform: "TikTok",
    width: 1080,
    height: 1920,
    captionLimit: 2200,
    safe: 150,
  },
  {
    id: "youtube",
    name: "YouTube thumbnail",
    platform: "YouTube",
    width: 1280,
    height: 720,
    captionLimit: 5000,
    safe: 32,
  },
  {
    id: "producthunt",
    name: "Product Hunt gallery",
    platform: "Product Hunt",
    width: 1270,
    height: 760,
    captionLimit: 260,
    safe: 40,
  },
  {
    id: "og",
    name: "OG / blog card",
    platform: "Web",
    width: 1200,
    height: 630,
    captionLimit: 200,
    safe: 32,
  },
];

const PRESET_BY_ID = Object.fromEntries(
  PRESETS.map((preset) => [preset.id, preset]),
) as Record<string, Preset>;

type Background = { id: string; name: string; colors: [string, string] };

const BACKGROUNDS: Background[] = [
  { id: "paper", name: "Paper", colors: ["#fbf8f3", "#f4ede4"] },
  { id: "cream", name: "Cream", colors: ["#fff8ea", "#f5e6cb"] },
  { id: "ink", name: "Ink", colors: ["#1c1813", "#2f2820"] },
  { id: "night", name: "Night", colors: ["#111827", "#1e1b4b"] },
  { id: "brand", name: "Brand", colors: ["#c2410c", "#ea580c"] },
  { id: "rose", name: "Rose", colors: ["#be123c", "#e11d48"] },
  { id: "mint", name: "Mint", colors: ["#e9f7f2", "#d9f5e8"] },
  { id: "sky", name: "Sky", colors: ["#eaf7ff", "#bfe9ff"] },
  { id: "lilac", name: "Lilac", colors: ["#f2ecff", "#e0d4ff"] },
  { id: "sand", name: "Sand", colors: ["#fdeccd", "#f7d8a1"] },
];

const BACKGROUND_BY_ID = Object.fromEntries(
  BACKGROUNDS.map((background) => [background.id, background]),
) as Record<string, Background>;

const TEMPLATES = [
  { id: "cover", name: "Cover" },
  { id: "statement", name: "Statement" },
  { id: "list", name: "List" },
  { id: "quote", name: "Quote" },
  { id: "cta", name: "Call to action" },
  { id: "minimal", name: "Minimal" },
] as const;

type TemplateId = (typeof TEMPLATES)[number]["id"];

type ElementType = "text" | "shape" | "image";

type SlideElement = {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
  src?: string;
  fill: string;
  color: string;
  fontSize: number;
  fontWeight: number;
  family: "sans" | "serif";
  align: "left" | "center" | "right";
  shape: "rect" | "ellipse";
  radius: number;
};

type Slide = {
  id: string;
  background: string;
  elements: SlideElement[];
};

type Deck = {
  title: string;
  presetId: string;
  slides: Slide[];
  caption: string;
  hashtags: string;
  hook: string;
  altText: string;
  thread: string[];
  exportResolution: ExportResolution;
};

const STORAGE_KEY = "utils:social-studio-v1";

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function backgroundCss(backgroundId: string) {
  const item = BACKGROUND_BY_ID[backgroundId] ?? BACKGROUNDS[0];
  return `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]})`;
}

function fontFamilyCss(family: SlideElement["family"]) {
  return family === "serif"
    ? '"Instrument Serif", Georgia, serif'
    : '"Instrument Sans", system-ui, sans-serif';
}

function textElement(overrides: Partial<SlideElement> = {}): SlideElement {
  return {
    id: makeId(),
    type: "text",
    x: 80,
    y: 120,
    w: 600,
    h: 160,
    text: "Edit this text in the inspector.",
    fill: "transparent",
    color: "#1c1813",
    fontSize: 52,
    fontWeight: 500,
    family: "sans",
    align: "left",
    shape: "rect",
    radius: 0,
    ...overrides,
  };
}

function shapeElement(overrides: Partial<SlideElement> = {}): SlideElement {
  return {
    id: makeId(),
    type: "shape",
    x: 120,
    y: 180,
    w: 260,
    h: 180,
    fill: "#c2410c",
    color: "#ffffff",
    fontSize: 20,
    fontWeight: 500,
    family: "sans",
    align: "center",
    shape: "rect",
    radius: 0,
    ...overrides,
  };
}

function templateSlide(template: TemplateId, preset: Preset): Slide {
  const w = preset.width;
  const h = preset.height;
  const u = Math.min(w, h);
  const id = makeId();
  const elements: SlideElement[] = [];
  let background = "paper";

  if (template === "cover") {
    background = "brand";
    elements.push(
      shapeElement({
        x: w * 0.08,
        y: h * 0.16,
        w: w * 0.1,
        h: Math.max(6, h * 0.008),
        fill: "#d8f36b",
      }),
      textElement({
        x: w * 0.08,
        y: h * 0.2,
        w: w * 0.6,
        h: u * 0.05,
        text: "NEW DROP",
        color: "rgba(255,255,255,0.68)",
        fontSize: u * 0.028,
        fontWeight: 600,
      }),
      textElement({
        x: w * 0.08,
        y: h * 0.28,
        w: w * 0.84,
        h: h * 0.32,
        text: "Your next big idea",
        color: "#ffffff",
        fontSize: u * 0.105,
        fontWeight: 500,
        family: "serif",
      }),
      textElement({
        x: w * 0.08,
        y: h * 0.64,
        w: w * 0.72,
        h: h * 0.14,
        text: "A short, clear subtitle that makes people stop scrolling.",
        color: "rgba(255,255,255,0.76)",
        fontSize: u * 0.035,
        fontWeight: 400,
      }),
      textElement({
        x: w * 0.08,
        y: h * 0.86,
        w: w * 0.6,
        h: u * 0.04,
        text: "yourbrand.com",
        color: "rgba(255,255,255,0.58)",
        fontSize: u * 0.022,
        fontWeight: 500,
      }),
    );
  }

  if (template === "statement") {
    elements.push(
      textElement({
        x: w * 0.1,
        y: h * 0.18,
        w: w * 0.8,
        h: h * 0.54,
        text: "Say one thing, clearly.",
        color: "#1c1813",
        fontSize: u * 0.12,
        fontWeight: 500,
        family: "serif",
        align: "center",
      }),
      textElement({
        x: w * 0.1,
        y: h * 0.76,
        w: w * 0.8,
        h: h * 0.08,
        text: "One idea per slide lands harder.",
        color: "#746c61",
        fontSize: u * 0.032,
        fontWeight: 400,
        align: "center",
      }),
    );
  }

  if (template === "list") {
    const rows = [
      ["01", "Define the problem"],
      ["02", "Show the insight"],
      ["03", "Give the next step"],
    ];
    const top = h * 0.3;
    const step = h * 0.16;
    elements.push(
      textElement({
        x: w * 0.08,
        y: h * 0.1,
        w: w * 0.84,
        h: h * 0.1,
        text: "Three things worth knowing",
        color: "#1c1813",
        fontSize: u * 0.075,
        fontWeight: 500,
        family: "serif",
      }),
    );
    rows.forEach(([number, label], index) => {
      const y = top + step * index;
      elements.push(
        textElement({
          x: w * 0.08,
          y: y + h * 0.025,
          w: w * 0.09,
          h: u * 0.05,
          text: number,
          color: "#c2410c",
          fontSize: u * 0.03,
          fontWeight: 600,
        }),
        textElement({
          x: w * 0.2,
          y: y,
          w: w * 0.7,
          h: h * 0.1,
          text: label,
          color: "#1c1813",
          fontSize: u * 0.046,
          fontWeight: 500,
        }),
        shapeElement({
          x: w * 0.08,
          y: y + step * 0.86,
          w: w * 0.84,
          h: Math.max(1, h * 0.0018),
          fill: "rgba(28,24,19,0.16)",
        }),
      );
    });
  }

  if (template === "quote") {
    background = "ink";
    elements.push(
      textElement({
        x: w * 0.07,
        y: h * 0.06,
        w: w * 0.2,
        h: u * 0.24,
        text: "\u201c",
        color: "#ea580c",
        fontSize: u * 0.22,
        fontWeight: 500,
        family: "serif",
      }),
      textElement({
        x: w * 0.1,
        y: h * 0.3,
        w: w * 0.78,
        h: h * 0.38,
        text: "The best posts say one thing and mean it.",
        color: "#ffffff",
        fontSize: u * 0.064,
        fontWeight: 400,
        family: "serif",
      }),
      textElement({
        x: w * 0.1,
        y: h * 0.74,
        w: w * 0.6,
        h: h * 0.07,
        text: "— Your name",
        color: "rgba(255,255,255,0.6)",
        fontSize: u * 0.03,
        fontWeight: 500,
      }),
    );
  }

  if (template === "cta") {
    background = "night";
    elements.push(
      textElement({
        x: w * 0.08,
        y: h * 0.14,
        w: w * 0.6,
        h: u * 0.05,
        text: "ONE LAST THING",
        color: "#8ee6c2",
        fontSize: u * 0.028,
        fontWeight: 600,
      }),
      textElement({
        x: w * 0.08,
        y: h * 0.24,
        w: w * 0.8,
        h: h * 0.26,
        text: "Ready to try it?",
        color: "#ffffff",
        fontSize: u * 0.1,
        fontWeight: 500,
        family: "serif",
      }),
      textElement({
        x: w * 0.08,
        y: h * 0.52,
        w: w * 0.68,
        h: h * 0.1,
        text: "Everything runs locally in your browser.",
        color: "rgba(255,255,255,0.72)",
        fontSize: u * 0.034,
        fontWeight: 400,
      }),
      shapeElement({
        x: w * 0.08,
        y: h * 0.68,
        w: w * 0.38,
        h: h * 0.09,
        fill: "#d8f36b",
        radius: u * 0.014,
      }),
      textElement({
        x: w * 0.08,
        y: h * 0.68,
        w: w * 0.38,
        h: h * 0.09,
        text: "Start now",
        color: "#1c1813",
        fontSize: u * 0.032,
        fontWeight: 600,
        align: "center",
      }),
      textElement({
        x: w * 0.08,
        y: h * 0.86,
        w: w * 0.6,
        h: u * 0.04,
        text: "utils.sbs",
        color: "rgba(255,255,255,0.52)",
        fontSize: u * 0.022,
        fontWeight: 500,
      }),
    );
  }

  if (template === "minimal") {
    background = "mint";
    elements.push(
      textElement({
        x: w * 0.1,
        y: h * 0.36,
        w: w * 0.8,
        h: h * 0.2,
        text: "Less, but better.",
        color: "#0f3f34",
        fontSize: u * 0.12,
        fontWeight: 500,
        family: "serif",
      }),
      textElement({
        x: w * 0.1,
        y: h * 0.56,
        w: w * 0.6,
        h: h * 0.08,
        text: "A quiet slide with one clear line.",
        color: "#3d6b5f",
        fontSize: u * 0.032,
        fontWeight: 400,
      }),
    );
  }

  return { id, background, elements };
}

function starterDeck(): Deck {
  const preset = PRESET_BY_ID.instagram;
  return {
    title: "Launch carousel",
    presetId: preset.id,
    slides: [
      templateSlide("cover", preset),
      templateSlide("list", preset),
      templateSlide("cta", preset),
    ],
    caption:
      "We rebuilt the small tools we use every day — now as focused browser studios.\n\nEverything runs locally. No uploads, no accounts, no waiting.",
    hashtags: "#buildinpublic #design #tools",
    hook: "Your next big idea",
    altText:
      "Three-slide carousel announcing a set of browser-based utility studios. The cover reads “Your next big idea”.",
    thread: [],
    exportResolution: "2",
  };
}

function templateElements(template: TemplateId, preset: Preset): Slide {
  return templateSlide(template, preset);
}

function elementStyle(element: SlideElement): React.CSSProperties {
  return {
    position: "absolute",
    left: element.x,
    top: element.y,
    width: element.w,
    height: element.h,
    color: element.color,
    background: element.type === "shape" ? element.fill : "transparent",
    borderRadius:
      element.type === "shape"
        ? element.shape === "ellipse"
          ? 9999
          : element.radius
        : 0,
    fontSize: element.fontSize,
    fontFamily: fontFamilyCss(element.family),
    fontWeight: element.fontWeight,
    textAlign: element.align,
    lineHeight: 1.2,
    whiteSpace: "pre-wrap",
    overflow: "hidden",
    display: "flex",
    alignItems: element.type === "text" ? "flex-start" : "center",
    justifyContent: "center",
    cursor: "move",
    userSelect: "none",
  };
}

function SlidePreview({
  slide,
  preset,
  width,
  selected,
  onClick,
}: {
  slide: Slide;
  preset: Preset;
  width: number;
  selected: boolean;
  onClick: () => void;
}) {
  const height = (width * preset.height) / preset.width;
  const scale = width / preset.width;
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "group relative block overflow-hidden border text-left transition " +
        (selected
          ? "border-ink ring-1 ring-ink"
          : "border-line hover:border-ink/40")
      }
      style={{ width, height }}
      aria-label="Open social slide"
    >
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{
          width: preset.width,
          height: preset.height,
          transform: `scale(${scale})`,
          background: backgroundCss(slide.background),
        }}
      >
        {slide.elements.map((element) => (
          <div key={element.id} style={elementStyle(element)}>
            {element.type === "text" ? (
              element.text
            ) : element.type === "image" && element.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={element.src}
                alt=""
                className="h-full w-full object-cover"
                draggable={false}
              />
            ) : null}
          </div>
        ))}
      </div>
    </button>
  );
}

function SlideArtwork({
  slide,
  preset,
  maxWidth = 520,
  className = "",
}: {
  slide: Slide;
  preset: Preset;
  maxWidth?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(maxWidth);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width;
      if (next && next > 0) setWidth(Math.min(maxWidth, next));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [maxWidth]);

  const height = (width * preset.height) / preset.width;
  const scale = width / preset.width;
  return (
    <div
      ref={ref}
      className={"relative overflow-hidden " + className}
      style={{ width: "100%", maxWidth, height }}
    >
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{
          width: preset.width,
          height: preset.height,
          transform: `scale(${scale})`,
          background: backgroundCss(slide.background),
        }}
      >
        {slide.elements.map((element) => (
          <div key={element.id} style={elementStyle(element)}>
            {element.type === "text" ? (
              <span className="h-full w-full">{element.text}</span>
            ) : element.type === "image" && element.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={element.src}
                alt=""
                className="h-full w-full object-cover"
                draggable={false}
              />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function PlatformPostPreview({
  preset,
  slide,
  title,
  caption,
  hashtags,
}: {
  preset: Preset;
  slide: Slide;
  title: string;
  caption: string;
  hashtags: string;
}) {
  const body = [caption.trim(), hashtags.trim()].filter(Boolean).join("\n\n");
  const avatar = (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#1c1813,#c2410c)] text-[11px] font-semibold text-paper">
      Y
    </span>
  );

  if (preset.id === "youtube") {
    return (
      <div className="w-full max-w-[560px] rounded-2xl border border-line bg-white p-3 text-ink shadow-2xl">
        <div className="overflow-hidden rounded-xl border border-line">
          <SlideArtwork slide={slide} preset={preset} maxWidth={560} />
        </div>
        <div className="mt-3 flex items-start gap-3">
          {avatar}
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-[13px] font-semibold leading-snug">
              {title || "Your video title"}
            </p>
            <p className="mt-1 text-[10px] text-muted">
              Your channel · Preview
            </p>
          </div>
          <MoreHorizontal className="h-4 w-4 text-muted" />
        </div>
      </div>
    );
  }

  if (preset.id === "story" || preset.id === "tiktok") {
    return (
      <div className="w-full max-w-[320px] rounded-[30px] border-[6px] border-ink bg-ink p-1.5 shadow-2xl">
        <div className="relative overflow-hidden rounded-[22px]">
          <SlideArtwork slide={slide} preset={preset} maxWidth={300} />
          <div className="absolute inset-x-0 top-0 flex gap-1 p-3">
            {[1, 2].map((item) => (
              <span
                key={item}
                className="h-[2px] flex-1 rounded-full bg-white/40"
              >
                <span className="block h-full w-1/2 rounded-full bg-white" />
              </span>
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-4 pt-10 text-white">
            <div className="flex items-center gap-2">
              {avatar}
              <div>
                <p className="text-[11px] font-semibold">Your brand</p>
                <p className="text-[9px] text-white/60">@yourbrand</p>
              </div>
            </div>
            <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-[10px] leading-relaxed text-white/80">
              {body || "Your caption will appear here."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (preset.id === "x") {
    return (
      <div className="w-full max-w-[540px] rounded-2xl border border-line bg-white p-4 text-ink shadow-2xl">
        <div className="flex items-center gap-3">
          {avatar}
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold">Your brand</p>
            <p className="text-[10px] text-muted">@yourbrand · Preview</p>
          </div>
          <MoreHorizontal className="h-4 w-4 text-muted" />
        </div>
        <p className="mt-3 whitespace-pre-wrap text-[13px] leading-relaxed">
          {body || "Your post copy will appear here."}
        </p>
        <div className="mt-3 overflow-hidden rounded-xl border border-line">
          <SlideArtwork slide={slide} preset={preset} maxWidth={508} />
        </div>
        <div className="mt-3 flex items-center justify-between text-muted">
          <MessageCircle className="h-4 w-4" />
          <Repeat2 className="h-4 w-4" />
          <Heart className="h-4 w-4" />
          <BarChart3 className="h-4 w-4" />
          <Send className="h-4 w-4" />
        </div>
      </div>
    );
  }

  const linkedin = preset.id === "linkedin";
  return (
    <div className="w-full max-w-[560px] overflow-hidden rounded-2xl border border-line bg-white text-ink shadow-2xl">
      <div className="flex items-center gap-3 p-3">
        {avatar}
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold">Your brand</p>
          <p className="text-[10px] text-muted">
            @yourbrand · {preset.platform} preview
          </p>
        </div>
        <MoreHorizontal className="h-4 w-4 text-muted" />
      </div>
      <SlideArtwork
        slide={slide}
        preset={preset}
        maxWidth={560}
        className="border-y border-line"
      />
      <div className="p-3">
        <div className="flex items-center gap-4 text-muted">
          {linkedin ? (
            <ThumbsUp className="h-4 w-4" />
          ) : (
            <Heart className="h-4 w-4" />
          )}
          <MessageCircle className="h-4 w-4" />
          <Send className="h-4 w-4" />
          <Bookmark className="ml-auto h-4 w-4" />
        </div>
        <p className="mt-2 whitespace-pre-wrap text-[12px] leading-relaxed">
          <span className="font-semibold">yourbrand</span>{" "}
          {body || "Your caption will appear here."}
        </p>
        <p className="mt-2 text-[10px] text-muted">
          Preview only · no engagement metrics are attached
        </p>
      </div>
    </div>
  );
}

function splitThread(text: string, limit = 270): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  if (!words.length) return [];
  const chunks: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > limit && current) {
      chunks.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) chunks.push(current);
  return chunks.map((chunk, index) =>
    chunks.length > 1 ? `${index + 1}/${chunks.length} ${chunk}` : chunk,
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function SocialStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [deck, setDeck] = useState<Deck>(() => starterDeck());
  const [activeSlideId, setActiveSlideId] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stageSize, setStageSize] = useState({ w: 900, h: 560 });
  const [showSafe, setShowSafe] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [previewing, setPreviewing] = useState(false);
  const [previewMode, setPreviewMode] = useState<"post" | "canvas">("post");
  const [previewIndex, setPreviewIndex] = useState(0);
  const [previewScale, setPreviewScale] = useState(1);

  const slideRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{
    id: string;
    mode: "move" | "resize";
    startX: number;
    startY: number;
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);

  const preset = PRESET_BY_ID[deck.presetId] ?? PRESETS[0];
  const activeSlide =
    deck.slides.find((slide) => slide.id === activeSlideId) ?? deck.slides[0];
  const selected =
    activeSlide?.elements.find((element) => element.id === selectedId) ?? null;
  const activeIndex = deck.slides.findIndex(
    (slide) => slide.id === activeSlide?.id,
  );
  const scale = Math.min(
    stageSize.w / preset.width,
    stageSize.h / preset.height,
    1,
  );

  const captionFull = [deck.caption.trim(), deck.hashtags.trim()]
    .filter(Boolean)
    .join("\n\n");
  const captionLength = captionFull.length;
  const overLimit = captionLength > preset.captionLimit;

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Deck;
        if (parsed.slides?.length) {
          const nextPreset =
            PRESET_BY_ID[parsed.presetId] ?? PRESET_BY_ID.instagram;
          setDeck({
            ...parsed,
            presetId: nextPreset.id,
            slides: parsed.slides.map((slide) => ({
              ...slide,
              elements: slide.elements.map((element) => ({
                ...element,
                family: element.family ?? "sans",
                radius: element.radius ?? 0,
              })),
            })),
            hook: parsed.hook ?? "",
            thread: Array.isArray(parsed.thread) ? parsed.thread : [],
            exportResolution: parsed.exportResolution ?? "2",
          });
          setActiveSlideId(parsed.slides[0].id);
          return;
        }
      }
    } catch {
      // Ignore invalid stored decks.
    }
    const initial = starterDeck();
    setDeck(initial);
    setActiveSlideId(initial.slides[0].id);
  }, []);

  useEffect(() => {
    if (!deck.slides.length) return;
    if (!deck.slides.some((slide) => slide.id === activeSlideId)) {
      setActiveSlideId(deck.slides[0].id);
    }
  }, [deck.slides, activeSlideId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(deck));
    } catch {
      // Image-heavy decks can fill storage; editing still works in memory.
    }
  }, [deck]);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        setStageSize({ w: rect.width, h: rect.height });
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const item = Array.from(event.clipboardData?.items ?? []).find((entry) =>
        entry.type.startsWith("image/"),
      );
      const file = item?.getAsFile();
      if (file) addImage(file);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  useEffect(() => {
    if (!previewing) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewing(false);
      if (event.key === "ArrowRight" || event.key === " ")
        setPreviewIndex((index) => Math.min(deck.slides.length - 1, index + 1));
      if (event.key === "ArrowLeft")
        setPreviewIndex((index) => Math.max(0, index - 1));
    };
    const resize = () =>
      setPreviewScale(
        Math.min(
          (window.innerWidth - 56) / preset.width,
          (window.innerHeight - 96) / preset.height,
        ),
      );
    resize();
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", resize);
    };
  }, [previewing, deck.slides.length, preset.width, preset.height]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /input|textarea|select/i.test(target.tagName)) return;
      if ((event.key === "Delete" || event.key === "Backspace") && selectedId) {
        event.preventDefault();
        removeElement();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function updateSlide(slideId: string, updater: (slide: Slide) => Slide) {
    setDeck((current) => ({
      ...current,
      slides: current.slides.map((slide) =>
        slide.id === slideId ? updater(slide) : slide,
      ),
    }));
  }

  function updateElement(elementId: string, patch: Partial<SlideElement>) {
    if (!activeSlide) return;
    updateSlide(activeSlide.id, (slide) => ({
      ...slide,
      elements: slide.elements.map((element) =>
        element.id === elementId ? { ...element, ...patch } : element,
      ),
    }));
  }

  function addElement(element: SlideElement) {
    if (!activeSlide) return;
    updateSlide(activeSlide.id, (slide) => ({
      ...slide,
      elements: [...slide.elements, element],
    }));
    setSelectedId(element.id);
  }

  function addText() {
    addElement(
      textElement({
        x: preset.width * 0.1,
        y: preset.height * 0.38,
        w: preset.width * 0.8,
        h: preset.height * 0.2,
        fontSize: Math.min(preset.width, preset.height) * 0.07,
      }),
    );
  }

  function addShape(shape: "rect" | "ellipse") {
    const u = Math.min(preset.width, preset.height);
    addElement(
      shapeElement({
        x: preset.width * 0.3,
        y: preset.height * 0.35,
        w: preset.width * 0.4,
        h: preset.height * 0.3,
        fill: "#c2410c",
        radius: shape === "rect" ? u * 0.02 : 0,
        shape,
      }),
    );
  }

  function addImage(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      const image = new Image();
      image.onload = () => {
        const ratio = Math.min(
          (preset.width * 0.7) / image.width,
          (preset.height * 0.7) / image.height,
        );
        const w = Math.round(image.width * ratio);
        const h = Math.round(image.height * ratio);
        addElement({
          id: makeId(),
          type: "image",
          x: Math.round((preset.width - w) / 2),
          y: Math.round((preset.height - h) / 2),
          w,
          h,
          src,
          fill: "transparent",
          color: "#1c1813",
          fontSize: 16,
          fontWeight: 400,
          family: "sans",
          align: "left",
          shape: "rect",
          radius: Math.min(preset.width, preset.height) * 0.02,
        });
      };
      image.src = src;
    };
    reader.readAsDataURL(file);
  }

  function beginDrag(
    event: React.PointerEvent,
    element: SlideElement,
    mode: "move" | "resize",
  ) {
    if (!slideRef.current) return;
    event.stopPropagation();
    event.preventDefault();
    setSelectedId(element.id);
    const rect = slideRef.current.getBoundingClientRect();
    const toX = (clientX: number) =>
      ((clientX - rect.left) / rect.width) * preset.width;
    const toY = (clientY: number) =>
      ((clientY - rect.top) / rect.height) * preset.height;
    const startX = toX(event.clientX);
    const startY = toY(event.clientY);
    dragRef.current = {
      id: element.id,
      mode,
      startX,
      startY,
      x: element.x,
      y: element.y,
      w: element.w,
      h: element.h,
    };

    const onMove = (moveEvent: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const dx = toX(moveEvent.clientX) - startX;
      const dy = toY(moveEvent.clientY) - startY;
      if (drag.mode === "move") {
        updateElement(drag.id, {
          x: Math.round(
            Math.max(0, Math.min(preset.width - drag.w, drag.x + dx)),
          ),
          y: Math.round(
            Math.max(0, Math.min(preset.height - drag.h, drag.y + dy)),
          ),
        });
      } else {
        updateElement(drag.id, {
          w: Math.round(
            Math.max(30, Math.min(preset.width - drag.x, drag.w + dx)),
          ),
          h: Math.round(
            Math.max(24, Math.min(preset.height - drag.y, drag.h + dy)),
          ),
        });
      }
    };
    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp, { once: true });
  }

  function addSlide(template: TemplateId = "statement") {
    const slide = templateElements(template, preset);
    setDeck((current) => ({ ...current, slides: [...current.slides, slide] }));
    setActiveSlideId(slide.id);
    setSelectedId(null);
  }

  function duplicateSlide() {
    if (!activeSlide) return;
    const copy: Slide = {
      ...activeSlide,
      id: makeId(),
      elements: activeSlide.elements.map((element) => ({
        ...element,
        id: makeId(),
      })),
    };
    setDeck((current) => {
      const index = current.slides.findIndex(
        (slide) => slide.id === activeSlide.id,
      );
      const slides = [...current.slides];
      slides.splice(index + 1, 0, copy);
      return { ...current, slides };
    });
    setActiveSlideId(copy.id);
    setSelectedId(null);
  }

  function deleteSlide() {
    if (deck.slides.length <= 1 || !activeSlide) return;
    const index = deck.slides.findIndex((slide) => slide.id === activeSlide.id);
    const next = deck.slides[index + 1] ?? deck.slides[index - 1];
    setDeck((current) => ({
      ...current,
      slides: current.slides.filter((slide) => slide.id !== activeSlide.id),
    }));
    setActiveSlideId(next.id);
    setSelectedId(null);
  }

  function moveSlide(slideId: string, direction: -1 | 1) {
    setDeck((current) => {
      const index = current.slides.findIndex((slide) => slide.id === slideId);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.slides.length)
        return current;
      const slides = [...current.slides];
      [slides[index], slides[target]] = [slides[target], slides[index]];
      return { ...current, slides };
    });
  }

  function applyTemplate(templateId: TemplateId) {
    if (!activeSlide) return;
    const next = templateElements(templateId, preset);
    updateSlide(activeSlide.id, (slide) => ({
      ...slide,
      background: next.background,
      elements: next.elements,
    }));
    setSelectedId(null);
  }

  function applyHook() {
    const hook = (deck.hook ?? "").trim();
    if (!hook || !deck.slides.length) return;
    setDeck((current) => {
      const first = current.slides[0];
      const textElements = first.elements.filter(
        (element) => element.type === "text",
      );
      const target = [...textElements].sort(
        (a, b) => b.fontSize - a.fontSize,
      )[0];
      return {
        ...current,
        slides: current.slides.map((slide, index) => {
          if (index !== 0) return slide;
          if (target)
            return {
              ...slide,
              elements: slide.elements.map((element) =>
                element.id === target.id ? { ...element, text: hook } : element,
              ),
            };
          return {
            ...slide,
            elements: [
              ...slide.elements,
              textElement({
                text: hook,
                x: preset.width * 0.08,
                y: preset.height * 0.28,
                w: preset.width * 0.84,
                h: preset.height * 0.32,
                fontSize: Math.min(preset.width, preset.height) * 0.09,
                family: "serif",
              }),
            ],
          };
        }),
      };
    });
    setNotice("Hook applied to the cover headline.");
  }

  function removeElement() {
    if (!activeSlide || !selected) return;
    updateSlide(activeSlide.id, (slide) => ({
      ...slide,
      elements: slide.elements.filter((element) => element.id !== selected.id),
    }));
    setSelectedId(null);
  }

  function moveLayer(direction: -1 | 1) {
    if (!activeSlide || !selected) return;
    updateSlide(activeSlide.id, (slide) => {
      const index = slide.elements.findIndex(
        (element) => element.id === selected.id,
      );
      const target = index + direction;
      if (index < 0 || target < 0 || target >= slide.elements.length)
        return slide;
      const elements = [...slide.elements];
      [elements[index], elements[target]] = [elements[target], elements[index]];
      return { ...slide, elements };
    });
  }

  function applyPreset(presetId: string) {
    const next = PRESET_BY_ID[presetId];
    if (!next) return;
    setDeck((current) => {
      const previous = PRESET_BY_ID[current.presetId] ?? PRESETS[0];
      if (previous.id === next.id) return current;
      const rx = next.width / previous.width;
      const ry = next.height / previous.height;
      const rs = Math.min(rx, ry);
      return {
        ...current,
        presetId: next.id,
        slides: current.slides.map((slide) => ({
          ...slide,
          elements: slide.elements.map((element) => ({
            ...element,
            x: Math.round(element.x * rx),
            y: Math.round(element.y * ry),
            w: Math.round(element.w * rx),
            h: Math.round(element.h * ry),
            fontSize: Math.round(element.fontSize * rs),
            radius: Math.round(element.radius * rs),
          })),
        })),
      };
    });
    setSelectedId(null);
  }

  function suggestAlt() {
    if (!activeSlide) return;
    const text = activeSlide.elements
      .filter((element) => element.type === "text" && element.text)
      .map((element) => element.text?.trim())
      .filter(Boolean)
      .slice(0, 3)
      .join(" — ");
    setDeck((current) => ({
      ...current,
      altText: `${preset.name} graphic${text ? `: ${text}` : ""}`.slice(0, 320),
    }));
  }

  function suggestHashtags() {
    const tags =
      preset.id === "x" || preset.id === "producthunt"
        ? "#buildinpublic #tools #design"
        : "#creator #design #buildinpublic #tools";
    setDeck((current) => ({
      ...current,
      hashtags: current.hashtags.trim()
        ? `${current.hashtags.trim()} ${tags}`
        : tags,
    }));
  }

  async function copy(value: string, label: string) {
    const ok = await copyText(value);
    setCopied(ok ? label : "");
    setNotice(ok ? `${label} copied.` : "Clipboard unavailable.");
    setTimeout(() => setCopied(""), 1600);
  }

  function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
  }

  function roundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number,
  ) {
    const r = Math.min(radius, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function renderSlide(
    slide: Slide,
    renderScale = 1,
  ): Promise<HTMLCanvasElement> {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(preset.width * renderScale);
    canvas.height = Math.round(preset.height * renderScale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable.");
    const background = BACKGROUND_BY_ID[slide.background] ?? BACKGROUNDS[0];
    const gradient = ctx.createLinearGradient(
      0,
      0,
      canvas.width,
      canvas.height,
    );
    gradient.addColorStop(0, background.colors[0]);
    gradient.addColorStop(1, background.colors[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const element of slide.elements) {
      ctx.save();
      const x = element.x * renderScale;
      const y = element.y * renderScale;
      const w = element.w * renderScale;
      const h = element.h * renderScale;

      if (element.type === "shape") {
        ctx.fillStyle = element.fill;
        if (element.shape === "ellipse") {
          ctx.beginPath();
          ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          roundedRect(ctx, x, y, w, h, element.radius * renderScale);
          ctx.fill();
        }
      } else if (element.type === "image" && element.src) {
        const image = await loadImage(element.src);
        const ratio = Math.max(w / image.width, h / image.height);
        const sourceW = w / ratio;
        const sourceH = h / ratio;
        ctx.save();
        if (element.radius > 0) {
          roundedRect(ctx, x, y, w, h, element.radius * renderScale);
          ctx.clip();
        }
        ctx.drawImage(
          image,
          (image.width - sourceW) / 2,
          (image.height - sourceH) / 2,
          sourceW,
          sourceH,
          x,
          y,
          w,
          h,
        );
        ctx.restore();
      } else if (element.type === "text" && element.text) {
        const size = element.fontSize * renderScale;
        ctx.font = `${element.fontWeight} ${size}px ${fontFamilyCss(element.family)}`;
        ctx.fillStyle = element.color;
        ctx.textBaseline = "top";
        ctx.textAlign = element.align;
        const padding = 2 * renderScale;
        const maxWidth = w - padding * 2;
        const lineHeight = size * 1.2;
        const lines: string[] = [];
        for (const paragraph of element.text.split("\n")) {
          const words = paragraph.split(/\s+/).filter(Boolean);
          if (!words.length) {
            lines.push("");
            continue;
          }
          let current = "";
          for (const word of words) {
            const test = current ? `${current} ${word}` : word;
            if (ctx.measureText(test).width > maxWidth && current) {
              lines.push(current);
              current = word;
            } else {
              current = test;
            }
          }
          if (current) lines.push(current);
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
        const textX =
          element.align === "center"
            ? x + w / 2
            : element.align === "right"
              ? x + w - padding
              : x + padding;
        lines
          .slice(0, Math.max(1, Math.floor(h / lineHeight)))
          .forEach((line, index) => {
            ctx.fillText(line, textX, y + padding + index * lineHeight);
          });
        ctx.restore();
      }
      ctx.restore();
    }

    return canvas;
  }

  async function exportPng() {
    if (!activeSlide) return;
    setExporting(true);
    setError("");
    try {
      const resolved = resolveBrowserExportScale(
        deck.exportResolution,
        preset.width,
        preset.height,
      );
      const canvas = await renderSlide(activeSlide, resolved.scale);
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (value) =>
            value ? resolve(value) : reject(new Error("Export failed.")),
          "image/png",
        ),
      );
      downloadBlob(
        blob,
        `${slugify(deck.title || "social")}-${preset.id}-${activeIndex + 1}.png`,
      );
      setNotice(
        `Slide exported at ${resolved.width}×${resolved.height}${
          resolved.reduced ? " (browser limit)" : ""
        }.`,
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setExporting(false);
    }
  }

  async function buildPdf(): Promise<Uint8Array> {
    const { PDFDocument } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    for (const slide of deck.slides) {
      const canvas = await renderSlide(slide, 1.5);
      const png = await pdf.embedPng(canvas.toDataURL("image/png"));
      const page = pdf.addPage([preset.width, preset.height]);
      page.drawImage(png, {
        x: 0,
        y: 0,
        width: preset.width,
        height: preset.height,
      });
    }
    return pdf.save();
  }

  async function exportPdf() {
    setExporting(true);
    setError("");
    try {
      const bytes = await buildPdf();
      downloadBlob(
        new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }),
        `${slugify(deck.title || "social")}-${preset.id}.pdf`,
      );
      setNotice("Carousel exported as PDF.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setExporting(false);
    }
  }

  function packCaption() {
    return [deck.caption.trim(), deck.hashtags.trim()]
      .filter(Boolean)
      .join("\n\n");
  }

  async function exportZip(
    resolution: ExportResolution = deck.exportResolution,
  ) {
    setExporting(true);
    setError("");
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      const images = zip.folder("slides");
      const resolved = resolveBrowserExportScale(
        resolution,
        preset.width,
        preset.height,
      );
      for (let index = 0; index < deck.slides.length; index++) {
        const canvas = await renderSlide(deck.slides[index], resolved.scale);
        const data = canvas.toDataURL("image/png").split(",")[1];
        images?.file(
          `${String(index + 1).padStart(2, "0")}-${preset.id}.png`,
          data,
          { base64: true },
        );
      }
      zip.file("caption.txt", packCaption());
      zip.file("alt-text.txt", deck.altText || "");
      if (deck.thread.length) {
        zip.file("thread.txt", deck.thread.join("\n\n---\n\n"));
      }
      zip.file(
        "post.json",
        JSON.stringify(
          {
            title: deck.title,
            platform: preset.platform,
            preset: preset.id,
            size: `${preset.width}x${preset.height}`,
            caption: deck.caption,
            hashtags: deck.hashtags,
            altText: deck.altText,
            thread: deck.thread,
            slides: deck.slides.length,
            exportResolution: `${resolved.width}x${resolved.height}`,
          },
          null,
          2,
        ),
      );
      const pdfBytes = await buildPdf();
      zip.file("carousel-preview.pdf", pdfBytes);
      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(
        blob,
        `${slugify(deck.title || "social")}-${preset.id}-pack.zip`,
      );
      setNotice(
        `Social pack exported at ${resolved.width}×${resolved.height}${
          resolved.reduced ? " (browser limit)" : ""
        }.`,
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setExporting(false);
    }
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    if (selection.format === "zip") {
      await exportZip(selection.size as ExportResolution);
      return;
    }
    if (selection.format === "pdf") {
      await exportPdf();
      return;
    }
    if (!activeSlide) throw new Error("No slide selected.");
    const resolved = resolveBrowserExportScale(
      selection.size as ExportResolution,
      preset.width,
      preset.height,
    );
    const canvas = await renderSlide(activeSlide, resolved.scale);
    const format = selection.format as CanvasExportFormat;
    const blob = await canvasToBlob(
      canvas,
      format,
      Number(selection.quality) || 0.92,
    );
    downloadBlob(
      blob,
      `${slugify(deck.title || "social")}-${preset.id}-${activeIndex + 1}.${canvasExtension(format)}`,
    );
    setNotice(
      `Exported ${resolved.width}×${resolved.height} as ${format.toUpperCase()}.`,
    );
  }

  const composerPanel = (
    <StudioPanel
      eyebrow="Compose"
      title="Post setup"
      actions={
        <span className="rounded-full border border-line bg-card px-2 py-0.5 font-mono text-[9px] text-muted">
          {preset.platform}
        </span>
      }
    >
      <div className="grid grid-cols-2 gap-1.5">
        {PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => applyPreset(item.id)}
            className={
              "rounded-lg border px-2 py-2 text-left transition " +
              (item.id === preset.id
                ? "border-ink bg-ink text-paper"
                : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink")
            }
          >
            <span className="block text-[10px] font-medium">{item.name}</span>
            <span
              className={
                "mt-0.5 block font-mono text-[9px] " +
                (item.id === preset.id ? "text-paper/60" : "text-muted/70")
              }
            >
              {item.width}×{item.height}
            </span>
          </button>
        ))}
      </div>

      <label className="mt-3 block text-[10px] font-medium text-ink/70">
        Hook / headline
        <textarea
          value={deck.hook ?? ""}
          onChange={(event) =>
            setDeck((current) => ({ ...current, hook: event.target.value }))
          }
          rows={2}
          placeholder="One line that stops the scroll"
          className="mt-1 w-full resize-y rounded-lg border border-line bg-card px-2.5 py-2 text-[12px] outline-none focus:border-ink/40"
        />
      </label>
      <button
        type="button"
        onClick={applyHook}
        className="mt-2 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] font-medium text-muted transition hover:border-ink/40 hover:text-ink"
      >
        <TypeIcon className="h-3 w-3" /> Use as cover headline
      </button>

      <div className="mt-3">
        <p className="text-[10px] font-medium text-ink/70">Add a slide</p>
        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
          {[
            ["Cover", "cover"],
            ["Point", "list"],
            ["Quote", "quote"],
            ["CTA", "cta"],
          ].map(([label, template]) => (
            <button
              key={template}
              type="button"
              onClick={() => addSlide(template as TemplateId)}
              className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted transition hover:border-ink/40 hover:text-ink"
            >
              <Plus className="h-3 w-3" /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-line bg-paper/60 px-2.5 py-2">
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-medium text-ink/70">Caption + hashtags</span>
          <span
            className={
              overLimit ? "font-mono text-coral" : "font-mono text-muted"
            }
          >
            {captionLength}/{preset.captionLimit}
          </span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-2">
          <span
            className={
              "block h-full rounded-full " +
              (overLimit ? "bg-coral" : "bg-lime-deep")
            }
            style={{
              width: `${Math.min(100, (captionLength / preset.captionLimit) * 100)}%`,
            }}
          />
        </div>
      </div>

      <label className="mt-3 flex items-center justify-between text-[10px] font-medium text-ink/70">
        Show safe zones
        <input
          type="checkbox"
          checked={showSafe}
          onChange={(event) => setShowSafe(event.target.checked)}
          className="h-4 w-4 accent-[#1c1813]"
        />
      </label>
    </StudioPanel>
  );

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      {composerPanel}
      {selected ? (
        <StudioPanel
          eyebrow={`${selected.type} element`}
          title="Element"
          actions={
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => moveLayer(1)}
                className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
                aria-label="Bring forward"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => moveLayer(-1)}
                className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
                aria-label="Send backward"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={removeElement}
                className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
                aria-label="Delete element"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          }
        >
          {selected.type === "text" && (
            <div className="space-y-3">
              <label className="block text-[10px] font-medium text-ink/70">
                Text
                <textarea
                  value={selected.text ?? ""}
                  onChange={(event) =>
                    updateElement(selected.id, { text: event.target.value })
                  }
                  rows={4}
                  className="mt-1 w-full resize-y rounded-lg border border-line bg-card px-2.5 py-2 text-[12px] outline-none focus:border-ink/40"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block text-[10px] font-medium text-ink/70">
                  Font
                  <select
                    value={selected.family}
                    onChange={(event) =>
                      updateElement(selected.id, {
                        family: event.target.value as SlideElement["family"],
                      })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
                  >
                    <option value="sans">Instrument Sans</option>
                    <option value="serif">Instrument Serif</option>
                  </select>
                </label>
                <label className="block text-[10px] font-medium text-ink/70">
                  Weight
                  <select
                    value={selected.fontWeight}
                    onChange={(event) =>
                      updateElement(selected.id, {
                        fontWeight: Number(event.target.value),
                      })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
                  >
                    <option value={400}>Regular</option>
                    <option value={500}>Medium</option>
                    <option value={600}>Semibold</option>
                    <option value={700}>Bold</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="block text-[10px] font-medium text-ink/70">
                  Size
                  <input
                    type="number"
                    value={Math.round(selected.fontSize)}
                    onChange={(event) =>
                      updateElement(selected.id, {
                        fontSize: Math.max(8, Number(event.target.value) || 8),
                      })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
                  />
                </label>
                <label className="flex items-end justify-between text-[10px] font-medium text-ink/70">
                  Colour
                  <input
                    type="color"
                    value={selected.color}
                    onChange={(event) =>
                      updateElement(selected.id, {
                        color: event.target.value,
                      })
                    }
                    className="h-8 w-10 rounded border border-line bg-card"
                  />
                </label>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium text-ink/70">
                  Align
                </span>
                <div className="flex gap-1">
                  {[
                    ["left", AlignLeft],
                    ["center", AlignCenter],
                    ["right", AlignRight],
                  ].map(([value, Icon]) => {
                    const AlignIcon = Icon as typeof AlignLeft;
                    return (
                      <button
                        key={value as string}
                        type="button"
                        onClick={() =>
                          updateElement(selected.id, {
                            align: value as SlideElement["align"],
                          })
                        }
                        className={
                          "rounded border p-1 " +
                          (selected.align === value
                            ? "border-ink bg-ink text-paper"
                            : "border-line bg-card text-muted")
                        }
                        aria-label={`Align ${value}`}
                      >
                        <AlignIcon className="h-3 w-3" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {selected.type === "shape" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <label className="block text-[10px] font-medium text-ink/70">
                  Shape
                  <select
                    value={selected.shape}
                    onChange={(event) =>
                      updateElement(selected.id, {
                        shape: event.target.value as SlideElement["shape"],
                      })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
                  >
                    <option value="rect">Rectangle</option>
                    <option value="ellipse">Ellipse</option>
                  </select>
                </label>
                <label className="block text-[10px] font-medium text-ink/70">
                  Radius
                  <input
                    type="number"
                    value={selected.radius}
                    onChange={(event) =>
                      updateElement(selected.id, {
                        radius: Math.max(0, Number(event.target.value) || 0),
                      })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
                  />
                </label>
              </div>
              <label className="flex items-center justify-between text-[10px] font-medium text-ink/70">
                Fill colour
                <input
                  type="color"
                  value={selected.fill}
                  onChange={(event) =>
                    updateElement(selected.id, { fill: event.target.value })
                  }
                  className="h-7 w-9 rounded border border-line bg-card"
                />
              </label>
            </div>
          )}

          {selected.type === "image" && (
            <label className="block text-[10px] font-medium text-ink/70">
              Corner radius
              <input
                type="number"
                value={selected.radius}
                onChange={(event) =>
                  updateElement(selected.id, {
                    radius: Math.max(0, Number(event.target.value) || 0),
                  })
                }
                className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
              />
            </label>
          )}

          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              ["X", "x", selected.x],
              ["Y", "y", selected.y],
              ["Width", "w", selected.w],
              ["Height", "h", selected.h],
            ].map(([label, key, value]) => (
              <label
                key={key as string}
                className="block text-[10px] font-medium text-ink/70"
              >
                {label as string}
                <input
                  type="number"
                  value={Math.round(value as number)}
                  onChange={(event) =>
                    updateElement(selected.id, {
                      [key as string]: Math.max(
                        0,
                        Number(event.target.value) || 0,
                      ),
                    })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
                />
              </label>
            ))}
          </div>
        </StudioPanel>
      ) : (
        <StudioPanel eyebrow="Slide" title="Design">
          <label className="block text-[10px] font-medium text-ink/70">
            Background
            <div className="mt-1.5 grid grid-cols-5 gap-1.5">
              {BACKGROUNDS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    activeSlide &&
                    updateSlide(activeSlide.id, (slide) => ({
                      ...slide,
                      background: item.id,
                    }))
                  }
                  aria-label={item.name}
                  className={
                    "h-7 rounded border " +
                    (activeSlide?.background === item.id
                      ? "border-ink ring-1 ring-ink"
                      : "border-line")
                  }
                  style={{ background: backgroundCss(item.id) }}
                />
              ))}
            </div>
          </label>
          <div className="mt-3">
            <p className="text-[10px] font-medium text-ink/70">Template</p>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => applyTemplate(template.id)}
                  className="h-8 rounded border border-line bg-card px-2 text-[10px] text-muted hover:border-ink/40 hover:text-ink"
                >
                  {template.name}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={duplicateSlide}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
            >
              <Copy className="h-3 w-3" /> Duplicate
            </button>
            <button
              type="button"
              onClick={deleteSlide}
              disabled={deck.slides.length <= 1}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink disabled:opacity-40"
            >
              <Trash2 className="h-3 w-3" /> Delete
            </button>
          </div>
        </StudioPanel>
      )}

      <StudioPanel
        eyebrow="Caption"
        title="Post copy"
        actions={
          <span
            className={
              "rounded-full px-2 py-0.5 font-mono text-[9px] " +
              (overLimit ? "bg-coral/15 text-coral" : "bg-lime/60 text-ink")
            }
          >
            {captionLength}/{preset.captionLimit}
          </span>
        }
      >
        <label className="block text-[10px] font-medium text-ink/70">
          Caption
          <textarea
            value={deck.caption}
            onChange={(event) =>
              setDeck((current) => ({
                ...current,
                caption: event.target.value,
              }))
            }
            rows={5}
            placeholder="Write the post caption…"
            className="mt-1 w-full resize-y rounded-lg border border-line bg-card px-2.5 py-2 text-[12px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-3 block text-[10px] font-medium text-ink/70">
          Hashtags
          <input
            value={deck.hashtags}
            onChange={(event) =>
              setDeck((current) => ({
                ...current,
                hashtags: event.target.value,
              }))
            }
            placeholder="#design #tools"
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[12px] outline-none focus:border-ink/40"
          />
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={suggestHashtags}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-card px-2 text-[10px] text-muted hover:text-ink"
          >
            <Hash className="h-3 w-3" /> Suggest tags
          </button>
          <button
            type="button"
            onClick={() => void copy(packCaption(), "Caption")}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-card px-2 text-[10px] text-muted hover:text-ink"
          >
            {copied === "Caption" ? (
              <Check className="h-3 w-3" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            Copy
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[10px] font-medium text-ink/70">
            Thread splitter
          </span>
          <button
            type="button"
            onClick={() =>
              setDeck((current) => ({
                ...current,
                thread: splitThread(
                  [current.caption, current.hashtags]
                    .filter(Boolean)
                    .join("\n\n"),
                ),
              }))
            }
            className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-card px-2 text-[10px] text-muted hover:text-ink"
          >
            <Sparkles className="h-3 w-3" /> Split
          </button>
        </div>
        {deck.thread.length > 0 && (
          <div className="mt-2 space-y-1.5">
            {deck.thread.map((post, index) => (
              <div
                key={index}
                className="rounded-lg border border-line bg-paper/50 p-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 flex-1 whitespace-pre-wrap text-[10px] leading-relaxed text-muted">
                    {post}
                  </p>
                  <button
                    type="button"
                    onClick={() => void copy(post, `Post ${index + 1}`)}
                    className="shrink-0 rounded border border-line bg-card p-1 text-muted hover:text-ink"
                    aria-label={`Copy thread post ${index + 1}`}
                  >
                    {copied === `Post ${index + 1}` ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </div>
                <p className="mt-1 font-mono text-[9px] text-muted/60">
                  {post.length} chars
                </p>
              </div>
            ))}
          </div>
        )}
      </StudioPanel>

      <StudioPanel eyebrow="Accessibility" title="Alt text">
        <textarea
          value={deck.altText}
          onChange={(event) =>
            setDeck((current) => ({
              ...current,
              altText: event.target.value,
            }))
          }
          rows={4}
          placeholder="Describe the image for screen readers…"
          className="w-full resize-y rounded-lg border border-line bg-card px-2.5 py-2 text-[12px] outline-none focus:border-ink/40"
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={suggestAlt}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-card px-2 text-[10px] text-muted hover:text-ink"
          >
            <Sparkles className="h-3 w-3" /> Suggest
          </button>
          <button
            type="button"
            onClick={() => void copy(deck.altText, "Alt text")}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-card px-2 text-[10px] text-muted hover:text-ink"
          >
            {copied === "Alt text" ? (
              <Check className="h-3 w-3" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            Copy
          </button>
        </div>
      </StudioPanel>

      <StudioPanel eyebrow="Publish" title="Export pack">
        <label className="block text-[10px] font-medium text-ink/70">
          Campaign name
          <input
            value={deck.title}
            onChange={(event) =>
              setDeck((current) => ({ ...current, title: event.target.value }))
            }
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[12px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-3 block text-[10px] font-medium text-ink/70">
          Export resolution
          <select
            value={deck.exportResolution}
            onChange={(event) =>
              setDeck((current) => ({
                ...current,
                exportResolution: event.target.value as ExportResolution,
              }))
            }
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            {EXPORT_RESOLUTIONS.map((resolution) => (
              <option key={resolution.id} value={resolution.id}>
                {resolution.label} · {resolution.detail}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-1 font-mono text-[9px] text-muted">
          {resolutionSizeLabel(
            deck.exportResolution,
            preset.width,
            preset.height,
          )}{" "}
          per slide · rendered locally
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void exportPng()}
            disabled={exporting}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card px-2 text-[10px] font-medium text-muted hover:text-ink disabled:opacity-40"
          >
            <ImageIcon className="h-3 w-3" /> Current PNG
          </button>
          <button
            type="button"
            onClick={() => void exportPdf()}
            disabled={exporting}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card px-2 text-[10px] font-medium text-muted hover:text-ink disabled:opacity-40"
          >
            <FileText className="h-3 w-3" /> PDF
          </button>
        </div>
        <button
          type="button"
          onClick={() => void exportZip()}
          disabled={exporting}
          className="mt-2 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-ink px-3 text-[10px] font-medium text-paper hover:bg-ink-soft disabled:opacity-40"
        >
          <Archive className="h-3 w-3 text-lime" /> Export social pack (ZIP)
        </button>
        <p className="mt-2 text-[10px] leading-relaxed text-muted">
          ZIP includes every slide as PNG, a PDF preview, caption, hashtags,
          thread and alt text.
        </p>
        {(notice || error) && (
          <p
            className={
              "mt-2 text-[10px] " + (error ? "text-coral" : "text-muted")
            }
          >
            {error || notice}
          </p>
        )}
      </StudioPanel>
    </div>
  );

  const stage = (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <span className="font-mono text-[10px] text-muted">
          Slide {activeIndex + 1} / {deck.slides.length} · {preset.name} ·{" "}
          {preset.width}×{preset.height}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={addText}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
          >
            <TypeIcon className="h-3 w-3" /> Text
          </button>
          <button
            type="button"
            onClick={() => addShape("rect")}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
          >
            <Square className="h-3 w-3" /> Shape
          </button>
          <button
            type="button"
            onClick={() => addShape("ellipse")}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
          >
            <Circle className="h-3 w-3" /> Circle
          </button>
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
          >
            <ImageIcon className="h-3 w-3" /> Image
          </button>
          <button
            type="button"
            onClick={() => {
              setPreviewIndex(Math.max(0, activeIndex));
              setPreviewing(true);
            }}
            className="inline-flex items-center gap-1 rounded-md bg-ink px-2 py-1 text-[10px] text-paper hover:bg-ink-soft"
          >
            <Eye className="h-3 w-3 text-lime" /> Post preview
          </button>
        </div>
      </div>
      <div
        ref={stageRef}
        className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-paper-2/30 p-4"
      >
        {activeSlide && (
          <div
            className="relative overflow-hidden shadow-[0_18px_42px_-24px_rgba(28,24,19,0.5)]"
            style={{
              width: preset.width * scale,
              height: preset.height * scale,
            }}
            onClick={() => setSelectedId(null)}
          >
            <div
              ref={slideRef}
              className="absolute left-0 top-0 origin-top-left"
              style={{
                width: preset.width,
                height: preset.height,
                transform: `scale(${scale})`,
                background: backgroundCss(activeSlide.background),
              }}
            >
              {activeSlide.elements.map((element) => (
                <div
                  key={element.id}
                  style={elementStyle(element)}
                  onPointerDown={(event) => beginDrag(event, element, "move")}
                  className={
                    selectedId === element.id
                      ? "outline outline-2 outline-offset-2 outline-brand"
                      : ""
                  }
                >
                  {element.type === "text" ? (
                    <span className="h-full w-full">{element.text}</span>
                  ) : element.type === "image" && element.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={element.src}
                      alt=""
                      className="h-full w-full object-cover"
                      draggable={false}
                    />
                  ) : null}
                  {selectedId === element.id && (
                    <button
                      type="button"
                      onPointerDown={(event) =>
                        beginDrag(event, element, "resize")
                      }
                      className="absolute -bottom-1.5 -right-1.5 h-4 w-4 rounded-full border-2 border-white bg-ink"
                      aria-label="Resize element"
                    />
                  )}
                </div>
              ))}
            </div>
            {showSafe && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{ padding: preset.safe * scale }}
              >
                <div className="h-full w-full border border-dashed border-white/50" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">Slides</span>
        <button
          type="button"
          onClick={() => addSlide()}
          className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
          aria-label="Add slide"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="hide-scrollbar min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {deck.slides.map((slide, index) => {
          const aspect = preset.width / preset.height;
          const width =
            aspect >= 1 ? 150 : Math.max(76, Math.round(150 * aspect));
          return (
            <div key={slide.id} className="group relative">
              <span className="absolute -left-1 top-1 z-10 font-mono text-[9px] text-muted/60">
                {index + 1}
              </span>
              <SlidePreview
                slide={slide}
                preset={preset}
                width={width}
                selected={slide.id === activeSlide?.id}
                onClick={() => {
                  setActiveSlideId(slide.id);
                  setSelectedId(null);
                }}
              />
              <div className="mt-1 flex gap-1 opacity-0 transition group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => moveSlide(slide.id, -1)}
                  disabled={index === 0}
                  className="rounded border border-line bg-card p-0.5 text-muted disabled:opacity-30"
                  aria-label="Move slide up"
                >
                  <ChevronLeft className="h-3 w-3 rotate-90" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSlide(slide.id, 1)}
                  disabled={index === deck.slides.length - 1}
                  className="rounded border border-line bg-card p-0.5 text-muted disabled:opacity-30"
                  aria-label="Move slide down"
                >
                  <ChevronRight className="h-3 w-3 rotate-90" />
                </button>
              </div>
            </div>
          );
        })}
        <button
          type="button"
          onClick={() => addSlide("statement")}
          className="flex h-12 w-full items-center justify-center gap-1.5 rounded border border-dashed border-ink/20 text-[10px] text-muted hover:border-ink/40 hover:text-ink"
        >
          <Plus className="h-3 w-3" /> New slide
        </button>
      </div>
    </div>
  );

  return (
    <>
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) addImage(file);
          event.target.value = "";
        }}
      />
      <StudioShell
        label="Social studio"
        hint="Create posts, carousels and captions — locally."
        variant={variant}
        asset={{
          name: deck.title || "Untitled campaign",
          detail: `${deck.slides.length} slides · ${preset.name}`,
        }}
        exportConfig={{
          title: "Export social post",
          description:
            "Choose a format, size and quality. PDF exports the carousel; ZIP exports the full pack.",
          formats: [
            ...IMAGE_EXPORT_FORMATS,
            { id: "zip", label: "ZIP", detail: "Full pack" },
          ],
          sizes: IMAGE_EXPORT_SIZES,
          qualities: EXPORT_QUALITIES,
          defaultFormat: "png",
          defaultSize: "2",
          defaultQuality: "0.92",
        }}
        onExport={exportWithOptions}
        onClear={() => {
          const next = starterDeck();
          setDeck(next);
          setActiveSlideId(next.slides[0].id);
          setSelectedId(null);
          setNotice("");
          setError("");
        }}
        rail={rail}
        stage={stage}
        inspector={inspector}
      />

      {previewing && deck.slides[previewIndex] && (
        <div className="fixed inset-0 z-[200] flex flex-col bg-ink">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-paper/70">
            <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
              <Share2 className="h-3 w-3" />
              {preset.platform} · {previewIndex + 1} / {deck.slides.length}
            </span>
            <div className="flex items-center gap-2">
              <div className="flex rounded-full border border-white/20 p-0.5">
                {(["post", "canvas"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPreviewMode(mode)}
                    className={
                      "rounded-full px-3 py-1 text-[10px] capitalize transition " +
                      (previewMode === mode
                        ? "bg-paper text-ink"
                        : "text-paper/60 hover:text-paper")
                    }
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setPreviewing(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-[11px]"
              >
                <X className="h-3 w-3" /> Exit
              </button>
            </div>
          </div>
          <div className="flex flex-1 items-center justify-center overflow-auto p-4">
            {previewMode === "post" ? (
              <PlatformPostPreview
                preset={preset}
                slide={deck.slides[previewIndex]}
                title={deck.title}
                caption={deck.caption}
                hashtags={deck.hashtags}
              />
            ) : (
              <div
                className="relative overflow-hidden"
                style={{
                  width: preset.width * previewScale,
                  height: preset.height * previewScale,
                }}
              >
                <div
                  className="absolute left-0 top-0 origin-top-left"
                  style={{
                    width: preset.width,
                    height: preset.height,
                    transform: `scale(${previewScale})`,
                    background: backgroundCss(
                      deck.slides[previewIndex].background,
                    ),
                  }}
                >
                  {deck.slides[previewIndex].elements.map((element) => (
                    <div key={element.id} style={elementStyle(element)}>
                      {element.type === "text" ? (
                        <span className="h-full w-full">{element.text}</span>
                      ) : element.type === "image" && element.src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={element.src}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pb-5">
            <button
              type="button"
              onClick={() => setPreviewIndex((index) => Math.max(0, index - 1))}
              disabled={previewIndex === 0}
              className="rounded-full border border-white/20 p-2 text-paper disabled:opacity-30"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setPreviewIndex((index) =>
                  Math.min(deck.slides.length - 1, index + 1),
                )
              }
              disabled={previewIndex >= deck.slides.length - 1}
              className="rounded-full border border-white/20 p-2 text-paper disabled:opacity-30"
              aria-label="Next slide"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => void copy(captionFull, "Caption")}
              className="rounded-full border border-white/20 px-3 py-1.5 text-[10px] text-paper/80 hover:text-paper"
            >
              {copied === "Caption" ? "Caption copied" : "Copy caption"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

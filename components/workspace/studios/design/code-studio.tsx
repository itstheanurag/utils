"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Download,
  FileCode2,
  Image as ImageIcon,
  Monitor,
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

type Language =
  | "typescript"
  | "javascript"
  | "python"
  | "html"
  | "css"
  | "json"
  | "sql"
  | "bash";

type ThemeId = "ink" | "paper" | "night" | "brand" | "mint";
type BackgroundId =
  | "paper"
  | "peach"
  | "mint"
  | "sky"
  | "lilac"
  | "ink"
  | "night"
  | "brand"
  | "transparent";
type Frame = "mac" | "browser" | "bar" | "none";

type CodeTheme = {
  id: ThemeId;
  name: string;
  background: string;
  header: string;
  text: string;
  keyword: string;
  string: string;
  comment: string;
  number: string;
  function: string;
  tag: string;
  attr: string;
  operator: string;
  punctuation: string;
  gutter: string;
  border: string;
  pill: string;
};

type CodeConfig = {
  code: string;
  language: Language;
  theme: ThemeId;
  background: BackgroundId;
  frame: Frame;
  filename: string;
  fontSize: number;
  lineHeight: number;
  width: number;
  autoWidth: boolean;
  wrap: boolean;
  lineNumbers: boolean;
  padding: number;
  radius: number;
  shadow: boolean;
  exportResolution: ExportResolution;
};

type Token = { text: string; color: string };
type VisualLine = { tokens: Token[]; lineNo: number | null };

const STORAGE_KEY = "utils:code-studio-v1";
const MONO =
  'ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, "Liberation Mono", monospace';
const RENDER_SCALE = 2;

const LANGUAGES: Array<{ id: Language; name: string; extension: string }> = [
  { id: "typescript", name: "TypeScript", extension: "ts" },
  { id: "javascript", name: "JavaScript", extension: "js" },
  { id: "python", name: "Python", extension: "py" },
  { id: "html", name: "HTML", extension: "html" },
  { id: "css", name: "CSS", extension: "css" },
  { id: "json", name: "JSON", extension: "json" },
  { id: "sql", name: "SQL", extension: "sql" },
  { id: "bash", name: "Bash", extension: "sh" },
];

const THEMES: CodeTheme[] = [
  {
    id: "ink",
    name: "Ink",
    background: "#111318",
    header: "#181b22",
    text: "#e8e6e3",
    keyword: "#ff9e64",
    string: "#9ece6a",
    comment: "#6b7280",
    number: "#7dcfff",
    function: "#7aa2f7",
    tag: "#f7768e",
    attr: "#e0af68",
    operator: "#89ddff",
    punctuation: "#a9b1d6",
    gutter: "#4b5563",
    border: "rgba(255,255,255,0.08)",
    pill: "rgba(255,255,255,0.06)",
  },
  {
    id: "paper",
    name: "Paper",
    background: "#fbf8f3",
    header: "#f1e9dd",
    text: "#1c1813",
    keyword: "#b4237a",
    string: "#0f766e",
    comment: "#8a8177",
    number: "#b45309",
    function: "#1d4ed8",
    tag: "#be123c",
    attr: "#a16207",
    operator: "#0e7490",
    punctuation: "#57534e",
    gutter: "#a39a8e",
    border: "rgba(28,24,19,0.1)",
    pill: "rgba(28,24,19,0.06)",
  },
  {
    id: "night",
    name: "Night",
    background: "#0b1020",
    header: "#111831",
    text: "#dbeafe",
    keyword: "#f472b6",
    string: "#86efac",
    comment: "#64748b",
    number: "#fbbf24",
    function: "#60a5fa",
    tag: "#f87171",
    attr: "#fcd34d",
    operator: "#67e8f9",
    punctuation: "#94a3b8",
    gutter: "#475569",
    border: "rgba(148,163,184,0.14)",
    pill: "rgba(148,163,184,0.08)",
  },
  {
    id: "brand",
    name: "Ember",
    background: "#1c1210",
    header: "#261713",
    text: "#f5e9df",
    keyword: "#fb923c",
    string: "#86efac",
    comment: "#8a6f61",
    number: "#fbbf24",
    function: "#fda4af",
    tag: "#f87171",
    attr: "#fcd34d",
    operator: "#fdba74",
    punctuation: "#c4a99b",
    gutter: "#7c5b4a",
    border: "rgba(251,146,60,0.14)",
    pill: "rgba(251,146,60,0.08)",
  },
  {
    id: "mint",
    name: "Mint",
    background: "#f3faf6",
    header: "#e0f2e8",
    text: "#173b2c",
    keyword: "#0f766e",
    string: "#15803d",
    comment: "#6b8f80",
    number: "#b45309",
    function: "#1d4ed8",
    tag: "#be123c",
    attr: "#a16207",
    operator: "#0e7490",
    punctuation: "#4b6b5d",
    gutter: "#9bb8aa",
    border: "rgba(23,59,44,0.1)",
    pill: "rgba(23,59,44,0.06)",
  },
];

const THEME_BY_ID = Object.fromEntries(
  THEMES.map((theme) => [theme.id, theme]),
) as Record<ThemeId, CodeTheme>;

const BACKGROUNDS: Array<{
  id: BackgroundId;
  name: string;
  colors: [string, string] | null;
}> = [
  { id: "paper", name: "Paper", colors: ["#f4ede4", "#e7dccb"] },
  { id: "peach", name: "Peach", colors: ["#fde7d6", "#f8c9a7"] },
  { id: "mint", name: "Mint", colors: ["#e9f7f2", "#cfeee2"] },
  { id: "sky", name: "Sky", colors: ["#eaf7ff", "#c4e9ff"] },
  { id: "lilac", name: "Lilac", colors: ["#f2ecff", "#ded1ff"] },
  { id: "ink", name: "Ink", colors: ["#23262d", "#111318"] },
  { id: "night", name: "Night", colors: ["#151c33", "#080c18"] },
  { id: "brand", name: "Brand", colors: ["#c2410c", "#ea580c"] },
  { id: "transparent", name: "None", colors: null },
];

const BACKGROUND_BY_ID = Object.fromEntries(
  BACKGROUNDS.map((background) => [background.id, background]),
) as Record<BackgroundId, (typeof BACKGROUNDS)[number]>;

const KEYWORDS: Record<Language, Set<string>> = {
  typescript: new Set(
    "abstract any as async await boolean break case catch class const constructor continue declare default delete do else enum export extends false finally for from function get if implements import in infer instanceof interface keyof let namespace new null number object of private protected public readonly return satisfies set static string super switch symbol this throw true try type typeof undefined unique unknown var void while yield".split(
      " ",
    ),
  ),
  javascript: new Set(
    "async await break case catch class const continue debugger default delete do else export extends false finally for from function get if import in instanceof let new null of return set static super switch this throw true try typeof undefined var void while yield".split(
      " ",
    ),
  ),
  python: new Set(
    "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield".split(
      " ",
    ),
  ),
  html: new Set([]),
  css: new Set([]),
  json: new Set(["true", "false", "null"]),
  sql: new Set(
    "select from where join left right inner outer full on group by order having limit offset insert into values update set delete create table alter drop union all as distinct count sum avg min max case when then else end null and or not exists between like asc desc".split(
      " ",
    ),
  ),
  bash: new Set(
    "if then else elif fi for while do done case esac function echo export local return in sudo cd ls cat grep sed awk curl git npm bun pnpm node python".split(
      " ",
    ),
  ),
};

const CONSTANTS: Record<Language, Set<string>> = {
  typescript: new Set([
    "true",
    "false",
    "null",
    "undefined",
    "NaN",
    "Infinity",
  ]),
  javascript: new Set([
    "true",
    "false",
    "null",
    "undefined",
    "NaN",
    "Infinity",
  ]),
  python: new Set(["True", "False", "None"]),
  html: new Set([]),
  css: new Set([]),
  json: new Set(["true", "false", "null"]),
  sql: new Set(["null", "true", "false"]),
  bash: new Set(["true", "false"]),
};

const SNIPPETS: Array<{
  id: string;
  label: string;
  language: Language;
  filename: string;
  code: string;
}> = [
  {
    id: "fetch",
    label: "Fetch API · TS",
    language: "typescript",
    filename: "fetch-users.ts",
    code: `type User = {
  id: string;
  name: string;
  active: boolean;
};

async function fetchUsers(): Promise<User[]> {
  const response = await fetch("/api/users");

  if (!response.ok) {
    throw new Error("Request failed");
  }

  const users: User[] = await response.json();
  return users.filter((user) => user.active);
}

fetchUsers().then(console.log);`,
  },
  {
    id: "debounce",
    label: "Debounce · JS",
    language: "javascript",
    filename: "debounce.js",
    code: `export function debounce(fn, delay = 300) {
  let timer;

  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn(...args);
    }, delay);
  };
}

const search = debounce((query) => {
  console.log("Searching", query);
}, 250);`,
  },
  {
    id: "react",
    label: "React card · TSX",
    language: "typescript",
    filename: "card.tsx",
    code: `type CardProps = {
  title: string;
  description: string;
};

export function Card({ title, description }: CardProps) {
  return (
    <article className="rounded-xl border p-4">
      <h2 className="font-medium">{title}</h2>
      <p className="mt-1 text-muted">{description}</p>
    </article>
  );
}`,
  },
  {
    id: "python",
    label: "Read CSV · Python",
    language: "python",
    filename: "report.py",
    code: `import csv
from collections import Counter

with open("orders.csv", newline="") as handle:
    rows = list(csv.DictReader(handle))

countries = Counter(row["country"] for row in rows)

for country, count in countries.most_common(5):
    print(f"{country}: {count} orders")`,
  },
  {
    id: "html",
    label: "Hero card · HTML",
    language: "html",
    filename: "index.html",
    code: `<section class="card">
  <p class="eyebrow">New release</p>
  <h1>Small tools, big jobs.</h1>
  <p class="lede">
    A focused workspace for everyday file tasks.
  </p>
  <a class="button" href="/studios">Open a studio</a>
</section>`,
  },
  {
    id: "css",
    label: "Button · CSS",
    language: "css",
    filename: "button.css",
    code: `.button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  background: #1c1813;
  color: #fbf8f3;
  font-weight: 500;
  transition: transform 160ms ease;
}

.button:hover {
  transform: translateY(-1px);
}`,
  },
  {
    id: "json",
    label: "Config · JSON",
    language: "json",
    filename: "studio.json",
    code: `{
  "name": "Code Studio",
  "local": true,
  "exports": ["png", "svg", "source"],
  "themes": ["ink", "paper", "night", "ember", "mint"],
  "limits": {
    "maxWidth": 2400,
    "scale": 2
  }
}`,
  },
  {
    id: "sql",
    label: "Report · SQL",
    language: "sql",
    filename: "revenue.sql",
    code: `SELECT
  country,
  COUNT(*) AS orders,
  SUM(amount) AS revenue
FROM orders
WHERE created_at >= DATE '2026-01-01'
GROUP BY country
HAVING SUM(amount) > 1000
ORDER BY revenue DESC
LIMIT 10;`,
  },
  {
    id: "bash",
    label: "Deploy · Bash",
    language: "bash",
    filename: "deploy.sh",
    code: `#!/usr/bin/env bash
set -euo pipefail

echo "Running checks..."
bun run build

if [ -d "dist" ]; then
  echo "Uploading bundle"
  rsync -az dist/ server:/var/www/app/
  echo "Done."
else
  echo "Build output missing" >&2
  exit 1
fi`,
  },
];

const STARTER = SNIPPETS[0];

const STARTER_CONFIG: CodeConfig = {
  code: STARTER.code,
  language: STARTER.language,
  theme: "ink",
  background: "peach",
  frame: "mac",
  filename: STARTER.filename,
  fontSize: 15,
  lineHeight: 1.65,
  width: 1200,
  autoWidth: true,
  wrap: false,
  lineNumbers: true,
  padding: 56,
  radius: 18,
  shadow: true,
  exportResolution: "2",
};

const EXTENSIONS: Record<Language, string> = {
  typescript: "ts",
  javascript: "js",
  python: "py",
  html: "html",
  css: "css",
  json: "json",
  sql: "sql",
  bash: "sh",
};

function expandTabs(line: string) {
  return line.replace(/\t/g, "  ");
}

function tokenize(line: string, language: Language, theme: CodeTheme): Token[] {
  const commentPattern =
    language === "python" || language === "bash"
      ? "#[^\\n]*"
      : language === "sql"
        ? "--[^\\n]*"
        : language === "html"
          ? "<!--[\\s\\S]*?-->"
          : "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/";
  const stringPattern =
    "`(?:\\\\.|[^`\\\\])*`|\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*'";
  const numberPattern = "\\b\\d+(?:\\.\\d+)?\\b";
  const wordPattern = "[A-Za-z_$][\\w$]*";
  const operatorPattern = "[{}()\\[\\];,.<>+\\-*/%=&|!?:~^]+";
  const regex = new RegExp(
    `(${commentPattern})|(${stringPattern})|(${numberPattern})|(${wordPattern})|(${operatorPattern})|(\\s+)`,
    "g",
  );
  const tokens: Token[] = [];
  const keywords = KEYWORDS[language];
  const constants = CONSTANTS[language];
  let previous = "";
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line))) {
    if (match.index > lastIndex) {
      tokens.push({
        text: line.slice(lastIndex, match.index),
        color: theme.text,
      });
    }
    const [full, comment, string, number, word, operator] = match;
    if (comment) {
      tokens.push({ text: full, color: theme.comment });
    } else if (string) {
      tokens.push({ text: full, color: theme.string });
    } else if (number) {
      tokens.push({ text: full, color: theme.number });
    } else if (word) {
      const lower = full.toLowerCase();
      const rest = line.slice(regex.lastIndex);
      const next = rest.trimStart();
      let color = theme.text;
      if (keywords.has(lower)) color = theme.keyword;
      else if (constants.has(full) || constants.has(lower))
        color = theme.number;
      else if (next.startsWith("(")) color = theme.function;
      else if (
        language === "html" &&
        (previous.endsWith("<") || previous.endsWith("</"))
      )
        color = theme.tag;
      else if (
        (language === "html" || language === "css") &&
        next.startsWith(":")
      )
        color = theme.attr;
      else if (language === "html" && next.startsWith("=")) color = theme.attr;
      tokens.push({ text: full, color });
      previous = full;
    } else if (operator) {
      tokens.push({ text: full, color: theme.punctuation });
      previous = full;
    } else {
      tokens.push({ text: full, color: theme.text });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < line.length) {
    tokens.push({ text: line.slice(lastIndex), color: theme.text });
  }
  return tokens;
}

function layoutLines(
  lines: string[],
  config: CodeConfig,
  theme: CodeTheme,
  maxCodeWidth: number,
  measure: CanvasRenderingContext2D,
): VisualLine[] {
  const result: VisualLine[] = [];
  for (let index = 0; index < lines.length; index++) {
    const tokens = tokenize(expandTabs(lines[index]), config.language, theme);
    if (!config.wrap) {
      result.push({ tokens, lineNo: config.lineNumbers ? index + 1 : null });
      continue;
    }
    let current: Token[] = [];
    let width = 0;
    let first = true;
    const push = (token: Token) => {
      const last = current[current.length - 1];
      if (last && last.color === token.color) last.text += token.text;
      else current.push({ ...token });
    };
    const flush = () => {
      result.push({
        tokens: current,
        lineNo: config.lineNumbers && first ? index + 1 : null,
      });
      current = [];
      width = 0;
      first = false;
    };
    for (const token of tokens) {
      const tokenWidth = measure.measureText(token.text).width;
      if (width + tokenWidth <= maxCodeWidth) {
        push(token);
        width += tokenWidth;
        continue;
      }
      for (const char of token.text) {
        const charWidth = measure.measureText(char).width;
        if (width + charWidth > maxCodeWidth && current.length) flush();
        push({ text: char, color: token.color });
        width += charWidth;
      }
    }
    result.push({
      tokens: current,
      lineNo: config.lineNumbers && first ? index + 1 : null,
    });
  }
  return result;
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function renderDocument(
  config: CodeConfig,
  renderScale = RENDER_SCALE,
): {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  lines: number;
} {
  const theme = THEME_BY_ID[config.theme] ?? THEMES[0];
  const background = BACKGROUND_BY_ID[config.background] ?? BACKGROUNDS[0];
  const lines = config.code.replace(/\r\n/g, "\n").split("\n");
  const measure = document.createElement("canvas").getContext("2d");
  if (!measure) throw new Error("Canvas unavailable.");
  const fontSize = config.fontSize;
  const lineHeight = Math.round(fontSize * config.lineHeight);
  const codePad = Math.round(fontSize * 1.3);
  const outer = config.padding;
  const digits = String(lines.length).length;
  const gutter = config.lineNumbers
    ? Math.round(fontSize * 0.62 * digits + fontSize * 1.4)
    : 0;
  const headerHeight = config.frame === "none" ? 0 : Math.round(fontSize * 2.3);
  measure.font = `${fontSize}px ${MONO}`;
  const longest = Math.max(
    280,
    ...lines.map((line) => measure.measureText(expandTabs(line)).width),
  );
  const width =
    config.wrap || !config.autoWidth
      ? config.width
      : Math.round(
          Math.min(
            2400,
            Math.max(860, longest + gutter + codePad * 2 + outer * 2),
          ),
        );
  const maxCodeWidth = Math.max(120, width - outer * 2 - codePad * 2 - gutter);
  const visual = layoutLines(lines, config, theme, maxCodeWidth, measure);
  const height =
    outer * 2 + headerHeight + codePad * 2 + visual.length * lineHeight;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * renderScale);
  canvas.height = Math.round(height * renderScale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");
  ctx.scale(renderScale, renderScale);
  ctx.textBaseline = "middle";

  if (background.colors) {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, background.colors[0]);
    gradient.addColorStop(1, background.colors[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  const windowX = outer;
  const windowY = outer;
  const windowW = width - outer * 2;
  const windowH = height - outer * 2;

  if (config.shadow) {
    ctx.save();
    ctx.shadowColor = "rgba(10, 10, 12, 0.36)";
    ctx.shadowBlur = 38;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = theme.background;
    roundedRect(ctx, windowX, windowY, windowW, windowH, config.radius);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  roundedRect(ctx, windowX, windowY, windowW, windowH, config.radius);
  ctx.clip();
  ctx.fillStyle = theme.background;
  ctx.fillRect(windowX, windowY, windowW, windowH);

  if (headerHeight > 0) {
    ctx.fillStyle = theme.header;
    ctx.fillRect(windowX, windowY, windowW, headerHeight);
    ctx.strokeStyle = theme.border;
    ctx.beginPath();
    ctx.moveTo(windowX, windowY + headerHeight);
    ctx.lineTo(windowX + windowW, windowY + headerHeight);
    ctx.stroke();

    const centerY = windowY + headerHeight / 2;
    const dotRadius = Math.max(3.5, fontSize * 0.28);
    const dotStart = windowX + fontSize * 1.8;
    const dotGap = dotRadius * 3.1;
    const dotColors = ["#ff5f57", "#febc2e", "#28c840"];
    if (config.frame === "mac" || config.frame === "browser") {
      dotColors.forEach((color, index) => {
        ctx.beginPath();
        ctx.fillStyle = color;
        ctx.arc(dotStart + dotGap * index, centerY, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.font = `500 ${Math.round(fontSize * 0.78)}px ${MONO}`;
    if (config.frame === "browser") {
      const pillX = windowX + fontSize * 5.4;
      const pillW = Math.max(80, windowW - fontSize * 7.4);
      ctx.fillStyle = theme.pill;
      roundedRect(
        ctx,
        pillX,
        centerY - fontSize * 0.85,
        pillW,
        fontSize * 1.7,
        fontSize * 0.85,
      );
      ctx.fill();
      ctx.fillStyle = theme.gutter;
      ctx.textAlign = "center";
      ctx.fillText(config.filename, pillX + pillW / 2, centerY);
    } else {
      ctx.fillStyle = theme.gutter;
      ctx.textAlign = "left";
      ctx.fillText(
        config.filename,
        config.frame === "mac" ? windowX + fontSize * 6.4 : windowX + codePad,
        centerY,
      );
      const language =
        LANGUAGES.find((item) => item.id === config.language)?.name ??
        config.language;
      ctx.textAlign = "right";
      ctx.fillText(language, windowX + windowW - codePad, centerY);
    }
  }

  const codeTop = windowY + headerHeight + codePad;
  const codeX = windowX + codePad + gutter;
  ctx.font = `${fontSize}px ${MONO}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  visual.forEach((line, index) => {
    const y = codeTop + index * lineHeight + lineHeight / 2;
    if (line.lineNo !== null) {
      ctx.fillStyle = theme.gutter;
      ctx.textAlign = "right";
      ctx.fillText(
        String(line.lineNo),
        windowX + codePad + gutter - fontSize * 0.7,
        y,
      );
      ctx.textAlign = "left";
    }
    let x = codeX;
    for (const token of line.tokens) {
      ctx.fillStyle = token.color;
      ctx.fillText(token.text, x, y);
      x += ctx.measureText(token.text).width;
    }
  });

  ctx.restore();
  ctx.strokeStyle = theme.border;
  roundedRect(ctx, windowX, windowY, windowW, windowH, config.radius);
  ctx.stroke();

  return { canvas, width, height, lines: lines.length };
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "code"
  );
}

function backgroundCss(backgroundId: BackgroundId) {
  const background = BACKGROUND_BY_ID[backgroundId] ?? BACKGROUNDS[0];
  if (!background.colors) return "transparent";
  return `linear-gradient(135deg, ${background.colors[0]}, ${background.colors[1]})`;
}

export function CodeStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [config, setConfig] = useState<CodeConfig>(STARTER_CONFIG);
  const [view, setView] = useState<"code" | "image">("code");
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewSize, setPreviewSize] = useState({ w: 0, h: 0 });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const theme = THEME_BY_ID[config.theme] ?? THEMES[0];
  const lines = config.code.split("\n");
  const lineCount = lines.length;
  const charCount = config.code.length;
  const languageName =
    LANGUAGES.find((item) => item.id === config.language)?.name ??
    config.language;

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<CodeConfig>;
        setConfig((current) => ({ ...current, ...parsed }));
      }
    } catch {
      // Ignore invalid stored sessions.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Storage may be unavailable; editing still works.
    }
  }, [config, hydrated]);

  useEffect(() => {
    try {
      const rendered = renderDocument(config);
      setPreviewUrl(rendered.canvas.toDataURL("image/png"));
      setPreviewSize({ w: rendered.width, h: rendered.height });
    } catch (err) {
      setError((err as Error).message);
    }
  }, [config]);

  function update(patch: Partial<CodeConfig>) {
    setConfig((current) => ({ ...current, ...patch }));
  }

  function loadSnippet(snippet: (typeof SNIPPETS)[number]) {
    setConfig((current) => ({
      ...current,
      code: snippet.code,
      language: snippet.language,
      filename: snippet.filename,
    }));
    setView("code");
    setNotice(`${snippet.label} loaded.`);
    setError("");
  }

  function handleEditorKeyDown(
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) {
    if (event.key !== "Tab") return;
    event.preventDefault();
    const element = event.currentTarget;
    const start = element.selectionStart;
    const end = element.selectionEnd;
    const next = `${config.code.slice(0, start)}  ${config.code.slice(end)}`;
    update({ code: next });
    requestAnimationFrame(() => {
      element.selectionStart = start + 2;
      element.selectionEnd = start + 2;
    });
  }

  async function copyCode() {
    const ok = await copyText(config.code);
    setCopied(ok ? "code" : "");
    setNotice(ok ? "Code copied." : "Clipboard unavailable.");
    setTimeout(() => setCopied(""), 1600);
  }

  function downloadSource() {
    const extension = EXTENSIONS[config.language] ?? "txt";
    const filename = config.filename.includes(".")
      ? config.filename
      : `${config.filename}.${extension}`;
    downloadBlob(
      new Blob([config.code], { type: "text/plain;charset=utf-8" }),
      filename,
    );
    setNotice("Source file downloaded.");
  }

  async function exportPng() {
    setError("");
    try {
      const base = renderDocument(config, 1);
      const resolved = resolveBrowserExportScale(
        config.exportResolution,
        base.width,
        base.height,
      );
      const rendered = renderDocument(config, resolved.scale);
      const blob = await new Promise<Blob>((resolve, reject) =>
        rendered.canvas.toBlob(
          (value) =>
            value ? resolve(value) : reject(new Error("Export failed.")),
          "image/png",
        ),
      );
      downloadBlob(blob, `${slugify(config.filename)}-${config.theme}.png`);
      setNotice(
        `PNG exported at ${resolved.width}×${resolved.height}${
          resolved.reduced ? " (browser canvas limit)" : ""
        }.`,
      );
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function copyImage() {
    setError("");
    try {
      const base = renderDocument(config, 1);
      const resolved = resolveBrowserExportScale(
        config.exportResolution,
        base.width,
        base.height,
      );
      const rendered = renderDocument(config, resolved.scale);
      const blob = await new Promise<Blob>((resolve, reject) =>
        rendered.canvas.toBlob(
          (value) =>
            value ? resolve(value) : reject(new Error("Render failed.")),
          "image/png",
        ),
      );
      if (
        !navigator.clipboard ||
        typeof ClipboardItem === "undefined" ||
        !("write" in navigator.clipboard)
      ) {
        throw new Error("Image clipboard is not supported in this browser.");
      }
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      setCopied("image");
      setNotice("Image copied to clipboard.");
      setTimeout(() => setCopied(""), 1600);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    const base = renderDocument(config, 1);
    const resolved = resolveBrowserExportScale(
      selection.size as ExportResolution,
      base.width,
      base.height,
    );
    const rendered = renderDocument(config, resolved.scale);
    const format = selection.format as CanvasExportFormat;
    const blob = await canvasToBlob(
      rendered.canvas,
      format,
      Number(selection.quality) || 0.92,
    );
    downloadBlob(
      blob,
      `${slugify(config.filename)}.${canvasExtension(format)}`,
    );
    setNotice(
      `Exported ${resolved.width}×${resolved.height} as ${format.toUpperCase()}.`,
    );
  }

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <StudioPanel eyebrow="Document" title="Code">
        <label className="block text-[10px] font-medium text-ink/70">
          Filename
          <input
            value={config.filename}
            onChange={(event) => update({ filename: event.target.value })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 font-mono text-[11px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Language
          <select
            value={config.language}
            onChange={(event) =>
              update({ language: event.target.value as Language })
            }
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            {LANGUAGES.map((language) => (
              <option key={language.id} value={language.id}>
                {language.name}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void copyCode()}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
          >
            {copied === "code" ? (
              <Check className="h-3 w-3" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            Copy
          </button>
          <button
            type="button"
            onClick={downloadSource}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
          >
            <FileCode2 className="h-3 w-3" /> Source
          </button>
        </div>
        <div className="mt-3 rounded-lg border border-line bg-paper/40 p-2 font-mono text-[9px] leading-relaxed text-muted">
          {lineCount} lines · {charCount.toLocaleString()} chars ·{" "}
          {languageName}
        </div>
      </StudioPanel>

      <StudioPanel eyebrow="Appearance" title="Theme">
        <div className="grid grid-cols-5 gap-1.5">
          {THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => update({ theme: item.id })}
              className={
                "overflow-hidden rounded-lg border text-left transition " +
                (config.theme === item.id
                  ? "border-ink ring-1 ring-ink"
                  : "border-line hover:border-ink/40")
              }
              aria-label={item.name}
            >
              <span
                className="block h-7"
                style={{ background: item.background }}
              >
                <span
                  className="ml-1.5 mt-2 block h-1 w-4 rounded-full"
                  style={{ background: item.keyword }}
                />
              </span>
              <span className="block px-1 py-1 text-[8px] text-muted">
                {item.name}
              </span>
            </button>
          ))}
        </div>

        <p className="mt-3 text-[10px] font-medium text-ink/70">Background</p>
        <div className="mt-1.5 grid grid-cols-5 gap-1.5">
          {BACKGROUNDS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => update({ background: item.id })}
              aria-label={item.name}
              className={
                "relative h-7 overflow-hidden rounded border " +
                (config.background === item.id
                  ? "border-ink ring-1 ring-ink"
                  : "border-line")
              }
              style={{
                background:
                  backgroundCss(item.id) === "transparent"
                    ? "repeating-conic-gradient(#e7e1d8 0% 25%, #fbf8f3 0% 50%) 50% / 8px 8px"
                    : backgroundCss(item.id),
              }}
            />
          ))}
        </div>

        <label className="mt-3 block text-[10px] font-medium text-ink/70">
          Window frame
          <select
            value={config.frame}
            onChange={(event) => update({ frame: event.target.value as Frame })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            <option value="mac">macOS dots</option>
            <option value="browser">Browser bar</option>
            <option value="bar">Filename bar</option>
            <option value="none">None</option>
          </select>
        </label>
      </StudioPanel>

      <StudioPanel eyebrow="Layout" title="Image">
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-[10px] font-medium text-ink/70">
            Font size
            <input
              type="number"
              min={10}
              max={30}
              value={config.fontSize}
              onChange={(event) =>
                update({
                  fontSize: Math.max(
                    10,
                    Math.min(30, Number(event.target.value) || 10),
                  ),
                })
              }
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
            />
          </label>
          <label className="block text-[10px] font-medium text-ink/70">
            Line height
            <input
              type="number"
              min={1.2}
              max={2.2}
              step={0.05}
              value={config.lineHeight}
              onChange={(event) =>
                update({
                  lineHeight: Math.max(
                    1.2,
                    Math.min(2.2, Number(event.target.value) || 1.6),
                  ),
                })
              }
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
            />
          </label>
          <label className="block text-[10px] font-medium text-ink/70">
            Padding
            <input
              type="number"
              min={0}
              max={160}
              value={config.padding}
              onChange={(event) =>
                update({
                  padding: Math.max(
                    0,
                    Math.min(160, Number(event.target.value) || 0),
                  ),
                })
              }
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
            />
          </label>
          <label className="block text-[10px] font-medium text-ink/70">
            Radius
            <input
              type="number"
              min={0}
              max={48}
              value={config.radius}
              onChange={(event) =>
                update({
                  radius: Math.max(
                    0,
                    Math.min(48, Number(event.target.value) || 0),
                  ),
                })
              }
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
            />
          </label>
        </div>
        <label className="mt-3 block text-[10px] font-medium text-ink/70">
          Width
          <select
            value={config.width}
            onChange={(event) => update({ width: Number(event.target.value) })}
            disabled={config.autoWidth && !config.wrap}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none disabled:opacity-40"
          >
            <option value={1080}>1080 px</option>
            <option value={1200}>1200 px</option>
            <option value={1440}>1440 px</option>
            <option value={1600}>1600 px</option>
          </select>
        </label>
        <div className="mt-3 space-y-2">
          {[
            ["Auto width", "autoWidth", config.autoWidth],
            ["Line numbers", "lineNumbers", config.lineNumbers],
            ["Wrap long lines", "wrap", config.wrap],
            ["Window shadow", "shadow", config.shadow],
          ].map(([label, key, value]) => (
            <label
              key={key as string}
              className="flex items-center justify-between text-[10px] font-medium text-ink/70"
            >
              {label as string}
              <input
                type="checkbox"
                checked={value as boolean}
                onChange={(event) =>
                  update({ [key as string]: event.target.checked })
                }
                className="h-4 w-4 accent-[#1c1813]"
              />
            </label>
          ))}
        </div>
      </StudioPanel>

      <StudioPanel eyebrow="Export" title="Code image">
        <label className="block text-[10px] font-medium text-ink/70">
          Resolution
          <select
            value={config.exportResolution}
            onChange={(event) =>
              update({
                exportResolution: event.target.value as ExportResolution,
              })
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
        <div className="mt-3 grid gap-2">
          <button
            type="button"
            onClick={() => void exportPng()}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft"
          >
            <Download className="h-3 w-3 text-lime" /> Export PNG
          </button>
          <button
            type="button"
            onClick={() => void copyImage()}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
          >
            {copied === "image" ? (
              <Check className="h-3 w-3" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            Copy image
          </button>
        </div>
        <p className="mt-2 font-mono text-[9px] text-muted">
          {resolutionSizeLabel(
            config.exportResolution,
            previewSize.w || 860,
            previewSize.h || 640,
          )}{" "}
          output · rendered locally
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
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setView("code")}
            className={
              "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium " +
              (view === "code"
                ? "bg-ink text-paper"
                : "border border-line bg-card text-muted hover:text-ink")
            }
          >
            <Code2 className="h-3 w-3" /> Code
          </button>
          <button
            type="button"
            onClick={() => setView("image")}
            className={
              "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium " +
              (view === "image"
                ? "bg-ink text-paper"
                : "border border-line bg-card text-muted hover:text-ink")
            }
          >
            <ImageIcon className="h-3 w-3" /> Image
          </button>
          <span className="ml-1 font-mono text-[9px] text-muted">
            {languageName} · {lineCount} lines
          </span>
        </div>
        <span className="font-mono text-[9px] text-muted">
          {previewSize.w}×{previewSize.h}
        </span>
      </div>

      {view === "code" ? (
        <div className="flex min-h-0 flex-1 flex-col p-3">
          <div className="flex min-h-0 flex-1 overflow-hidden rounded-xl border border-ink/15 bg-[#111318]">
            <div
              ref={gutterRef}
              className="select-none overflow-hidden border-r border-white/5 px-2.5 py-3 text-right font-mono text-[12px] leading-[1.6] text-white/25"
              aria-hidden
            >
              {Array.from({ length: lineCount }, (_, index) => (
                <div key={index}>{index + 1}</div>
              ))}
            </div>
            <textarea
              ref={editorRef}
              value={config.code}
              onChange={(event) => update({ code: event.target.value })}
              onKeyDown={handleEditorKeyDown}
              onScroll={(event) => {
                if (gutterRef.current) {
                  gutterRef.current.scrollTop = event.currentTarget.scrollTop;
                }
              }}
              spellCheck={false}
              aria-label="Code editor"
              className="hide-scrollbar min-h-0 flex-1 resize-none bg-transparent px-3 py-3 font-mono text-[12px] leading-[1.6] text-[#e8e6e3] outline-none selection:bg-[#c2410c]/50"
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] text-muted">
            <span>
              Tab inserts two spaces · paste any code ·{" "}
              {charCount.toLocaleString()} chars
            </span>
            <span style={{ color: theme.keyword }}>{theme.name} theme</span>
          </div>
        </div>
      ) : (
        <div
          className="flex min-h-0 flex-1 items-start justify-center overflow-auto bg-paper-2/20 p-4"
          style={{
            backgroundImage:
              config.background === "transparent"
                ? "repeating-conic-gradient(#e7e1d8 0% 25%, #fbf8f3 0% 50%) 50% / 16px 16px"
                : undefined,
          }}
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Rendered code image preview"
              className="h-auto max-w-full rounded-lg"
              style={{
                width: "100%",
                maxWidth: previewSize.w,
                boxShadow: config.shadow
                  ? "0 20px 50px -30px rgba(20,21,15,0.55)"
                  : undefined,
              }}
            />
          ) : (
            <div className="flex min-h-[280px] items-center justify-center text-[11px] text-muted">
              Rendering preview…
            </div>
          )}
        </div>
      )}
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">Snippets</span>
      </div>
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2.5">
        {SNIPPETS.map((snippet) => (
          <button
            key={snippet.id}
            type="button"
            onClick={() => loadSnippet(snippet)}
            className={
              "w-full rounded-lg border px-2 py-1.5 text-left text-[10px] transition " +
              (config.code === snippet.code
                ? "border-ink bg-ink text-paper"
                : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink")
            }
          >
            <span className="flex items-center gap-1.5">
              <FileCode2 className="h-3 w-3 shrink-0" />
              <span className="truncate">{snippet.label}</span>
            </span>
            <span
              className={
                "mt-0.5 block truncate font-mono text-[8px] " +
                (config.code === snippet.code
                  ? "text-paper/50"
                  : "text-muted/60")
              }
            >
              {snippet.filename}
            </span>
          </button>
        ))}
        <div className="pt-2">
          <div className="rounded-lg border border-line bg-paper/40 p-2.5 text-[10px] leading-relaxed text-muted">
            <p className="flex items-center gap-1.5 font-medium text-ink">
              <Monitor className="h-3 w-3" /> Local only
            </p>
            <p className="mt-1">
              Code never leaves the browser. Export a crisp 2× PNG for docs,
              posts or slides.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <StudioShell
      label="Code studio"
      hint="Turn code into polished, shareable images — locally."
      variant={variant}
      asset={{
        name: config.filename || "Untitled snippet",
        detail: `${languageName} · ${lineCount} lines`,
      }}
      exportConfig={{
        title: "Export code image",
        description: "Choose a file format, size and quality.",
        formats: IMAGE_EXPORT_FORMATS,
        sizes: IMAGE_EXPORT_SIZES,
        qualities: EXPORT_QUALITIES,
        defaultFormat: "png",
        defaultSize: "2",
        defaultQuality: "0.92",
      }}
      onExport={exportWithOptions}
      onClear={() => {
        setConfig(STARTER_CONFIG);
        setView("code");
        setNotice("");
        setError("");
      }}
      rail={rail}
      stage={stage}
      inspector={inspector}
    />
  );
}

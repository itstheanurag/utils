import type { ExportResolution } from "./export-scale";

export type Language =
  | "swift"
  | "typescript"
  | "javascript"
  | "python"
  | "html"
  | "css"
  | "json"
  | "sql"
  | "bash";

export type ThemeId =
  | "ink"
  | "paper"
  | "night"
  | "brand"
  | "mint"
  | "ink-light"
  | "night-light"
  | "brand-light"
  | "mint-dark"
  | "aurora"
  | "aurora-light"
  | "mono"
  | "mono-light";
export type BackgroundId =
  | "paper"
  | "peach"
  | "mint"
  | "sky"
  | "lilac"
  | "ink"
  | "night"
  | "brand"
  | "transparent";
export type Frame = "mac" | "browser" | "bar" | "none";

export type CodeTheme = {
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

export type CodeConfig = {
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

export type Token = { text: string; color: string };
export type VisualLine = { tokens: Token[]; lineNo: number | null };

export const STORAGE_KEY = "utils:code-studio-v1";
export const MONO =
  'ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, "Liberation Mono", monospace';
export const RENDER_SCALE = 2;

export const LANGUAGES: Array<{
  id: Language;
  name: string;
  extension: string;
}> = [
  { id: "typescript", name: "TypeScript", extension: "ts" },
  { id: "swift", name: "Swift", extension: "swift" },
  { id: "javascript", name: "JavaScript", extension: "js" },
  { id: "python", name: "Python", extension: "py" },
  { id: "html", name: "HTML", extension: "html" },
  { id: "css", name: "CSS", extension: "css" },
  { id: "json", name: "JSON", extension: "json" },
  { id: "sql", name: "SQL", extension: "sql" },
  { id: "bash", name: "Bash", extension: "sh" },
];

export const THEMES: CodeTheme[] = [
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

// Code palettes are independent of the surrounding image background.
const darkBase = THEMES[0];
const lightBase = THEMES[1];
THEMES.push(
  {
    ...lightBase,
    id: "ink-light",
    name: "Studio light",
    background: "#ffffff",
    header: "#f6f8fa",
    keyword: "#cf222e",
    string: "#0a3069",
    function: "#8250df",
    number: "#0550ae",
    comment: "#6e7781",
  },
  {
    ...lightBase,
    id: "night-light",
    name: "Ocean light",
    background: "#f3f8fc",
    header: "#e5eff8",
    keyword: "#7045a1",
    string: "#00788a",
    function: "#1766a4",
    number: "#a45b16",
    text: "#243c50",
  },
  {
    ...lightBase,
    id: "brand-light",
    name: "Ember light",
    background: "#fff8f0",
    header: "#f9e9d7",
    keyword: "#b24919",
    string: "#547c28",
    function: "#9b3d68",
    number: "#8d5b13",
    text: "#503426",
  },
  {
    ...darkBase,
    id: "mint-dark",
    name: "Forest dark",
    background: "#14251f",
    header: "#1a3028",
    keyword: "#a6dfb5",
    string: "#efd295",
    function: "#72d5b4",
    number: "#e9aa99",
    text: "#e0eee4",
    comment: "#83a08e",
  },
  {
    ...darkBase,
    id: "aurora",
    name: "Aurora dark",
    background: "#252238",
    header: "#302b48",
    keyword: "#c4a7e7",
    string: "#f6c177",
    function: "#9ccfd8",
    number: "#eb6f92",
    text: "#e0def4",
    comment: "#908caa",
  },
  {
    ...lightBase,
    id: "aurora-light",
    name: "Aurora light",
    background: "#faf4ed",
    header: "#f2e9e1",
    keyword: "#907aa9",
    string: "#a66c10",
    function: "#286983",
    number: "#b4637a",
    text: "#575279",
    comment: "#9893a5",
  },
  {
    ...darkBase,
    id: "mono",
    name: "Minimal dark",
    background: "#171717",
    header: "#171717",
    text: "#ededed",
    keyword: "#ffffff",
    string: "#b5d5c5",
    function: "#cecece",
    number: "#c5c5c5",
    punctuation: "#aaa",
    border: "#ffffff20",
  },
  {
    ...lightBase,
    id: "mono-light",
    name: "Minimal light",
    background: "#ffffff",
    header: "#ffffff",
    text: "#333333",
    keyword: "#111111",
    string: "#496956",
    function: "#555555",
    number: "#666666",
    punctuation: "#888888",
    border: "#00000020",
  },
);

export const CODE_THEME_PRESETS: Array<{
  name: string;
  dark: ThemeId;
  light: ThemeId;
  frame: Frame;
  radius: number;
}> = [
  { name: "Studio", dark: "ink", light: "ink-light", frame: "mac", radius: 14 },
  {
    name: "Ocean",
    dark: "night",
    light: "night-light",
    frame: "bar",
    radius: 10,
  },
  {
    name: "Aurora",
    dark: "aurora",
    light: "aurora-light",
    frame: "mac",
    radius: 18,
  },
  {
    name: "Ember",
    dark: "brand",
    light: "brand-light",
    frame: "browser",
    radius: 12,
  },
  {
    name: "Forest",
    dark: "mint-dark",
    light: "mint",
    frame: "none",
    radius: 8,
  },
  {
    name: "Minimal",
    dark: "mono",
    light: "mono-light",
    frame: "none",
    radius: 0,
  },
];

export function applyCodeTheme(
  config: CodeConfig,
  index: number,
  dark: boolean,
): CodeConfig {
  const preset = CODE_THEME_PRESETS[index] ?? CODE_THEME_PRESETS[0];
  return {
    ...config,
    theme: dark ? preset.dark : preset.light,
    frame: preset.frame,
    radius: preset.radius,
  };
}

export const THEME_BY_ID = Object.fromEntries(
  THEMES.map((theme) => [theme.id, theme]),
) as Record<ThemeId, CodeTheme>;

export const BACKGROUNDS: Array<{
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

export const BACKGROUND_BY_ID = Object.fromEntries(
  BACKGROUNDS.map((background) => [background.id, background]),
) as Record<BackgroundId, (typeof BACKGROUNDS)[number]>;

export const KEYWORDS: Record<Language, Set<string>> = {
  swift: new Set(
    "import struct class enum protocol extension func var let some any return if else guard switch case default for in while break continue throws throw try catch async await public private static self init true false nil".split(
      " ",
    ),
  ),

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

export const CONSTANTS: Record<Language, Set<string>> = {
  swift: new Set(["true", "false", "nil"]),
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

export const SNIPPETS: Array<{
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

export const search = debounce((query) => {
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

export const STARTER = SNIPPETS[0];

export const STARTER_CONFIG: CodeConfig = {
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

export const EXTENSIONS: Record<Language, string> = {
  swift: "swift",
  typescript: "ts",
  javascript: "js",
  python: "py",
  html: "html",
  css: "css",
  json: "json",
  sql: "sql",
  bash: "sh",
};

export function expandTabs(line: string) {
  let column = 0;
  return Array.from(line)
    .map((character) => {
      if (character === "\t") {
        const spaces = 2 - (column % 2);
        column += spaces;
        return " ".repeat(spaces);
      }
      column += 1;
      return character;
    })
    .join("");
}

export function tokenize(
  line: string,
  language: Language,
  theme: CodeTheme,
): Token[] {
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

export function layoutLines(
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

export function roundedRect(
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

export function renderDocument(
  config: CodeConfig,
  renderScale = RENDER_SCALE,
): {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  lines: number;
  visual: VisualLine[];
  gutter: number;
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
      : Math.round(Math.max(480, longest + gutter + codePad * 2 + outer * 2));
  const maxCodeWidth = Math.max(120, width - outer * 2 - codePad * 2 - gutter);
  const visual = layoutLines(lines, config, theme, maxCodeWidth, measure);
  const height =
    outer * 2 + headerHeight + codePad * 2 + visual.length * lineHeight;

  if (
    width * renderScale > 16384 ||
    height * renderScale > 16384 ||
    width * height * renderScale ** 2 > 40_000_000
  ) {
    throw new Error(
      "This snippet is too large to export. Use fewer lines or a smaller font size.",
    );
  }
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

  return { canvas, width, height, lines: lines.length, visual, gutter };
}

export function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "code"
  );
}

export function backgroundCss(backgroundId: BackgroundId) {
  const background = BACKGROUND_BY_ID[backgroundId] ?? BACKGROUNDS[0];
  if (!background.colors) return "transparent";
  return `linear-gradient(135deg, ${background.colors[0]}, ${background.colors[1]})`;
}

export function resizeCodeImageWidth(
  config: CodeConfig,
  width: number,
): CodeConfig {
  return {
    ...config,
    width: Math.round(Math.max(320, Math.min(2400, width))),
    autoWidth: false,
    wrap: true,
  };
}

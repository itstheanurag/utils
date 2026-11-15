import { marked } from "marked";
import TurndownService from "turndown";
import YAML from "yaml";
import { diffLines } from "diff";
import {
  base64ToBytes,
  bytesToBase64,
  escapeHtml,
  shuffle,
  toNumber,
} from "../utils";

export type TextOptions = Record<string, string | number | boolean | undefined>;

const tokenPattern = /[a-z0-9]+/gi;

export function slugify(input: string, separator = "-"): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, separator)
    .replace(new RegExp(`\\${separator}+`, "g"), separator)
    .replace(new RegExp(`^\\${separator}|\\${separator}$`, "g"), "");
}

function titleCase(input: string): string {
  const small = new Set([
    "a",
    "an",
    "and",
    "as",
    "at",
    "but",
    "by",
    "for",
    "from",
    "in",
    "into",
    "nor",
    "of",
    "on",
    "or",
    "over",
    "the",
    "to",
    "up",
    "with",
  ]);
  return input
    .toLowerCase()
    .split(/(\s+)/)
    .map((word, index, all) => {
      if (!word.trim()) return word;
      if (index > 0 && index < all.length - 1 && small.has(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join("");
}

function sentenceCase(input: string): string {
  return input
    .toLowerCase()
    .replace(
      /(^\s*|[.!?]\s+|\n\s*)([a-z])/g,
      (_, prefix: string, letter: string) => `${prefix}${letter.toUpperCase()}`,
    );
}

function toWords(input: string): string[] {
  return input
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_\-.]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function camelCase(input: string): string {
  return toWords(input)
    .map((word, index) => {
      const clean = word.toLowerCase();
      return index === 0
        ? clean
        : clean.charAt(0).toUpperCase() + clean.slice(1);
    })
    .join("");
}

function base64Encode(input: string): string {
  return bytesToBase64(new TextEncoder().encode(input));
}

function base64Decode(input: string): string {
  const cleaned = input
    .replace(/\s+/g, "")
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const padded = cleaned + "=".repeat((4 - (cleaned.length % 4)) % 4);
  return new TextDecoder().decode(base64ToBytes(padded));
}

function toHex(input: string): string {
  return Array.from(new TextEncoder().encode(input))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join(" ");
}

function fromHex(input: string): string {
  const clean = input.replace(/0x/gi, "").replace(/[^0-9a-f]/gi, "");
  if (clean.length % 2 !== 0)
    throw new Error(
      "Hex input must contain full bytes (an even number of hex digits).",
    );
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++)
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  return new TextDecoder().decode(bytes);
}

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Encode(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  while (output.length % 8 !== 0) output += "=";
  return output;
}

function base32Decode(input: string): string {
  const clean = input.toUpperCase().replace(/=+$/, "").replace(/\s+/g, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of clean) {
    const index = BASE32_ALPHABET.indexOf(char);
    if (index === -1) throw new Error(`Invalid Base32 character: ${char}`);
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new TextDecoder().decode(new Uint8Array(bytes));
}

const MORSE: Record<string, string> = {
  a: ".-",
  b: "-...",
  c: "-.-.",
  d: "-..",
  e: ".",
  f: "..-.",
  g: "--.",
  h: "....",
  i: "..",
  j: ".---",
  k: "-.-",
  l: ".-..",
  m: "--",
  n: "-.",
  o: "---",
  p: ".--.",
  q: "--.-",
  r: ".-.",
  s: "...",
  t: "-",
  u: "..-",
  v: "...-",
  w: ".--",
  x: "-..-",
  y: "-.--",
  z: "--..",
  "0": "-----",
  "1": ".----",
  "2": "..---",
  "3": "...--",
  "4": "....-",
  "5": ".....",
  "6": "-....",
  "7": "--...",
  "8": "---..",
  "9": "----.",
  ".": ".-.-.-",
  ",": "--..--",
  "?": "..--..",
  "'": ".----.",
  "!": "-.-.--",
  "/": "-..-.",
  "(": "-.--.",
  ")": "-.--.-",
  "&": ".-...",
  ":": "---...",
  ";": "-.-.-.",
  "=": "-...-",
  "+": ".-.-.",
  "-": "-....-",
  _: "..--.-",
  '"': ".-..-.",
  $: "...-..-",
  "@": ".--.-.",
};

function morseEncode(input: string): string {
  return input
    .toLowerCase()
    .split(/\s+/)
    .map((word) =>
      Array.from(word)
        .map((char) => MORSE[char] ?? "")
        .filter(Boolean)
        .join(" "),
    )
    .join(" / ");
}

function morseDecode(input: string): string {
  const reverse = Object.fromEntries(
    Object.entries(MORSE).map(([char, code]) => [code, char]),
  );
  return input
    .trim()
    .split(/\s*\/\s*/)
    .map((word) =>
      word
        .split(/\s+/)
        .map((code) => reverse[code] ?? "")
        .join(""),
    )
    .join(" ");
}

function roman(value: number): string {
  if (!Number.isInteger(value) || value <= 0 || value > 3999)
    throw new Error("Use a whole number between 1 and 3999.");
  const map: Array<[number, string]> = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let rest = value;
  let out = "";
  for (const [n, symbol] of map) {
    while (rest >= n) {
      out += symbol;
      rest -= n;
    }
  }
  return out;
}

function readability(input: string): {
  ease: number;
  grade: number;
  words: number;
  sentences: number;
  syllables: number;
  label: string;
} {
  const words = input.match(/\b[\w'’-]+\b/g) ?? [];
  const sentences = input
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const syllables = words.reduce(
    (sum, word) =>
      sum +
      Math.max(
        1,
        (word.toLowerCase().match(/[aeiouy]+/g) ?? []).length -
          (/[^aeiou]e$/.test(word.toLowerCase()) ? 1 : 0),
      ),
    0,
  );
  const wordCount = Math.max(words.length, 1);
  const sentenceCount = Math.max(sentences.length, 1);
  const ease = Math.max(
    0,
    Math.min(
      100,
      206.835 -
        1.015 * (wordCount / sentenceCount) -
        84.6 * (syllables / wordCount),
    ),
  );
  const grade = Math.max(
    0,
    0.39 * (wordCount / sentenceCount) + 11.8 * (syllables / wordCount) - 15.59,
  );
  const label =
    ease >= 80
      ? "Very easy"
      : ease >= 60
        ? "Plain English"
        : ease >= 45
          ? "Fairly difficult"
          : ease >= 30
            ? "Difficult"
            : "Very difficult";
  return {
    ease: Math.round(ease * 10) / 10,
    grade: Math.round(grade * 10) / 10,
    words: words.length,
    sentences: sentences.length,
    syllables,
    label,
  };
}

function summarize(input: string, count = 5): string {
  const sentences = input
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 20);
  if (sentences.length <= count) return sentences.join(" ");
  const freq = new Map<string, number>();
  for (const word of input.toLowerCase().match(/[a-z0-9']{3,}/g) ?? []) {
    if (!STOPWORDS.has(word)) freq.set(word, (freq.get(word) ?? 0) + 1);
  }
  const scores = sentences.map((sentence, index) => {
    const words = sentence.toLowerCase().match(/[a-z0-9']{3,}/g) ?? [];
    if (!words.length) return { sentence, index, score: 0 };
    const score =
      words.reduce((sum, word) => sum + (freq.get(word) ?? 0), 0) /
      Math.sqrt(words.length);
    return { sentence, index, score };
  });
  return scores
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.sentence)
    .join(" ");
}

const STOPWORDS = new Set(
  "the a an and or but if then than that this these those is are was were be been being to of in on at for from with by as it its into about over after before under above you your we our they their i me my he she his her them can could would should will just not no so very more most much many also only".split(
    " ",
  ),
);

function keywordStats(
  input: string,
  limit = 15,
): Array<{ word: string; count: number; density: number }> {
  const words = (
    input.toLowerCase().match(/[a-z][a-z0-9'-]{2,}/g) ?? []
  ).filter((word) => !STOPWORDS.has(word));
  const total = Math.max(1, (input.match(/\b[\w'-]+\b/g) ?? []).length);
  const freq = new Map<string, number>();
  for (const word of words) freq.set(word, (freq.get(word) ?? 0) + 1);
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => ({
      word,
      count,
      density: Math.round((count / total) * 10000) / 100,
    }));
}

function keywordPhrases(input: string, limit = 12): string[] {
  const words = input.toLowerCase().match(/[a-z][a-z0-9'-]{2,}/g) ?? [];
  const freq = new Map<string, number>();
  for (let i = 0; i < words.length - 1; i++) {
    if (STOPWORDS.has(words[i]) || STOPWORDS.has(words[i + 1])) continue;
    const phrase = `${words[i]} ${words[i + 1]}`;
    freq.set(phrase, (freq.get(phrase) ?? 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([phrase]) => phrase);
}

function deepSort(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(deepSort);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, deepSort(item)]),
    );
  }
  return value;
}

function jsonToType(
  value: unknown,
  name = "Root",
  interfaces: string[] = [],
  seen = new Map<string, unknown>(),
): string {
  if (Array.isArray(value))
    return `${jsonToType(value[0] ?? null, name, interfaces, seen)}[]`;
  if (value === null) return "null";
  if (typeof value !== "object") return typeof value;
  const object = value as Record<string, unknown>;
  if (seen.has(name)) return name;
  seen.set(name, value);
  const childNames: string[] = [];
  const lines = Object.entries(object).map(([key, item]) => {
    let type: string;
    if (Array.isArray(item)) {
      const inner = item[0];
      if (inner && typeof inner === "object") {
        const childName = `${name}${key.charAt(0).toUpperCase()}${key.slice(1)}Item`;
        const child = jsonToType(inner, childName, interfaces, seen);
        type = `${child}[]`;
      } else {
        type = `${jsonToType(inner, name, interfaces, seen)}[]`;
      }
    } else if (item && typeof item === "object") {
      const childName = `${name}${key.charAt(0).toUpperCase()}${key.slice(1)}`;
      jsonToType(item, childName, interfaces, seen);
      childNames.push(childName);
      type = childName;
    } else {
      type = jsonToType(item, name, interfaces, seen);
    }
    return `  ${/^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)}: ${type};`;
  });
  interfaces.unshift(`export interface ${name} {\n${lines.join("\n")}\n}`);
  return name;
}

function escapeXml(value: string): string {
  return escapeHtml(value);
}

function jsonToXml(value: unknown, root = "root", indent = 0): string {
  const pad = "  ".repeat(indent);
  if (value === null) return `${pad}<${root} />`;
  if (Array.isArray(value))
    return value.map((item) => jsonToXml(item, root, indent)).join("\n");
  if (typeof value === "object") {
    const body = Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => jsonToXml(item, key, indent + 1))
      .join("\n");
    return `${pad}<${root}>\n${body}\n${pad}</${root}>`;
  }
  return `${pad}<${root}>${escapeXml(String(value))}</${root}>`;
}

function flattenJson(
  value: unknown,
  prefix = "",
  result: Record<string, unknown> = {},
): Record<string, unknown> {
  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      flattenJson(item, `${prefix}[${index}]`, result),
    );
  } else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(
      value as Record<string, unknown>,
    )) {
      flattenJson(item, prefix ? `${prefix}.${key}` : key, result);
    }
  } else {
    result[prefix || "value"] = value;
  }
  return result;
}

function removeNulls(value: unknown): unknown {
  if (Array.isArray(value))
    return value
      .map(removeNulls)
      .filter((item) => item !== null && item !== undefined && item !== "");
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .map(([key, item]) => [key, removeNulls(item)] as const)
        .filter(
          ([, item]) => item !== null && item !== undefined && item !== "",
        ),
    );
  }
  return value;
}

function collectKeys(value: unknown, keys = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach((item) => collectKeys(item, keys));
  else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(
      value as Record<string, unknown>,
    )) {
      keys.add(key);
      collectKeys(item, keys);
    }
  }
  return keys;
}

function byteSize(value: unknown): number {
  return new TextEncoder().encode(JSON.stringify(value)).length;
}

function crc32(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, "0");
}

function htmlToMarkdown(html: string): string {
  const turndown = new TurndownService({
    headingStyle: "atx",
    bulletListMarker: "-",
    codeBlockStyle: "fenced",
  });
  return turndown.turndown(html);
}

function stripHtml(input: string): string {
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ");
}

function minifyCss(input: string): string {
  return input
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

function minifyJs(input: string): string {
  return input
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:\\])\/\/.*$/gm, "$1")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

function minifyHtml(input: string): string {
  return input
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function beautifyHtml(input: string): string {
  let depth = 0;
  const tokens = input.replace(/>\s*</g, ">\n<").split("\n");
  return tokens
    .map((token) => {
      const trimmed = token.trim();
      if (!trimmed) return "";
      if (/^<\//.test(trimmed)) depth = Math.max(0, depth - 1);
      const line = `${"  ".repeat(depth)}${trimmed}`;
      if (
        /^<[^!/][^>]*[^/]>$/.test(trimmed) &&
        !/^<(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)\b/i.test(
          trimmed,
        )
      )
        depth++;
      return line;
    })
    .filter(Boolean)
    .join("\n");
}

function beautifyCss(input: string): string {
  return input
    .replace(/\s*\{\s*/g, " {\n  ")
    .replace(/;\s*/g, ";\n  ")
    .replace(/\s*\}\s*/g, "\n}\n\n")
    .replace(/\n\s*\n\s*/g, "\n")
    .trim();
}

function formatXml(input: string): string {
  const reg = /(>)(<)(\/*)/g;
  const xml = input.replace(reg, "$1\n$2$3");
  let depth = 0;
  return xml
    .split("\n")
    .map((node) => {
      let indent = 0;
      if (/^<\/\w/.test(node)) depth = Math.max(0, depth - 1);
      else if (
        !/^<\?/.test(node) &&
        !/^<!/.test(node) &&
        !/^<[^!?/][^>]*\/>$/.test(node) &&
        !/^<[^!?/][^>]*>$/.test(node)
      )
        indent = 0;
      if (/^</.test(node)) {
        indent = depth;
        if (/^<[^!?/][^>]*[^/]>$/.test(node)) depth++;
      } else indent = depth;
      return `${"  ".repeat(Math.max(0, indent))}${node}`;
    })
    .filter(Boolean)
    .join("\n");
}

function formatSql(input: string): string {
  const keywords =
    /\b(SELECT|FROM|WHERE|INNER JOIN|LEFT JOIN|RIGHT JOIN|JOIN|GROUP BY|ORDER BY|HAVING|LIMIT|OFFSET|INSERT INTO|VALUES|UPDATE|SET|DELETE FROM|CREATE TABLE|ALTER TABLE|DROP TABLE|UNION ALL|UNION|ON|AND|OR|AS|CASE|WHEN|THEN|ELSE|END)\b/gi;
  return input
    .replace(/\s+/g, " ")
    .replace(keywords, (word) => `\n${word.toUpperCase()}`)
    .replace(/,\s*/g, ",\n  ")
    .replace(/^\n/, "")
    .replace(/\n(AND|OR)\b/g, "\n  $1")
    .trim();
}

function parseCron(expression: string): string {
  const parts = expression.trim().split(/\s+/);
  if (parts.length < 5)
    throw new Error(
      "Cron expressions need 5 fields: minute hour day-of-month month day-of-week.",
    );
  const [minute, hour, day, month, weekday] = parts;
  const describe = (value: string, unit: string) =>
    value === "*"
      ? `every ${unit}`
      : /^\*\/\d+$/.test(value)
        ? `every ${value.split("/")[1]} ${unit}s`
        : value.includes(",")
          ? `${unit}s ${value}`
          : `${unit} ${value}`;
  return [
    `Minute: ${describe(minute, "minute")}`,
    `Hour: ${describe(hour, "hour")}`,
    `Day of month: ${describe(day, "day")}`,
    `Month: ${describe(month, "month")}`,
    `Day of week: ${describe(weekday, "weekday")}`,
    "",
    `Runs at ${hour === "*" ? "every hour" : hour.padStart(2, "0")}:${minute === "*" ? "every minute" : minute.padStart(2, "0")}, on ${day === "*" ? "every day" : `day ${day}`} of ${month === "*" ? "every month" : `month ${month}`}.`,
  ].join("\n");
}

function decodeJwt(token: string): string {
  const parts = token.trim().split(".");
  if (parts.length < 2)
    throw new Error(
      "That does not look like a JWT. Expected header.payload.signature.",
    );
  const decode = (part: string) => {
    const normalized = part.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.stringify(
      JSON.parse(
        new TextDecoder().decode(
          base64ToBytes(
            normalized + "=".repeat((4 - (normalized.length % 4)) % 4),
          ),
        ),
      ),
      null,
      2,
    );
  };
  return `HEADER\n${decode(parts[0])}\n\nPAYLOAD\n${decode(parts[1])}\n\nSIGNATURE\n${parts[2] ?? "(none)"}\n\nNote: decoding does not verify the signature.`;
}

function parseUrl(input: string): string {
  const url = new URL(
    input.trim().match(/^[a-z]+:\/\//i)
      ? input.trim()
      : `https://${input.trim()}`,
  );
  return [
    `Protocol: ${url.protocol}`,
    `Host: ${url.hostname}`,
    `Port: ${url.port || "(default)"}`,
    `Path: ${url.pathname}`,
    `Query: ${url.search || "(none)"}`,
    `Hash: ${url.hash || "(none)"}`,
    "",
    "Parameters:",
    ...[...url.searchParams.entries()].map(
      ([key, value]) => `  ${key} = ${value}`,
    ),
  ].join("\n");
}

function curlToFetch(input: string): string {
  const url =
    input.match(/https?:\/\/[^\s'"\\]+/)?.[0] ?? "https://utils.sbs";
  const method =
    input.match(/-X\s+([A-Z]+)/)?.[1] ??
    (input.includes("-d ") || input.includes("--data") ? "POST" : "GET");
  const headers: Record<string, string> = {};
  const headerRegex = /-H\s+['"]([^'"]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = headerRegex.exec(input))) {
    const [key, ...rest] = match[1].split(":");
    headers[key.trim()] = rest.join(":").trim();
  }
  const body = input.match(/(?:-d|--data(?:-raw)?)\s+['"]([^'"]+)['"]/)?.[1];
  return `const response = await fetch(${JSON.stringify(url)}, {\n  method: ${JSON.stringify(method)},${Object.keys(headers).length ? `\n  headers: ${JSON.stringify(headers, null, 2)},` : ""}${body ? `\n  body: ${JSON.stringify(body)},` : ""}\n});\n\nconst data = await response.json();\nconsole.log(data);`;
}

function htmlEntityEncode(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function htmlEntityDecode(input: string): string {
  if (typeof document !== "undefined") {
    const textarea = document.createElement("textarea");
    textarea.innerHTML = input;
    return textarea.value;
  }
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function alphanumeric(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

const CAPTION_OPENERS = [
  "Hot take:",
  "Small reminder:",
  "Here is the thing:",
  "Nobody talks about this enough:",
  "A quick story:",
  "Unpopular opinion:",
];

function generateHashtags(topic: string): string {
  const base = alphanumeric(topic);
  if (!base) throw new Error("Add a topic or keyword first.");
  const words = base.match(/[a-z0-9]+/g) ?? [base];
  const tags = new Set<string>([
    `#${base}`,
    "#" + words.join(""),
    ...words.map((word) => `#${word}`),
  ]);
  const suffixes = [
    "tips",
    "life",
    "daily",
    "inspo",
    "community",
    "love",
    "2026",
    "ideas",
    "creator",
    "business",
  ];
  suffixes.forEach((suffix) => tags.add(`#${base}${suffix}`));
  return [...tags].slice(0, 30).join(" ");
}

function socialCaption(topic: string, tone: string): string {
  const subject = topic.trim() || "this";
  const openers: Record<string, string> = {
    friendly: `A little note about ${subject}:`,
    bold: `Let’s talk about ${subject}.`,
    professional: `A quick insight on ${subject}:`,
    funny: `Me, thinking I understood ${subject}… anyway:`,
    minimal: `${subject}.`,
  };
  return `${openers[tone] ?? openers.friendly}\n\nThe best ideas rarely arrive fully formed. They start as a question, a draft, a conversation — and get better when shared.\n\nWhat would you add?\n\n#${alphanumeric(subject).slice(0, 24) || "create"} #ideas #learn`;
}

function usernameIdeas(input: string): string {
  const base = alphanumeric(input) || "creator";
  const patterns = [
    base,
    `${base}hq`,
    `the${base}`,
    `${base}studio`,
    `${base}co`,
    `hey${base}`,
    `${base}daily`,
    `${base}x`,
    `real${base}`,
    `${base}lab`,
    `${base}works`,
    `by${base}`,
  ];
  return [...new Set(patterns)].slice(0, 12).join("\n");
}

function emojiFor(text: string): string {
  const map: Array<[RegExp, string[]]> = [
    [/love|heart|date/i, ["❤️", "💘", "🥰"]],
    [/money|business|finance/i, ["💸", "📈", "💰"]],
    [/food|recipe|eat/i, ["🍜", "🥑", "👨‍🍳"]],
    [/travel|trip|world/i, ["✈️", "🌍", "🧳"]],
    [/fitness|gym|workout/i, ["💪", "🏃", "🔥"]],
    [/tech|code|build/i, ["💻", "⚡", "🛠️"]],
    [/design|art|creative/i, ["🎨", "✨", "🖌️"]],
    [/nature|plant|garden/i, ["🌿", "🌱", "🌞"]],
    [/music|audio/i, ["🎧", "🎵", "🔊"]],
    [/book|read|write/i, ["📚", "✍️", "📝"]],
  ];
  for (const [pattern, emojis] of map)
    if (pattern.test(text)) return emojis.join(" ");
  return "✨ 🙌 🔥";
}

function buildMetaTags(options: TextOptions, input: string): string {
  const title = String(options.title ?? input.split("\n")[0] ?? "");
  const description = String(
    options.description ?? options.desc ?? input.split("\n").slice(1).join(" "),
  );
  const url = String(options.url ?? "https://utils.sbs");
  const image = String(options.image ?? "https://utils.sbs/og-image.jpg");
  return `<title>${title}</title>\n<meta name="description" content="${description}" />\n<link rel="canonical" href="${url}" />\n\n<!-- Open Graph -->\n<meta property="og:type" content="website" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${description}" />\n<meta property="og:url" content="${url}" />\n<meta property="og:image" content="${image}" />\n\n<!-- X / Twitter -->\n<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="${title}" />\n<meta name="twitter:description" content="${description}" />\n<meta name="twitter:image" content="${image}" />`;
}

function buildRobots(options: TextOptions, input: string): string {
  const sitemap = String(
    options.sitemap ??
      (input.trim()
        ? `${input.trim().replace(/\/$/, "")}/sitemap.xml`
        : "https://utils.sbs/sitemap.xml"),
  );
  const disallow = String(options.disallow ?? "/admin/\n/private/");
  return `User-agent: *\nAllow: /\n${disallow
    .split("\n")
    .filter(Boolean)
    .map((line) => `Disallow: ${line}`)
    .join("\n")}\n\nSitemap: ${sitemap}`;
}

function buildSitemap(input: string, options: TextOptions): string {
  const raw = input.trim() || String(options.urls ?? "");
  const urls = raw.split(/\s+/).filter((line) => /^https?:\/\//i.test(line));
  if (!urls.length) throw new Error("Add at least one URL (one per line).");
  const today = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url>\n    <loc>${escapeXml(url)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`).join("\n")}\n</urlset>`;
}

function buildSchema(options: TextOptions, input: string): string {
  const type = String(options.type ?? "Article");
  const name = String(options.title ?? input.split("\n")[0] ?? "Page title");
  const description = String(
    options.description ?? input.split("\n").slice(1).join(" ") ?? "",
  );
  const url = String(options.url ?? "https://utils.sbs");
  if (type === "FAQPage") {
    const lines = input
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const questions = lines.slice(0, 8).map((line) => ({
      "@type": "Question",
      name: line,
      acceptedAnswer: { "@type": "Answer", text: "Add your answer here." },
    }));
    return `<script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: questions }, null, 2)}\n</script>`;
  }
  const data =
    type === "Product"
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name,
          description,
          url,
          offers: {
            "@type": "Offer",
            price: "0.00",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
          },
        }
      : {
          "@context": "https://schema.org",
          "@type": type,
          headline: name,
          description,
          url,
          datePublished: new Date().toISOString().slice(0, 10),
          author: { "@type": "Person", name: "Author" },
        };
  return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`;
}

function buildOpenGraph(options: TextOptions, input: string): string {
  const title = String(options.title ?? input.split("\n")[0] ?? "");
  const description = String(
    options.description ?? input.split("\n").slice(1).join(" "),
  );
  const url = String(options.url ?? "https://utils.sbs");
  const image = String(options.image ?? "https://utils.sbs/og.jpg");
  return `<meta property="og:type" content="${String(options.type ?? "website")}" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${description}" />\n<meta property="og:url" content="${url}" />\n<meta property="og:image" content="${image}" />\n<meta property="og:site_name" content="${String(options.site ?? "Site name")}" />`;
}

function buildTwitterCard(options: TextOptions, input: string): string {
  const title = String(options.title ?? input.split("\n")[0] ?? "");
  const description = String(
    options.description ?? input.split("\n").slice(1).join(" "),
  );
  return `<meta name="twitter:card" content="${String(options.card ?? "summary_large_image")}" />\n<meta name="twitter:title" content="${title}" />\n<meta name="twitter:description" content="${description}" />\n<meta name="twitter:image" content="${String(options.image ?? "https://utils.sbs/card.jpg")}" />\n<meta name="twitter:site" content="${String(options.site ?? "@yourhandle")}" />`;
}

function buildUtm(options: TextOptions): string {
  const base = String(options.url ?? "https://utils.sbs");
  try {
    const url = new URL(base);
    const params: Array<[string, string]> = [
      ["utm_source", String(options.source ?? "")],
      ["utm_medium", String(options.medium ?? "")],
      ["utm_campaign", String(options.campaign ?? "")],
      ["utm_term", String(options.term ?? "")],
      ["utm_content", String(options.content ?? "")],
    ];
    for (const [key, value] of params)
      if (value.trim()) url.searchParams.set(key, value.trim());
    return url.toString();
  } catch {
    throw new Error("Enter a full URL including https://");
  }
}

function buildSerp(options: TextOptions, input: string): string {
  const title = String(
    options.title ?? input.split("\n")[0] ?? "Your page title",
  );
  const url = String(options.url ?? "https://utils.sbs/page");
  const description = String(
    options.description ?? input.split("\n").slice(1).join(" "),
  );
  return `┌─ Search result preview ─────────────────\n│ ${url.replace(/^https?:\/\//, "")}\n│ ${title}\n│ ${description}\n└────────────────────────────────────────\n\nTitle length: ${title.length} characters\nDescription length: ${description.length} characters`;
}

function buildViewport(options: TextOptions, input: string): string {
  return `<meta name="viewport" content="${String(options.content ?? input.trim() ?? "width=device-width, initial-scale=1")}" />`;
}

function buildFlexbox(options: TextOptions): string {
  const direction = String(options.direction ?? "row");
  const justify = String(options.justify ?? "flex-start");
  const align = String(options.align ?? "stretch");
  const gap = String(options.gap ?? "16px");
  const wrap = String(options.wrap ?? "nowrap");
  return `.flex-container {\n  display: flex;\n  flex-direction: ${direction};\n  justify-content: ${justify};\n  align-items: ${align};\n  flex-wrap: ${wrap};\n  gap: ${gap};\n}`;
}

function buildGrid(options: TextOptions): string {
  const columns = String(options.columns ?? "repeat(3, 1fr)");
  const rows = String(options.rows ?? "auto");
  const gap = String(options.gap ?? "16px");
  return `.grid-container {\n  display: grid;\n  grid-template-columns: ${columns};\n  grid-template-rows: ${rows};\n  gap: ${gap};\n}`;
}

function buildButtonCss(options: TextOptions): string {
  const bg = String(options.bg ?? "#12130f");
  const color = String(options.color ?? "#ffffff");
  const radius = String(options.radius ?? "999px");
  return `.button {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 8px;\n  padding: 12px 20px;\n  border: 1px solid transparent;\n  border-radius: ${radius};\n  background: ${bg};\n  color: ${color};\n  font: inherit;\n  font-weight: 600;\n  cursor: pointer;\n  transition: transform 160ms ease, opacity 160ms ease;\n}\n\n.button:hover { opacity: 0.88; }\n.button:active { transform: translateY(1px); }\n.button:focus-visible { outline: 2px solid ${bg}; outline-offset: 3px; }`;
}

function buildPattern(options: TextOptions): string {
  const type = String(options.type ?? "dots");
  const size = String(options.size ?? "20px");
  const color = String(options.color ?? "#12130f");
  if (type === "stripes")
    return `background-image: repeating-linear-gradient(45deg, ${color} 0, ${color} 1px, transparent 1px, transparent ${size});`;
  if (type === "grid")
    return `background-image: linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px);\nbackground-size: ${size} ${size};`;
  return `background-image: radial-gradient(${color} 1px, transparent 1px);\nbackground-size: ${size} ${size};`;
}

function buildCssReset(): string {
  return `*, *::before, *::after { box-sizing: border-box; }\n* { margin: 0; }\nhtml, body { min-height: 100%; }\nbody { line-height: 1.5; -webkit-font-smoothing: antialiased; }\nimg, picture, video, canvas, svg { display: block; max-width: 100%; }\ninput, button, textarea, select { font: inherit; }\np, h1, h2, h3, h4, h5, h6 { overflow-wrap: break-word; }\n@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }`;
}

function buildInvoice(options: TextOptions, input: string): string {
  const from = String(options.from ?? "Your Studio");
  const to = String(options.to ?? "Client Name");
  const number = String(options.number ?? "INV-001");
  const amount = toNumber(options.amount, 0);
  const tax = toNumber(options.tax, 0);
  const total = amount * (1 + tax / 100);
  const notes = String(options.notes ?? input ?? "");
  return `<article style="max-width:720px;margin:0 auto;font-family:system-ui,sans-serif;color:#12130f">\n  <header style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #12130f;padding-bottom:24px">\n    <div><h1 style="margin:0;font-size:32px">Invoice</h1><p style="margin:8px 0 0">${escapeHtml(number)}</p></div>\n    <div style="text-align:right"><strong>${escapeHtml(from)}</strong><p style="margin:8px 0 0">Issued ${new Date().toLocaleDateString()}</p></div>\n  </header>\n  <p style="margin:32px 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.08em">Billed to</p>\n  <p style="margin:0"><strong>${escapeHtml(to)}</strong></p>\n  <table style="width:100%;margin:40px 0;border-collapse:collapse"><thead><tr style="text-align:left;border-bottom:1px solid #ddd"><th style="padding:12px 0">Description</th><th style="text-align:right">Amount</th></tr></thead><tbody><tr><td style="padding:16px 0">Professional services</td><td style="text-align:right">$${amount.toFixed(2)}</td></tr><tr><td style="padding:8px 0">Tax (${tax}%)</td><td style="text-align:right">$${(total - amount).toFixed(2)}</td></tr><tr style="border-top:2px solid #12130f;font-size:20px"><td style="padding:16px 0"><strong>Total</strong></td><td style="text-align:right"><strong>$${total.toFixed(2)}</strong></td></tr></tbody></table>\n  <p style="color:#666;font-size:14px">${escapeHtml(notes)}</p>\n</article>`;
}

function buildBusinessQuote(options: TextOptions, input: string): string {
  const from = String(options.from ?? "Your Studio");
  const to = String(options.to ?? "Client Name");
  const number = String(options.number ?? "QT-001");
  const amount = toNumber(options.amount, 0);
  const tax = toNumber(options.tax, 0);
  const total = amount * (1 + tax / 100);
  const valid = String(options.valid ?? "30 days");
  const notes = String(options.notes ?? input ?? "");
  return `<article style="max-width:720px;margin:0 auto;font-family:system-ui,sans-serif;color:#12130f">\n  <header style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #12130f;padding-bottom:24px">\n    <div><h1 style="margin:0;font-size:32px">Quote</h1><p style="margin:8px 0 0">${escapeHtml(number)}</p></div>\n    <div style="text-align:right"><strong>${escapeHtml(from)}</strong><p style="margin:8px 0 0">Issued ${new Date().toLocaleDateString()}</p><p style="margin:4px 0 0">Valid for ${escapeHtml(valid)}</p></div>\n  </header>\n  <p style="margin:32px 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.08em">Prepared for</p>\n  <p style="margin:0"><strong>${escapeHtml(to)}</strong></p>\n  <table style="width:100%;margin:40px 0;border-collapse:collapse"><thead><tr style="text-align:left;border-bottom:1px solid #ddd"><th style="padding:12px 0">Description</th><th style="text-align:right">Amount</th></tr></thead><tbody><tr><td style="padding:16px 0">Quoted work</td><td style="text-align:right">$${amount.toFixed(2)}</td></tr><tr><td style="padding:8px 0">Tax (${tax}%)</td><td style="text-align:right">$${(total - amount).toFixed(2)}</td></tr><tr style="border-top:2px solid #12130f;font-size:20px"><td style="padding:16px 0"><strong>Total</strong></td><td style="text-align:right"><strong>$${total.toFixed(2)}</strong></td></tr></tbody></table>\n  <p style="color:#666;font-size:14px;white-space:pre-line">${escapeHtml(notes)}</p>\n</article>`;
}

function buildReceipt(options: TextOptions, input: string): string {
  const from = String(options.from ?? "Your Business");
  const to = String(options.to ?? "Customer");
  const number = String(options.number ?? "RCT-001");
  const amount = toNumber(options.amount, 0);
  const tax = toNumber(options.tax, 0);
  const method = String(options.method ?? "Card");
  const notes = String(options.notes ?? input ?? "");
  const taxPortion = tax > 0 ? amount * (tax / (100 + tax)) : 0;
  return `<article style="max-width:720px;margin:0 auto;font-family:system-ui,sans-serif;color:#12130f">\n  <header style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #12130f;padding-bottom:24px">\n    <div><h1 style="margin:0;font-size:32px">Receipt</h1><p style="margin:8px 0 0">${escapeHtml(number)}</p></div>\n    <div style="text-align:right"><strong>${escapeHtml(from)}</strong><p style="margin:8px 0 0">${new Date().toLocaleDateString()}</p></div>\n  </header>\n  <p style="margin:32px 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.08em">Received from</p>\n  <p style="margin:0"><strong>${escapeHtml(to)}</strong></p>\n  <table style="width:100%;margin:40px 0;border-collapse:collapse"><tbody><tr><td style="padding:12px 0">Payment method</td><td style="text-align:right">${escapeHtml(method)}</td></tr>${tax > 0 ? `<tr><td style="padding:8px 0">Tax included (${tax}%)</td><td style="text-align:right">$${taxPortion.toFixed(2)}</td></tr>` : ""}<tr style="border-top:2px solid #12130f;font-size:20px"><td style="padding:16px 0"><strong>Total paid</strong></td><td style="text-align:right"><strong>$${amount.toFixed(2)}</strong></td></tr></tbody></table>\n  <p style="color:#666;font-size:14px;white-space:pre-line">${escapeHtml(notes)}</p>\n</article>`;
}

function buildPurchaseOrder(options: TextOptions, input: string): string {
  const company = String(options.company ?? "Your Company");
  const supplier = String(options.supplier ?? "Supplier");
  const number = String(options.number ?? "PO-001");
  const amount = toNumber(options.amount, 0);
  const tax = toNumber(options.tax, 0);
  const total = amount * (1 + tax / 100);
  const delivery = String(options.delivery ?? "");
  const notes = String(options.notes ?? input ?? "");
  return `<article style="max-width:720px;margin:0 auto;font-family:system-ui,sans-serif;color:#12130f">\n  <header style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #12130f;padding-bottom:24px">\n    <div><h1 style="margin:0;font-size:32px">Purchase Order</h1><p style="margin:8px 0 0">${escapeHtml(number)}</p></div>\n    <div style="text-align:right"><strong>${escapeHtml(company)}</strong><p style="margin:8px 0 0">${new Date().toLocaleDateString()}</p></div>\n  </header>\n  <p style="margin:32px 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.08em">Supplier</p>\n  <p style="margin:0"><strong>${escapeHtml(supplier)}</strong></p>\n  ${delivery ? `<p style="margin:16px 0 0;font-size:14px;color:#666">Deliver to: ${escapeHtml(delivery)}</p>` : ""}\n  <table style="width:100%;margin:40px 0;border-collapse:collapse"><thead><tr style="text-align:left;border-bottom:1px solid #ddd"><th style="padding:12px 0">Description</th><th style="text-align:right">Amount</th></tr></thead><tbody><tr><td style="padding:16px 0">Goods and services</td><td style="text-align:right">$${amount.toFixed(2)}</td></tr><tr><td style="padding:8px 0">Tax (${tax}%)</td><td style="text-align:right">$${(total - amount).toFixed(2)}</td></tr><tr style="border-top:2px solid #12130f;font-size:20px"><td style="padding:16px 0"><strong>Total</strong></td><td style="text-align:right"><strong>$${total.toFixed(2)}</strong></td></tr></tbody></table>\n  <p style="color:#666;font-size:14px;white-space:pre-line">${escapeHtml(notes)}</p>\n</article>`;
}

function buildPaymentReminder(options: TextOptions, input: string): string {
  const from = String(options.from ?? "Your Business");
  const client = String(options.client ?? "Client");
  const invoice = String(options.invoice ?? "INV-001");
  const amount = toNumber(options.amount, 0);
  const due = String(options.due ?? "");
  const tone = String(options.tone ?? "friendly");
  const note = String(options.notes ?? input ?? "").trim();
  const opening =
    tone === "firm"
      ? `I am writing about invoice ${invoice} for $${amount.toFixed(2)}, which was due${due ? ` on ${due}` : ""}. It remains unpaid.`
      : tone === "professional"
        ? `This is a reminder that invoice ${invoice} for $${amount.toFixed(2)} was due${due ? ` on ${due}` : ""}.`
        : `I hope you are well. A quick reminder that invoice ${invoice} for $${amount.toFixed(2)} was due${due ? ` on ${due}` : ""}.`;
  const close =
    tone === "firm"
      ? "Please confirm when payment will be made. If there is an issue with the invoice, let me know so we can resolve it."
      : "If the payment is already on its way, please ignore this note. I am happy to resend the invoice if needed.";
  return `Subject: Payment reminder — Invoice ${invoice}\n\nHello ${client},\n\n${opening}\n\n${note ? `${note}\n\n` : ""}${close}\n\nBest regards,\n${from}`;
}

function buildProposal(options: TextOptions, input: string): string {
  const company = String(options.company ?? "Your Company");
  const client = String(options.client ?? "Client");
  const project = String(options.project ?? "Project");
  const budget = String(options.budget ?? "To be agreed");
  const timeline = String(options.timeline ?? "To be agreed");
  const scope = String(options.notes ?? input ?? "").trim();
  return `# ${project}\n\nPrepared for ${client} by ${company}\n\n## Overview\nThis proposal outlines the work, timeline and investment for ${project}. The goal is a clear, practical process with defined deliverables and a straightforward handoff.\n\n## Scope and deliverables\n${scope || "Discovery, planning, production and final delivery."}\n\n## Timeline\n${timeline}\n\n## Investment\n${budget}\n\n## Next steps\nReview this proposal and reply with any questions. Once approved, we will confirm the schedule and begin with a short kickoff.\n`;
}

function linkedinHeadlines(input: string): string {
  const role = input.trim() || "product designer";
  const title = titleCase(role);
  return [
    `${title} turning complex problems into simple, useful products`,
    `${title} | research, craft and shipped work`,
    `Helping teams ship better ${role} — one clear decision at a time`,
    `${title} focused on clarity, craft and measurable outcomes`,
    `I make ${role} feel effortless for the people who use it`,
    `${title} · accessible experiences that hold up in the real world`,
    `From first idea to launch: ${title} with a bias for shipping`,
    `${title} who cares about the details and the outcome`,
    `Making ${role} clearer, faster and easier to maintain`,
    `${title} — strategy, collaboration and thoughtful execution`,
  ].join("\n");
}

function youtubeTitles(input: string): string {
  const topic = input.trim() || "your topic";
  const title = titleCase(topic);
  return [
    `${title}: The Complete Beginner's Guide`,
    `I Tried ${title} for 30 Days — Here's What Happened`,
    `${title} in 10 Minutes`,
    `5 ${title} Mistakes Everyone Makes`,
    `The Truth About ${title}`,
    `How to Get Started With ${title}`,
    `${title} — What Nobody Tells You`,
    `The Fastest Way to Learn ${title}`,
    `${title} Explained Simply`,
    `Stop Doing This With ${title}`,
  ].join("\n");
}

function youtubeDescription(input: string): string {
  const topic = input.trim() || "your topic";
  const title = titleCase(topic);
  return `${title} — a practical walkthrough.\n\nIn this video we cover the essentials, the common mistakes and a simple process you can follow.\n\nChapters\n00:00 Intro\n00:45 Why ${topic} matters\n02:10 Getting started\n05:30 A practical example\n08:15 Common mistakes\n10:00 Next steps\n\nResources\n- Add your links here\n- Add your tools here\n\n#${alphanumeric(topic).split(/\s+/).filter(Boolean).slice(0, 3).join(" #") || "tutorial"}`;
}

function pinterestDescriptions(input: string): string {
  const topic = input.trim() || "your idea";
  const title = titleCase(topic);
  return [
    `${title}: a simple idea worth saving. Save this pin for later and follow for more practical inspiration.`,
    `Looking for ${topic} ideas? This pin breaks it down into a clear, easy-to-try starting point.`,
    `${title} made simple. Pin it now, come back when you are ready to make it.`,
    `A useful ${topic} reference — clear steps, fewer decisions and a result you can actually finish.`,
    `Save this ${topic} guide for your next project. Practical, approachable and easy to share.`,
  ].join("\n\n");
}

function redditTitles(input: string): string {
  const topic = input.trim() || "your topic";
  const title = titleCase(topic);
  return [
    `${title}: what actually worked for me`,
    `I spent a month learning ${title} — here is what surprised me`,
    `A practical guide to ${title} for beginners`,
    `What do you wish you knew before starting ${title}?`,
    `${title}: common mistakes and how to avoid them`,
    `Honest thoughts on ${title} after trying it`,
    `Looking for advice on ${title} — where should I start?`,
    `The ${title} checklist I wish I had earlier`,
    `Is ${title} worth it? My experience so far`,
    `A few lessons from ${title} that changed my approach`,
  ].join("\n");
}

function redactText(text: string, options: TextOptions): string {
  const marker = String(options.replacement ?? "██████");
  const custom = String(options.custom ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  let output = text;
  if (String(options.cards) === "true") {
    output = output.replace(/\b(?:\d[ -]*?){13,19}\b/g, marker);
  }
  if (String(options.phones) === "true") {
    output = output.replace(/\+?\d[\d\s().-]{6,}\d/g, marker);
  }
  if (String(options.emails) === "true") {
    output = output.replace(
      /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,
      marker,
    );
  }
  if (String(options.urls) === "true") {
    output = output.replace(/https?:\/\/\S+/gi, marker);
  }
  for (const term of custom) {
    output = output.split(term).join(marker);
  }
  return output;
}

function checkRedactions(text: string): string {
  const markers = text.match(/(?:█{2,}|\[REDACTED\]|<REDACTED>|\*{3,}|X{3,})/gi);
  const emails = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi);
  const cards = text.match(/\b(?:\d[ -]*?){13,19}\b/g);
  const phones = text.match(/\+?\d[\d\s().-]{6,}\d/g);
  const urls = text.match(/https?:\/\/\S+/gi);
  const concerns: string[] = [];
  if (emails?.length) concerns.push(`${emails.length} email address(es)`);
  if (cards?.length) concerns.push(`${cards.length} card-like number(s)`);
  if (phones?.length) concerns.push(`${phones.length} phone-like number(s)`);
  if (urls?.length) concerns.push(`${urls.length} URL(s)`);

  return [
    `Redaction markers: ${markers?.length ?? 0}`,
    `Email addresses: ${emails?.length ?? 0}`,
    `Card-like numbers: ${cards?.length ?? 0}`,
    `Phone-like numbers: ${phones?.length ?? 0}`,
    `URLs: ${urls?.length ?? 0}`,
    "",
    concerns.length
      ? `Potential leftovers to review:\n${concerns.map((item) => `• ${item}`).join("\n")}`
      : "No obvious sensitive patterns found.",
    "",
    "This is a text check, not a guarantee. Always inspect the final document before sharing it.",
  ].join("\n");
}

function buildSignature(options: TextOptions): string {
  const name = String(options.name ?? "Alex Morgan");
  const role = String(options.role ?? "Product Designer");
  const company = String(options.company ?? "Studio");
  const email = String(options.email ?? "alex@example.com");
  const phone = String(options.phone ?? "");
  const site = String(options.site ?? "");
  return `<table cellpadding="0" cellspacing="0" style="font-family:Arial,sans-serif;color:#222;font-size:14px">\n  <tr>\n    <td style="padding-right:18px;border-right:2px solid #c6f24e"><strong style="font-size:17px">${escapeHtml(name)}</strong><br>${escapeHtml(role)}<br>${escapeHtml(company)}</td>\n    <td style="padding-left:18px;line-height:1.7">${email ? `<a href="mailto:${escapeHtml(email)}" style="color:#222">${escapeHtml(email)}</a><br>` : ""}${phone ? `${escapeHtml(phone)}<br>` : ""}${site ? `<a href="${escapeHtml(site)}" style="color:#222">${escapeHtml(site)}</a>` : ""}</td>\n  </tr>\n</table>`;
}

function buildResume(options: TextOptions, input: string): string {
  const name = String(options.name ?? input.split("\n")[0] ?? "Your Name");
  const role = String(options.role ?? "Your Role");
  const email = String(options.email ?? "you@example.com");
  const skills = String(
    options.skills ?? "Communication, Problem solving, Project management",
  )
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
  const summary = String(
    options.summary ??
      "Motivated professional with a track record of delivering thoughtful work and improving outcomes.",
  );
  return `${name.toUpperCase()}\n${role}\n${email}\n\nSUMMARY\n${summary}\n\nEXPERIENCE\nCompany — Role (2022–Present)\n• Delivered projects on time and improved key outcomes.\n• Collaborated across teams and communicated clearly.\n\nCompany — Role (2019–2022)\n• Built repeatable processes and documented them.\n• Contributed to measurable growth.\n\nSKILLS\n${skills.join(" · ")}\n\nEDUCATION\nDegree, Institution`;
}

function buildCoverLetter(options: TextOptions, input: string): string {
  const name = String(options.name ?? input.split("\n")[0] ?? "Your Name");
  const role = String(options.role ?? "the role");
  const company = String(options.company ?? "the company");
  const skills = String(
    options.skills ?? "clear communication and careful execution",
  );
  return `Dear Hiring Team,\n\nI am writing to apply for ${role} at ${company}. I have followed your work with interest and believe my experience with ${skills} would help your team move faster.\n\nIn my recent work, I have owned projects end to end, collaborated with cross-functional partners, and focused on outcomes rather than output. I enjoy learning quickly and making complex work feel simple.\n\nI would welcome the chance to discuss how I can contribute to ${company}. Thank you for your time and consideration.\n\nSincerely,\n${name}`;
}

function toneAnalysis(input: string): string {
  const counts = {
    positive: (
      input.match(
        /\b(good|great|excellent|love|happy|success|growth|win|best|help|improve|delight)\b/gi,
      ) ?? []
    ).length,
    negative: (
      input.match(
        /\b(bad|poor|hate|sad|fail|problem|risk|angry|difficult|wrong|loss)\b/gi,
      ) ?? []
    ).length,
    formal: (
      input.match(
        /\b(therefore|furthermore|regarding|hereby|pursuant|accordingly)\b/gi,
      ) ?? []
    ).length,
  };
  const dominant =
    counts.positive > counts.negative
      ? "Positive"
      : counts.negative > counts.positive
        ? "Negative"
        : "Neutral";
  return `${dominant} tone\n\nPositive signals: ${counts.positive}\nNegative signals: ${counts.negative}\nFormal signals: ${counts.formal}\n\nWriting tip: ${dominant === "Neutral" ? "Add a clear stance or specific detail to give the text more colour." : "Match the tone to your audience and keep claims concrete."}`;
}

function generateOutline(topic: string): string {
  const subject = topic.trim() || "your topic";
  return `# ${subject}\n\n## 1. Why this matters\n- Context and current landscape\n- The specific problem\n\n## 2. What most people get wrong\n- Common assumptions\n- What the evidence says\n\n## 3. A practical framework\n- Step one\n- Step two\n- Step three\n\n## 4. Examples in the wild\n- Short case study\n- What to copy\n\n## 5. Key takeaways\n- Three things to remember\n\n## 6. Further reading\n- Books, articles and tools`;
}

function generateHeadlines(topic: string): string {
  const subject = topic.trim() || "your idea";
  return [
    `The Practical Guide to ${titleCase(subject)}`,
    `${titleCase(subject)}: What Actually Works`,
    `How to Get Better at ${titleCase(subject)}`,
    `${titleCase(subject)} Without the Busywork`,
    `A Simpler Way to Think About ${titleCase(subject)}`,
    `${titleCase(subject)}, Explained in 5 Minutes`,
    `Why Most ${titleCase(subject)} Advice Falls Short`,
  ].join("\n");
}

function optimizeSvg(source: string, options: TextOptions): string {
  let svg = source.trim();
  if (!svg.toLowerCase().includes("<svg")) {
    throw new Error("Paste an SVG document first.");
  }
  if (options.removeComments !== false) {
    svg = svg.replace(/<!--[\s\S]*?-->/g, "");
  }
  if (options.removeMetadata !== false) {
    svg = svg
      .replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
      .replace(/<sodipodi:namedview[\s\S]*?\/>/gi, "")
      .replace(/<inkscape:[^>]*\/>/gi, "");
  }
  if (options.removeEmptyGroups === true) {
    svg = svg.replace(/<g[^>]*>\s*<\/g>/gi, "");
  }
  const precision = Math.min(4, Math.max(0, toNumber(options.precision, 2)));
  svg = svg.replace(/(\d+\.\d+)/g, (match) =>
    String(Number(Number(match).toFixed(precision))),
  );
  svg = svg
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();
  return svg;
}

export async function runTextOp(
  op: string,
  input: string,
  options: TextOptions = {},
): Promise<string> {
  const text = input ?? "";
  const secondary = String(options.second ?? "");
  const count = Math.max(1, toNumber(options.count, 5));

  switch (op) {
    case "uppercase":
      return text.toUpperCase();
    case "lowercase":
      return text.toLowerCase();
    case "title-case":
      return titleCase(text);
    case "sentence-case":
      return sentenceCase(text);
    case "case": {
      const mode = String(options.mode ?? "title");
      if (mode === "upper") return text.toUpperCase();
      if (mode === "lower") return text.toLowerCase();
      return titleCase(text);
    }
    case "camel-case":
      return camelCase(text);
    case "snake-case":
      return toWords(text)
        .map((word) => word.toLowerCase())
        .join("_");
    case "kebab-case":
      return slugify(text);
    case "toggle-case":
      return Array.from(text)
        .map((char) =>
          char === char.toUpperCase() ? char.toLowerCase() : char.toUpperCase(),
        )
        .join("");
    case "reverse-text":
      return Array.from(text).reverse().join("");
    case "reverse-words":
      return text.split(/(\s+)/).reverse().join("");
    case "sort-lines": {
      const mode = String(options.mode ?? "az");
      const lines = text.split(/\r?\n/);
      const sorted = [...lines].sort((a, b) => {
        if (mode === "za") return b.localeCompare(a);
        if (mode === "length") return a.length - b.length;
        if (mode === "numeric") return parseFloat(a) - parseFloat(b);
        return a.localeCompare(b);
      });
      return (
        String(options.dedupe) === "true" ? [...new Set(sorted)] : sorted
      ).join("\n");
    }
    case "sort-words":
      return text
        .split(/\s+/)
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b))
        .join(" ");
    case "dedupe-lines": {
      const seen = new Set<string>();
      return text
        .split(/\r?\n/)
        .filter((line) => {
          const key =
            String(options.caseInsensitive) === "true"
              ? line.toLowerCase()
              : line;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .join("\n");
    }
    case "dedupe-paragraphs": {
      const seen = new Set<string>();
      return text
        .split(/\n\s*\n/)
        .filter((paragraph) => {
          const key = paragraph.trim().toLowerCase();
          if (!key || seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .join("\n\n");
    }
    case "remove-empty-lines":
      return text
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .join("\n");
    case "trim-lines":
      return text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .join("\n");
    case "number-lines":
      return text
        .split(/\r?\n/)
        .map((line, index) => `${index + toNumber(options.start, 1)}. ${line}`)
        .join("\n");
    case "remove-line-breaks":
    case "remove-breaks":
      return text
        .replace(/\r?\n(?!\r?\n)/g, " ")
        .replace(/[ \t]+/g, " ")
        .trim();
    case "add-line-breaks":
      return text.replace(/([.!?])\s+/g, "$1\n");
    case "find-replace":
    case "replace": {
      const find = String(options.find ?? "");
      const replace = String(options.replace ?? "");
      if (!find) throw new Error("Enter something to find.");
      if (String(options.regex) === "true") {
        try {
          return text.replace(
            new RegExp(find, String(options.flags ?? "g")),
            replace,
          );
        } catch (error) {
          throw new Error(`Invalid regex: ${(error as Error).message}`);
        }
      }
      return text.split(find).join(replace);
    }
    case "remove-punctuation":
      return text
        .replace(/[^\w\s]|_/g, "")
        .replace(/\s+/g, " ")
        .trim();
    case "remove-numbers":
      return text.replace(/\d+/g, "");
    case "extract-emails":
      return [
        ...new Set(text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) ?? []),
      ].join("\n");
    case "extract-urls":
      return [...new Set(text.match(/https?:\/\/[^\s<>"')]+/g) ?? [])].join(
        "\n",
      );
    case "extract-numbers":
      return (text.match(/-?\d+(?:[.,]\d+)?/g) ?? []).join("\n");
    case "extract-hashtags":
      return (text.match(/#[\p{L}\p{N}_]+/gu) ?? []).join(" ");
    case "word-count": {
      const words = text.match(/\b[\w'’-]+\b/g) ?? [];
      const sentences = text
        .split(/[.!?]+/)
        .filter((part) => part.trim()).length;
      const paragraphs = text
        .split(/\n\s*\n/)
        .filter((part) => part.trim()).length;
      return `Words: ${words.length}\nCharacters: ${text.length}\nCharacters (no spaces): ${text.replace(/\s/g, "").length}\nSentences: ${sentences}\nParagraphs: ${paragraphs}\nLines: ${text ? text.split(/\r?\n/).length : 0}\nReading time: ~${Math.max(1, Math.round(words.length / 220))} min`;
    }
    case "char-count": {
      const words = text.match(/\b[\w'’-]+\b/g) ?? [];
      return `Characters: ${text.length}\nCharacters (no spaces): ${text.replace(/\s/g, "").length}\nWords: ${words.length}\nLines: ${text ? text.split(/\r?\n/).length : 0}\nBytes (UTF-8): ${new TextEncoder().encode(text).length}`;
    }
    case "reading-time": {
      const words = (text.match(/\b[\w'’-]+\b/g) ?? []).length;
      return `Words: ${words}\nReading time: ${Math.max(1, Math.round(words / 220))} min\nSpeaking time: ${Math.max(1, Math.round(words / 140))} min\nAt 300 wpm: ${Math.max(1, Math.round(words / 300))} min`;
    }
    case "slugify":
      return slugify(text);
    case "wrap": {
      const width = Math.max(10, toNumber(options.width, 72));
      return text
        .split(/\r?\n/)
        .map((paragraph) => {
          const words = paragraph.split(/\s+/);
          let line = "";
          const lines: string[] = [];
          for (const word of words) {
            if ((line + " " + word).trim().length > width && line) {
              lines.push(line);
              line = word;
            } else line = `${line} ${word}`.trim();
          }
          if (line) lines.push(line);
          return lines.join("\n");
        })
        .join("\n\n");
    }
    case "remove-extra-spaces":
      return text
        .replace(/[ \t]+/g, " ")
        .replace(/ ?\n ?/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    case "repeat":
      return Array.from({ length: count }, () => text).join(
        String(options.separator ?? "\n"),
      );
    case "randomize": {
      const mode = String(options.mode ?? "lines");
      if (mode === "words")
        return shuffle(text.split(/\s+/).filter(Boolean)).join(" ");
      if (mode === "characters") return shuffle(Array.from(text)).join("");
      return shuffle(text.split(/\r?\n/)).join("\n");
    }
    case "split": {
      const size = Math.max(1, toNumber(options.size, 1000));
      const byWords = String(options.mode ?? "characters") === "words";
      if (byWords) {
        const words = text.split(/\s+/).filter(Boolean);
        const chunks: string[] = [];
        for (let i = 0; i < words.length; i += size)
          chunks.push(words.slice(i, i + size).join(" "));
        return chunks
          .map((chunk, index) => `--- Chunk ${index + 1} ---\n${chunk}`)
          .join("\n\n");
      }
      const chunks: string[] = [];
      for (let i = 0; i < text.length; i += size)
        chunks.push(text.slice(i, i + size));
      return chunks
        .map((chunk, index) => `--- Chunk ${index + 1} ---\n${chunk}`)
        .join("\n\n");
    }
    case "unicode-lookup": {
      const query = text.trim();
      const code = query.match(/^\\?u?\+?([0-9a-f]{2,6})$/i)?.[1];
      const points = code
        ? [parseInt(code, 16)]
        : [...query].map((char) => char.codePointAt(0) ?? 0);
      if (!points.length)
        throw new Error(
          "Enter a character or Unicode code point (for example U+1F600).",
        );
      return points
        .map((point) => {
          const char = String.fromCodePoint(point);
          return `Character: ${char}\nCode point: U+${point.toString(16).toUpperCase().padStart(4, "0")}\nDecimal: ${point}\nHTML: &#${point};\nUTF-8: ${Array.from(
            new TextEncoder().encode(char),
          )
            .map((byte) => byte.toString(16))
            .join(" ")}`;
        })
        .join("\n\n");
    }
    case "diff":
    case "json-diff": {
      if (!secondary.trim())
        throw new Error("Add text in both panels to compare.");
      if (op === "json-diff") {
        try {
          JSON.parse(text);
          JSON.parse(secondary);
        } catch {
          throw new Error("Both sides must be valid JSON.");
        }
      }
      return diffLines(text, secondary)
        .map((part) => {
          const prefix = part.added ? "+ " : part.removed ? "- " : "  ";
          return part.value
            .split(/\r?\n/)
            .filter(
              (line, index, all) => !(index === all.length - 1 && line === ""),
            )
            .map((line) => `${prefix}${line}`)
            .join("\n");
        })
        .join("\n");
    }
    case "merge":
      return [text, secondary, String(options.third ?? "")]
        .filter((part) => part.trim())
        .join("\n\n");
    case "markdown-to-html":
      return String(await marked.parse(text));
    case "html-to-markdown":
      return htmlToMarkdown(text);
    case "markdown-to-pdf":
      return text;
    case "text-to-pdf":
      return text;
    case "summarize":
      return summarize(text, count);
    case "shorten": {
      const summary = summarize(text, Math.max(3, count));
      return (
        summary ||
        text
          .replace(/\b(very|really|actually|basically|just|quite)\b\s*/gi, "")
          .replace(/\s+/g, " ")
          .trim()
      );
    }
    case "expand":
      return `${text.trim()}\n\n${text.trim() ? "To build on that: " : ""}The details matter here. A useful next step is to make the idea concrete, test it with a real audience, and refine based on what you learn. This keeps the work grounded while leaving room to improve.`;
    case "grammar": {
      let output = text
        .replace(/\s+([,.!?;:])/g, "$1")
        .replace(/([,.!?;:])(?=[^\s\n])/g, "$1 ")
        .replace(/[ \t]{2,}/g, " ");
      output = output.replace(
        /(^|[.!?]\s+|\n\s*)([a-z])/g,
        (_, prefix: string, letter: string) =>
          `${prefix}${letter.toUpperCase()}`,
      );
      output = output.replace(/\bi\b/g, "I");
      return output.trim();
    }
    case "headlines":
      return generateHeadlines(text);
    case "outline-gen":
      return generateOutline(text);
    case "blog-intro": {
      const topic = text.trim() || "this topic";
      return `Most advice about ${topic} starts in the same place: with a list of tactics. The problem is that tactics only work when the underlying idea is clear.\n\nThis piece takes a different route. We will look at why ${topic} feels harder than it should, what a better mental model looks like, and the small decisions that make progress stick. No hacks, no 47-step checklist — just a practical way to think about the work.`;
    }
    case "rewrite":
      return text
        .replace(/\bimportant\b/gi, "essential")
        .replace(/\buse\b/gi, "apply")
        .replace(/\bhelp\b/gi, "support")
        .replace(/\bshow\b/gi, "demonstrate")
        .replace(/\bstart\b/gi, "begin")
        .replace(/\bbig\b/gi, "significant")
        .replace(/\bgood\b/gi, "strong");
    case "email-rewrite":
      return `Subject: A quick follow-up\n\nHi there,\n\n${text.trim()}\n\nI wanted to keep this brief and make the next step clear. If it works for you, reply with a time that suits and I will send an invite.\n\nBest,\nYour Name`;
    case "product-desc":
      return `${text.trim() || "This product"} is designed for people who want less friction and more control. It handles the essentials well, stays out of the way when you are focused, and is built to fit into an existing routine from day one.\n\nKey benefits:\n• Clear, considered design\n• Fast setup with no unnecessary steps\n• Works locally, with no account required`;
    case "resume-bullets":
      return text
        .split(/\r?\n/)
        .filter(Boolean)
        .map(
          (line) =>
            `• ${line.replace(/^[-•*]\s*/, "").replace(/^(responsible for|helped with|worked on)\s*/i, "Delivered ")} , improving quality and speed.`,
        )
        .join("\n");
    case "story-idea":
      return `Premise: A ${["quiet archivist", "night-shift radio host", "street photographer", "small-town mechanic", "retired cartographer"][Math.floor(Math.random() * 5)]} discovers ${["a letter addressed to them from 30 years in the future", "a map of a city that does not exist", "a recording of a conversation that has not happened yet", "a key that opens every door except their own", "a photograph with today's date and tomorrow's weather"][Math.floor(Math.random() * 5)]}.\n\nConflict: Solving the mystery would mean giving up the one certainty they have built their life around.\n\nCharacter seed: They are careful, observant and privately convinced they have already missed their chance.`;
    case "essay-outline":
      return `Thesis: ${text.trim() || "Your central argument."}\n\nI. Introduction\n   A. Hook and context\n   B. Why the question matters\n   C. Thesis statement\n\nII. First supporting argument\n   A. Evidence\n   B. Analysis\n   C. Connection to thesis\n\nIII. Counterargument\n   A. The strongest objection\n   B. Where it is right\n   C. Why the thesis still holds\n\nIV. Second supporting argument\n   A. Evidence\n   B. Implications\n\nV. Conclusion\n   A. Restate the argument in fresh language\n   B. Close with the larger stakes`;
    case "readability-improve":
      return text
        .replace(/([^.!?]{35,}?),\s+(and|but|so|which|while)\s+/gi, "$1. $2 ")
        .replace(
          /\b(utilize|leverage|facilitate|commence|terminate)\b/gi,
          (word) =>
            ({
              utilize: "use",
              leverage: "use",
              facilitate: "help",
              commence: "start",
              terminate: "end",
            })[word.toLowerCase()] ?? word,
        )
        .replace(/\s+/g, " ")
        .trim();
    case "conclusion":
      return `In short, ${text.trim().replace(/[.!?]$/, "") || "the idea is worth taking seriously"}. The strongest case is not that it is simple, but that it is useful: it gives people a clearer way to decide what to do next.\n\nThat is the test worth applying. Not whether the idea sounds impressive, but whether it changes the quality of the next decision.`;
    case "tone":
      return toneAnalysis(text);
    case "frequency":
      return keywordStats(text, 30)
        .map((item) => `${item.word}: ${item.count} (${item.density}%)`)
        .join("\n");
    case "readability": {
      const result = readability(text);
      return `Flesch Reading Ease: ${result.ease} (${result.label})\nFlesch-Kincaid Grade: ${result.grade}\nWords: ${result.words}\nSentences: ${result.sentences}\nSyllables: ${result.syllables}\n\nWhat this means: ${result.label === "Very easy" || result.label === "Plain English" ? "This is comfortable for a broad audience." : "Consider shorter sentences and simpler words for a broader audience."}`;
    }
    case "outline": {
      const headings = text
        .split(/\r?\n/)
        .filter((line) => /^#{1,6}\s+/.test(line));
      if (!headings.length) {
        return text
          .split(/\r?\n/)
          .filter((line) => line.trim())
          .map((line, index) => `${index + 1}. ${line.trim()}`)
          .join("\n");
      }
      return headings
        .map((line) => {
          const match = line.match(/^(#{1,6})\s+(.*)$/);
          if (!match) return line;
          return `${"  ".repeat(match[1].length - 1)}${match[1].length <= 2 ? "■" : "•"} ${match[2]}`;
        })
        .join("\n");
    }
    case "keyword-density": {
      const stats = keywordStats(text, 20);
      const total = (text.match(/\b[\w'-]+\b/g) ?? []).length;
      return `Total words: ${total}\n\n${stats.map((item) => `${item.word}\t${item.count}\t${item.density}%`).join("\n")}`;
    }
    case "keyword-extract":
      return [
        ...keywordStats(text, 12).map((item) => item.word),
        ...keywordPhrases(text, 8),
      ].join("\n");
    case "seo-word-count": {
      const words = (text.match(/\b[\w'’-]+\b/g) ?? []).length;
      return `Words: ${words}\nCharacters: ${text.length}\n\nSEO guidance:\n• Short update: 300–600 words\n• Standard article: 800–1,200 words\n• In-depth guide: 1,500–2,500+ words\n\nLength is a signal, not a rule. Match search intent first.`;
    }
    case "meta-tags":
      return buildMetaTags(options, text);
    case "seo-title": {
      const subject = text.trim() || "Your page topic";
      return [
        `${titleCase(subject)}: A Practical Guide`,
        `${titleCase(subject)} — What to Know in 2026`,
        `How to Choose the Right ${titleCase(subject)}`,
        `${titleCase(subject)} Made Simple`,
        `The Honest Guide to ${titleCase(subject)}`,
      ]
        .map((title) => `${title}  [${title.length} chars]`)
        .join("\n");
    }
    case "meta-description": {
      const subject = text.trim() || "this topic";
      return [
        `A clear, practical guide to ${subject}. Learn what matters, avoid common mistakes, and get started with confidence.`,
        `Everything you need to know about ${subject}, explained without the fluff. Practical steps, examples and tips.`,
        `Looking for ${subject}? Compare approaches, understand the trade-offs and find the option that fits your needs.`,
      ]
        .map((desc) => `${desc}\n(${desc.length} characters)`)
        .join("\n\n");
    }
    case "robots":
      return buildRobots(options, text);
    case "sitemap":
      return buildSitemap(text, options);
    case "schema":
      return buildSchema(options, text);
    case "open-graph":
      return buildOpenGraph(options, text);
    case "twitter-card":
      return buildTwitterCard(options, text);
    case "serp-preview":
      return buildSerp(options, text);
    case "headings": {
      const lines = text.split(/\r?\n/);
      const headings = lines
        .map((line, index) => ({ line, index }))
        .filter(({ line }) => /^#{1,6}\s+/.test(line));
      if (!headings.length)
        return "No Markdown headings found. Add headings with #, ##, ### at the start of a line.";
      let lastLevel = 0;
      const issues: string[] = [];
      const tree = headings.map(({ line }) => {
        const match = line.match(/^(#{1,6})\s+(.*)$/);
        if (!match) return line;
        const level = match[1].length;
        if (lastLevel && level > lastLevel + 1)
          issues.push(
            `Skipped heading level before “${match[2]}” (H${lastLevel} → H${level}).`,
          );
        lastLevel = level;
        return `${"  ".repeat(level - 1)}H${level}: ${match[2]}`;
      });
      return `${tree.join("\n")}\n\n${issues.length ? `Issues:\n${issues.join("\n")}` : "Hierarchy looks good: no skipped levels."}`;
    }
    case "alt-text": {
      const raw = text.trim() || "image";
      const words = raw
        .replace(/\.[a-z0-9]+$/i, "")
        .replace(/[-_]+/g, " ")
        .replace(/\b(img|image|photo|final|copy|v\d+)\b/gi, "")
        .trim();
      return `Suggested alt text: ${words ? `A ${words} shown in context` : "Describe the image’s subject and purpose here"}.\n\nTips:\n• Describe what matters, not every pixel.\n• Keep it under ~125 characters.\n• Do not start with “image of”.\n• Use empty alt text for purely decorative images.`;
    }
    case "hreflang": {
      const lines = text.split(/\r?\n/).filter(Boolean);
      const defaultUrl = lines[0] ?? "https://utils.sbs";
      const pairs =
        lines.length > 1
          ? lines
          : [
              `en ${defaultUrl}`,
              `es ${defaultUrl.replace(/\/?$/, "/es")}`,
              `fr ${defaultUrl.replace(/\/?$/, "/fr")}`,
            ];
      return pairs
        .map((line) => {
          const [lang, url] = line.trim().split(/\s+/);
          return `<link rel="alternate" hreflang="${lang}" href="${url}" />`;
        })
        .join("\n");
    }
    case "canonical":
      return `<link rel="canonical" href="${String(options.url ?? text.trim()) || "https://utils.sbs"}" />`;
    case "utm":
      return buildUtm(options);
    case "faq-schema": {
      const pairs = text
        .split(/\n\s*\n/)
        .map((block) => block.split(/\n/).filter(Boolean))
        .filter((block) => block.length >= 2);
      const questions = pairs.map(([question, ...answer]) => ({
        "@type": "Question",
        name: question.trim(),
        acceptedAnswer: { "@type": "Answer", text: answer.join(" ").trim() },
      }));
      return `<script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: questions }, null, 2)}\n</script>`;
    }
    case "title-check": {
      const length = text.length;
      return `Title: ${text}\nCharacters: ${length}\nPixel estimate: ~${Math.round(length * 8.2)}px\n\n${length < 30 ? "Too short — add more context." : length > 60 ? "May truncate in search results; aim for ~50–60 characters." : "Good length for search snippets."}`;
    }
    case "description-check": {
      const length = text.length;
      return `Description: ${text}\nCharacters: ${length}\n\n${length < 120 ? "A little short — aim for 140–160 characters." : length > 160 ? "Likely to truncate — trim to about 155 characters." : "Good length for search snippets."}`;
    }
    case "limit-instagram":
      return `Characters: ${text.length} / 2,200\nRemaining: ${Math.max(0, 2200 - text.length)}\nCaption length: ${text.length <= 125 ? "Mostly visible before “more”." : "Truncated after ~125 characters in feed."}\nHashtags: ${(text.match(/#[\p{L}\p{N}_]+/gu) ?? []).length}`;
    case "limit-twitter":
      return `Characters: ${text.length} / 280\nRemaining: ${Math.max(0, 280 - text.length)}\n${text.length > 280 ? "Over the limit. Consider splitting into a thread." : "Fits in a single post."}`;
    case "limit-linkedin":
      return `Characters: ${text.length} / 3,000\nRemaining: ${Math.max(0, 3000 - text.length)}\nVisible before “see more”: ~210 characters.`;
    case "limit-tiktok":
      return `Characters: ${text.length} / 2,200\nRemaining: ${Math.max(0, 2200 - text.length)}\nHashtags: ${(text.match(/#[\p{L}\p{N}_]+/gu) ?? []).length}`;
    case "limit-youtube":
      return `Characters: ${text.length} / 5,000\nRemaining: ${Math.max(0, 5000 - text.length)}\nFirst 157 characters appear in search snippets.`;
    case "limit-facebook":
      return `Characters: ${text.length}\nVisual truncation: ~${text.length > 477 ? "477+ characters — use “see more” deliberately." : "likely fully visible."}\nLinks detected: ${(text.match(/https?:\/\//g) ?? []).length}`;
    case "limit-threads":
      return `Characters: ${text.length} / 500\nRemaining: ${Math.max(0, 500 - text.length)}\n${text.length > 500 ? "Over the limit. Consider splitting into a thread." : "Fits in a single Threads post."}`;
    case "text-redact":
      return redactText(text, options);
    case "redaction-check":
      return checkRedactions(text);
    case "linkedin-headline":
      return linkedinHeadlines(text);
    case "youtube-title":
      return youtubeTitles(text);
    case "youtube-description":
      return youtubeDescription(text);
    case "pinterest-description":
      return pinterestDescriptions(text);
    case "reddit-title":
      return redditTitles(text);
    case "hashtags":
      return generateHashtags(text);
    case "hashtag-sets":
      return generateHashtags(text);
    case "bio": {
      const subject = text.trim() || "creator";
      return [
        `${subject} • building useful things • sharing the process`,
        `Writing about ${subject}. Learning in public.`,
        `${subject} enthusiast. Occasional opinions. Always curious.`,
        `Helping people get better at ${subject} — one post at a time.`,
        `Less noise, more ${subject}.`,
      ].join("\n");
    }
    case "caption":
      return socialCaption(text, String(options.tone ?? "friendly"));
    case "youtube-tags": {
      const base = text.trim() || "video topic";
      const words = alphanumeric(base).split(/\s+/).filter(Boolean);
      return [
        base,
        `${base} tutorial`,
        `${base} tips`,
        `how to ${base}`,
        `${base} 2026`,
        `${base} guide`,
        ...words,
        `${base} explained`,
        `best ${base}`,
      ]
        .map((tag) => tag.trim())
        .filter(Boolean)
        .join(", ");
    }
    case "thread": {
      const max = 270;
      const words = text.split(/\s+/).filter(Boolean);
      const posts: string[] = [];
      let current = "";
      for (const word of words) {
        if ((current + " " + word).trim().length > max) {
          posts.push(current.trim());
          current = word;
        } else current = `${current} ${word}`.trim();
      }
      if (current) posts.push(current.trim());
      return posts
        .map((post, index) => `${index + 1}/${posts.length} ${post}`)
        .join("\n\n");
    }
    case "linkedin-format":
    case "post-format":
      return text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) =>
          /^[-•*]/.test(line) ? line : line.replace(/\.\s+/g, ".\n\n"),
        )
        .join("\n\n")
        .replace(/\n{3,}/g, "\n\n");
    case "line-break":
      return text.replace(/\n/g, "\n\u200b").replace(/\. /g, ".\n");
    case "tiktok-caption":
      return `${text.trim() || "POV"} — wait for it 👀\n\n${socialCaption(text, "funny")}\n\n#fyp #foryou #creator`;
    case "username":
    case "handle":
      return usernameIdeas(text);
    case "post-ideas":
      return [
        `Myth vs. reality: the most common misconception about ${text || "your niche"}.`,
        `A behind-the-scenes look at one small decision that made a difference.`,
        `3 tools I use every week (and what I use each one for).`,
        `What I would do differently if I started ${text || "this"} again.`,
        `A quick before/after with the lesson attached.`,
        `Answer the question clients ask most often.`,
        `Share a mistake and the rule you now follow.`,
      ].join("\n");
    case "emoji-adder":
      return `${emojiFor(text)} ${text} ${emojiFor(text)}`
        .replace(/\s+/g, " ")
        .trim();
    case "social-clean":
      return text
        .replace(/[\u200b-\u200d\ufeff]/g, "")
        .replace(/https?:\/\/\S+\?utm_[^\s]+/g, (url) =>
          url.replace(/[?&]utm_[^&\s]+/g, ""),
        )
        .replace(/[ \t]+/g, " ")
        .trim();
    case "signature":
      return buildSignature(options);
    case "invoice":
      return buildInvoice(options, text);
    case "business-quote":
      return buildBusinessQuote(options, text);
    case "receipt":
      return buildReceipt(options, text);
    case "purchase-order":
      return buildPurchaseOrder(options, text);
    case "payment-reminder":
      return buildPaymentReminder(options, text);
    case "proposal":
      return buildProposal(options, text);
    case "cover-letter":
      return buildCoverLetter(options, text);
    case "resume":
      return buildResume(options, text);
    case "meeting": {
      const lines = text.split(/\r?\n/).filter(Boolean);
      return `MEETING SUMMARY\n\nDecisions\n${
        lines
          .slice(0, 3)
          .map((line) => `• ${line}`)
          .join("\n") || "• "
      }\n\nAction items\n${
        lines
          .slice(3)
          .map((line) => `☐ ${line}`)
          .join("\n") || "☐ "
      }\n\nNext step: share this summary with attendees and confirm owners.`;
    }
    case "notepad":
      return text;
    case "base64-encode":
      return base64Encode(text);
    case "base64-decode":
      return base64Decode(text);
    case "url-encode":
      return encodeURIComponent(text);
    case "url-decode":
      return decodeURIComponent(text.replace(/\+/g, " "));
    case "html-entity-encode":
      return htmlEntityEncode(text);
    case "html-entity-decode":
      return htmlEntityDecode(text);
    case "hex-encode":
      return toHex(text);
    case "hex-decode":
      return fromHex(text);
    case "binary-encode":
      return Array.from(new TextEncoder().encode(text))
        .map((byte) => byte.toString(2).padStart(8, "0"))
        .join(" ");
    case "binary-decode": {
      const clean = text.replace(/[^01]/g, "");
      if (!clean || clean.length % 8 !== 0)
        throw new Error("Binary input must contain groups of 8 bits.");
      const bytes = new Uint8Array(clean.length / 8);
      for (let i = 0; i < bytes.length; i++)
        bytes[i] = parseInt(clean.slice(i * 8, i * 8 + 8), 2);
      return new TextDecoder().decode(bytes);
    }
    case "ascii":
      return Array.from(text)
        .map((char) => char.charCodeAt(0))
        .join(" ");
    case "unicode-escape":
      return Array.from(text)
        .map(
          (char) =>
            `\\u${(char.codePointAt(0) ?? 0).toString(16).padStart(4, "0")}`,
        )
        .join("");
    case "rot13":
      return text.replace(/[a-z]/gi, (char) => {
        const base = char <= "Z" ? 65 : 97;
        return String.fromCharCode(
          ((char.charCodeAt(0) - base + 13) % 26) + base,
        );
      });
    case "caesar": {
      const shift = ((toNumber(options.shift, 3) % 26) + 26) % 26;
      return text.replace(/[a-z]/gi, (char) => {
        const base = char <= "Z" ? 65 : 97;
        return String.fromCharCode(
          ((char.charCodeAt(0) - base + shift) % 26) + base,
        );
      });
    }
    case "morse-encode":
      return morseEncode(text);
    case "morse-decode":
      return morseDecode(text);
    case "base32-encode":
      return base32Encode(text);
    case "base32-decode":
      return base32Decode(text);
    case "nato": {
      const map: Record<string, string> = {
        a: "Alfa",
        b: "Bravo",
        c: "Charlie",
        d: "Delta",
        e: "Echo",
        f: "Foxtrot",
        g: "Golf",
        h: "Hotel",
        i: "India",
        j: "Juliett",
        k: "Kilo",
        l: "Lima",
        m: "Mike",
        n: "November",
        o: "Oscar",
        p: "Papa",
        q: "Quebec",
        r: "Romeo",
        s: "Sierra",
        t: "Tango",
        u: "Uniform",
        v: "Victor",
        w: "Whiskey",
        x: "X-ray",
        y: "Yankee",
        z: "Zulu",
      };
      return text
        .split(/\s+/)
        .map((word) =>
          Array.from(word.toLowerCase())
            .map((char) => map[char] ?? char)
            .join(" "),
        )
        .join(" / ");
    }
    case "quoted-printable": {
      const bytes = new TextEncoder().encode(text);
      return Array.from(bytes)
        .map((byte) =>
          byte >= 33 && byte <= 126 && byte !== 61
            ? String.fromCharCode(byte)
            : `=${byte.toString(16).toUpperCase().padStart(2, "0")}`,
        )
        .join("");
    }
    case "basic-auth": {
      const user = String(options.username ?? text.split(":")[0] ?? "");
      const pass = String(
        options.password ?? text.split(":").slice(1).join(":") ?? "",
      );
      if (!user)
        throw new Error("Enter a username and password (username:password).");
      return `Authorization: Basic ${btoa(`${user}:${pass}`)}`;
    }
    case "secret-scanner": {
      const patterns: Array<[string, RegExp]> = [
        ["AWS Access Key", /AKIA[0-9A-Z]{16}/g],
        ["GitHub Token", /gh[pousr]_[A-Za-z0-9_]{20,}/g],
        ["Stripe Live Key", /sk_live_[0-9a-zA-Z]{16,}/g],
        ["Google API Key", /AIza[0-9A-Za-z\-_]{35}/g],
        [
          "Private Key Block",
          /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g,
        ],
        ["Slack Token", /xox[baprs]-[0-9A-Za-z-]{10,}/g],
        ["JWT", /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g],
      ];
      const findings: string[] = [];
      for (const [label, regex] of patterns) {
        const matches = text.match(regex);
        if (matches)
          findings.push(
            `${label}: ${matches.length} match${matches.length > 1 ? "es" : ""}`,
          );
      }
      return findings.length
        ? `Potential secrets found:\n\n${findings.join("\n")}\n\nReview and rotate anything real. This is a pattern scan, not a guarantee.`
        : "No common secret patterns found. This is a lightweight scan — review sensitive material manually.";
    }
    case "entropy": {
      const pool =
        [
          /[a-z]/.test(text) ? 26 : 0,
          /[A-Z]/.test(text) ? 26 : 0,
          /[0-9]/.test(text) ? 10 : 0,
          /[^a-zA-Z0-9]/.test(text) ? 33 : 0,
        ].reduce((a, b) => a + b, 0) || 1;
      const bits = Math.round(text.length * Math.log2(pool));
      return `Characters: ${text.length}\nCharacter pool: ${pool}\nEntropy: ~${bits} bits\nStrength: ${bits < 40 ? "Weak" : bits < 60 ? "Reasonable" : bits < 80 ? "Strong" : "Very strong"}\n\nEntropy is only one signal. Avoid reused passwords and known patterns.`;
    }
    case "crc32":
      return `CRC32: ${crc32(text)}\n\nInput bytes: ${new TextEncoder().encode(text).length}`;
    case "password-policy":
      return `PASSWORD POLICY\n\n1. Use at least 14 characters; prefer a passphrase.\n2. Never reuse passwords across services.\n3. Use a password manager to generate and store unique credentials.\n4. Enable multi-factor authentication wherever possible.\n5. Rotate credentials only after suspected compromise (or as required by policy).\n6. Never send passwords over email or chat.\n7. Store only salted, slow hashes (Argon2id, scrypt or bcrypt) in applications.`;
    case "json-format": {
      try {
        const pretty = JSON.stringify(
          JSON.parse(text),
          null,
          Math.max(1, Math.min(8, toNumber(options.indent, 2))),
        );
        return pretty;
      } catch (error) {
        throw new Error(`Invalid JSON: ${(error as Error).message}`);
      }
    }
    case "json-minify":
      try {
        return JSON.stringify(JSON.parse(text));
      } catch (error) {
        throw new Error(`Invalid JSON: ${(error as Error).message}`);
      }
    case "json-validate": {
      try {
        const parsed = JSON.parse(text);
        const type = Array.isArray(parsed) ? "array" : typeof parsed;
        return `Valid JSON ✓\n\nType: ${type}\nTop-level size: ${Array.isArray(parsed) ? `${parsed.length} items` : `${Object.keys(parsed).length} keys`}\nBytes: ${byteSize(parsed)}\n\n${JSON.stringify(parsed, null, 2).slice(0, 800)}`;
      } catch (error) {
        throw new Error(`Invalid JSON: ${(error as Error).message}`);
      }
    }
    case "json-to-ts": {
      const parsed = JSON.parse(text);
      const interfaces: string[] = [];
      jsonToType(parsed, "Root", interfaces);
      return interfaces.join("\n\n");
    }
    case "json-sort":
      return JSON.stringify(deepSort(JSON.parse(text)), null, 2);
    case "json-to-yaml":
      return YAML.stringify(JSON.parse(text));
    case "yaml-to-json":
      return JSON.stringify(YAML.parse(text), null, 2);
    case "json-to-xml":
      return `<root>\n${jsonToXml(JSON.parse(text), "root", 1)}\n</root>`;
    case "json-to-js":
      return `const data = ${JSON.stringify(JSON.parse(text), null, 2)};\n\nexport default data;`;
    case "json-escape":
      return JSON.stringify(text).slice(1, -1);
    case "json-unescape":
      try {
        return JSON.parse(`"${text.replace(/"/g, '\\"')}"`);
      } catch {
        return text
          .replace(/\\n/g, "\n")
          .replace(/\\t/g, "\t")
          .replace(/\\"/g, '"')
          .replace(/\\\\/g, "\\");
      }
    case "json-flatten":
      return JSON.stringify(flattenJson(JSON.parse(text)), null, 2);
    case "json-keys":
      return [...collectKeys(JSON.parse(text))].sort().join("\n");
    case "json-size": {
      const parsed = JSON.parse(text);
      const flattened = flattenJson(parsed);
      const entries = Object.entries(flattened).map(([key, value]) => ({
        key,
        size: new TextEncoder().encode(JSON.stringify(value)).length,
      }));
      return `Total bytes: ${byteSize(parsed)}\nKeys: ${Object.keys(flattened).length}\n\nLargest values:\n${entries
        .sort((a, b) => b.size - a.size)
        .slice(0, 10)
        .map((entry) => `${entry.key}: ${entry.size} bytes`)
        .join("\n")}`;
    }
    case "json-to-query": {
      const parsed = JSON.parse(text);
      return new URLSearchParams(
        Object.entries(parsed).map(([key, value]) => [
          key,
          typeof value === "object" ? JSON.stringify(value) : String(value),
        ]),
      ).toString();
    }
    case "query-to-json":
      return JSON.stringify(
        Object.fromEntries(new URLSearchParams(text)),
        null,
        2,
      );
    case "json-remove-null":
      return JSON.stringify(removeNulls(JSON.parse(text)), null, 2);
    case "js-minify":
      return minifyJs(text);
    case "css-minify":
      return minifyCss(text);
    case "svg-optimize":
      return optimizeSvg(text, options);
    case "html-minify":
      return minifyHtml(text);
    case "css-beautify":
      return beautifyCss(text);
    case "html-beautify":
      return beautifyHtml(text);
    case "xml-format":
      return formatXml(text);
    case "sql-format":
      return formatSql(text);
    case "cron":
      return parseCron(text);
    case "jwt-decode":
      return decodeJwt(text);
    case "url-parse":
      return parseUrl(text);
    case "curl-to-fetch":
      return curlToFetch(text);
    case "clamp": {
      const min = String(options.min ?? "16px");
      const max = String(options.max ?? "48px");
      const minVw = String(options.minVw ?? "320px");
      const maxVw = String(options.maxVw ?? "1200px");
      return `font-size: clamp(${min}, calc(${min} + (${parseFloat(max) - parseFloat(min)}) * ((100vw - ${minVw}) / (${parseFloat(maxVw) - parseFloat(minVw)}))), ${max});\n\n/* Adjust the property name as needed. Ensure the min/max values share a unit. */`;
    }
    case "px-rem": {
      const root = toNumber(options.root, 16);
      const values = text.match(/-?\d*\.?\d+/g) ?? [];
      if (!values.length) throw new Error("Enter at least one pixel value.");
      return values
        .map(
          (value) =>
            `${value}px = ${(parseFloat(value) / root).toFixed(4).replace(/0+$/, "").replace(/\.$/, "")}rem`,
        )
        .join("\n");
    }
    case "rem-px": {
      const root = toNumber(options.root, 16);
      const values = text.match(/-?\d*\.?\d+/g) ?? [];
      if (!values.length) throw new Error("Enter at least one rem value.");
      return values
        .map(
          (value) =>
            `${value}rem = ${(parseFloat(value) * root).toFixed(2).replace(/\.00$/, "")}px`,
        )
        .join("\n");
    }
    case "viewport":
      return buildViewport(options, text);
    case "flexbox":
      return buildFlexbox(options);
    case "grid":
      return buildGrid(options);
    case "button-css":
      return buildButtonCss(options);
    case "pattern":
      return buildPattern(options);
    case "breakpoints":
      return `:root {\n  --breakpoint-sm: ${String(options.sm ?? "640px")};\n  --breakpoint-md: ${String(options.md ?? "768px")};\n  --breakpoint-lg: ${String(options.lg ?? "1024px")};\n  --breakpoint-xl: ${String(options.xl ?? "1280px")};\n  --breakpoint-2xl: ${String(options.xxl ?? "1536px")};\n}\n\n/* Usage */\n@media (min-width: 768px) {\n  /* tablet styles */\n}`;
    case "z-index":
      return `:root {\n  --z-below: -1;\n  --z-base: 0;\n  --z-raised: 10;\n  --z-dropdown: 100;\n  --z-sticky: 200;\n  --z-overlay: 300;\n  --z-modal: 400;\n  --z-toast: 500;\n  --z-top: 999;\n}`;
    case "css-reset":
      return buildCssReset();
    case "filter": {
      const parts = [
        ["blur", String(options.blur ?? "0") + "px"],
        ["brightness", String(options.brightness ?? "1")],
        ["contrast", String(options.contrast ?? "1")],
        ["saturate", String(options.saturate ?? "1")],
        ["grayscale", String(options.grayscale ?? "0")],
        ["sepia", String(options.sepia ?? "0")],
        ["hue-rotate", String(options.hue ?? "0") + "deg"],
        ["invert", String(options.invert ?? "0")],
      ];
      return `filter: ${parts.map(([name, value]) => `${name}(${value})`).join(" ")};`;
    }
    case "viewport-convert": {
      const px = toNumber(text, 0);
      const vw = toNumber(options.viewport, 1440);
      return `${px}px = ${((px / vw) * 100).toFixed(2)}vw at a ${vw}px viewport\n${px}px = ${((px / vw) * 100).toFixed(2)}vmin/vmax depends on aspect ratio\n${vw}px viewport width = 100vw`;
    }
    case "aspect-ratio": {
      const width = toNumber(options.width, 16);
      const height = toNumber(options.height, 9);
      const targetWidth = toNumber(options.targetWidth, 0);
      const targetHeight = toNumber(options.targetHeight, 0);
      if (targetWidth)
        return `Height: ${((targetWidth * height) / width).toFixed(2)}`;
      if (targetHeight)
        return `Width: ${((targetHeight * width) / height).toFixed(2)}`;
      return `Aspect ratio: ${width}:${height}\nDecimal: ${(width / height).toFixed(4)}`;
    }
    case "roman": {
      if (/^[IVXLCDM]+$/i.test(text.trim())) {
        const map: Record<string, number> = {
          I: 1,
          V: 5,
          X: 10,
          L: 50,
          C: 100,
          D: 500,
          M: 1000,
        };
        let total = 0;
        const chars = text.trim().toUpperCase();
        for (let i = 0; i < chars.length; i++)
          total +=
            (map[chars[i]] ?? 0) < (map[chars[i + 1]] ?? 0)
              ? -(map[chars[i]] ?? 0)
              : (map[chars[i]] ?? 0);
        return String(total);
      }
      return roman(toNumber(text, 0));
    }
    case "base": {
      const value = text.trim();
      const from = toNumber(options.from, 10);
      const to = toNumber(options.to, 16);
      const parsed = parseInt(value.replace(/^0x/i, ""), from);
      if (Number.isNaN(parsed))
        throw new Error("That value is not valid in the selected base.");
      return parsed.toString(to).toUpperCase();
    }
    case "fraction-decimal": {
      const match = text.match(/^\s*(-?\d+)\s*\/\s*(\d+)\s*$/);
      if (!match) throw new Error("Enter a fraction like 3/8.");
      const decimal = Number(match[1]) / Number(match[2]);
      return `Decimal: ${decimal}\nPercentage: ${(decimal * 100).toFixed(2)}%\nSimplified: ${decimal}`;
    }
    case "convert-length":
      return unitConvert(text, options, {
        m: 1,
        km: 1000,
        cm: 0.01,
        mm: 0.001,
        mi: 1609.344,
        yd: 0.9144,
        ft: 0.3048,
        in: 0.0254,
      });
    case "convert-weight":
      return unitConvert(text, options, {
        kg: 1,
        g: 0.001,
        mg: 0.000001,
        lb: 0.45359237,
        oz: 0.028349523,
        st: 6.35029318,
        t: 1000,
      });
    case "convert-temperature": {
      const value = toNumber(text, 0);
      const from = String(options.from ?? "C");
      const to = String(options.to ?? "F");
      const celsius =
        from === "F"
          ? ((value - 32) * 5) / 9
          : from === "K"
            ? value - 273.15
            : value;
      const result =
        to === "F"
          ? (celsius * 9) / 5 + 32
          : to === "K"
            ? celsius + 273.15
            : celsius;
      return `${value}°${from} = ${result.toFixed(2)}°${to}`;
    }
    case "convert-area":
      return unitConvert(text, options, {
        sqm: 1,
        sqkm: 1e6,
        sqft: 0.09290304,
        sqyd: 0.83612736,
        acre: 4046.8564224,
        hectare: 10000,
        sqin: 0.00064516,
      });
    case "convert-volume":
      return unitConvert(text, options, {
        l: 1,
        ml: 0.001,
        m3: 1000,
        gal: 3.785411784,
        qt: 0.946352946,
        pt: 0.473176473,
        cup: 0.2365882365,
        floz: 0.0295735296,
        tbsp: 0.0147867648,
        tsp: 0.0049289216,
      });
    case "convert-speed":
      return unitConvert(text, options, {
        kmh: 1,
        mph: 1.609344,
        ms: 3.6,
        kn: 1.852,
        fps: 1.09728,
      });
    case "convert-time":
      return unitConvert(text, options, {
        s: 1,
        min: 60,
        h: 3600,
        d: 86400,
        wk: 604800,
        mo: 2629800,
        yr: 31557600,
      });
    case "convert-data":
      return unitConvert(text, options, {
        b: 1,
        kb: 1000,
        mb: 1e6,
        gb: 1e9,
        tb: 1e12,
        kib: 1024,
        mib: 1048576,
        gib: 1073741824,
        tib: 1099511627776,
      });
    case "convert-pressure":
      return unitConvert(text, options, {
        pa: 1,
        kpa: 1000,
        bar: 100000,
        psi: 6894.757293,
        atm: 101325,
        torr: 133.322368,
      });
    case "convert-energy":
      return unitConvert(text, options, {
        j: 1,
        kj: 1000,
        cal: 4.184,
        kcal: 4184,
        wh: 3600,
        kwh: 3600000,
        btu: 1055.05585,
      });
    case "convert-angle":
      return unitConvert(text, options, {
        deg: 1,
        rad: 57.295779513,
        grad: 0.9,
        turn: 360,
      });
    case "convert-fuel": {
      const amount = toNumber(text, NaN);
      if (!Number.isFinite(amount))
        throw new Error("Enter a numeric value to convert.");
      const from = String(options.from ?? "mpg");
      const to = String(options.to ?? "l100");
      const mpg =
        from === "mpg"
          ? amount
          : from === "l100"
            ? 235.214583 / amount
            : amount / 0.425143707;
      const result =
        to === "mpg"
          ? mpg
          : to === "l100"
            ? 235.214583 / mpg
            : mpg * 0.425143707;
      return `${amount} ${from} = ${Number(result.toPrecision(8))} ${to}`;
    }
    case "convert-cooking":
      return unitConvert(text, options, {
        cup: 236.588,
        tbsp: 14.7868,
        tsp: 4.92892,
        ml: 1,
        g: 1,
        oz: 28.3495,
        lb: 453.592,
      });
    case "convert-bytes":
      return unitConvert(text, options, {
        b: 1,
        kb: 1024,
        mb: 1048576,
        gb: 1073741824,
        tb: 1099511627776,
        bit: 0.125,
        kbit: 128,
        mbit: 131072,
      });
    case "convert-frequency":
      return unitConvert(text, options, {
        hz: 1,
        khz: 1000,
        mhz: 1e6,
        ghz: 1e9,
      });
    case "convert-power":
      return unitConvert(text, options, {
        w: 1,
        kw: 1000,
        mw: 1e6,
        hp: 745.699872,
      });
    case "convert-force":
      return unitConvert(text, options, {
        n: 1,
        kn: 1000,
        lbf: 4.4482216153,
        kgf: 9.80665,
      });
    case "convert-torque":
      return unitConvert(text, options, {
        nm: 1,
        ftlb: 1.3558179483,
        inlb: 0.112984829,
      });
    case "yes-no":
      return text;
    case "random-color":
      return `#${Array.from({ length: 6 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;
    default:
      return text;
  }
}

function unitConvert(
  input: string,
  options: TextOptions,
  rates: Record<string, number>,
): string {
  const value = toNumber(input, NaN);
  if (!Number.isFinite(value))
    throw new Error("Enter a numeric value to convert.");
  const from = String(options.from ?? Object.keys(rates)[0]);
  const to = String(
    options.to ?? Object.keys(rates)[1] ?? Object.keys(rates)[0],
  );
  const fromRate = rates[from];
  const toRate = rates[to];
  if (!fromRate || !toRate) throw new Error("Choose valid units.");
  const result = (value * fromRate) / toRate;
  return `${value} ${from} = ${Number(result.toPrecision(10))} ${to}`;
}

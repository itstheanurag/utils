import { titleCase, sentenceCase, camelCase, toWords, slugify } from "./casing";
import { toNumber, shuffle } from "../../utils";
import type { TextOperation } from "./types";

const handleRemoveLineBreaks: TextOperation = ({ text }) => {
  return text
    .replace(/\r?\n(?!\r?\n)/g, " ")
    .replace(/[ \t]+/g, " ")
    .trim();
};

const handleFindReplace: TextOperation = ({ options, text }) => {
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
};

export const editingOperations = {
  uppercase: ({ text }) => {
    return text.toUpperCase();
  },
  lowercase: ({ text }) => {
    return text.toLowerCase();
  },
  "title-case": ({ text }) => {
    return titleCase(text);
  },
  "sentence-case": ({ text }) => {
    return sentenceCase(text);
  },
  case: ({ options, text }) => {
    const mode = String(options.mode ?? "title");
    if (mode === "upper") return text.toUpperCase();
    if (mode === "lower") return text.toLowerCase();
    return titleCase(text);
  },
  "camel-case": ({ text }) => {
    return camelCase(text);
  },
  "snake-case": ({ text }) => {
    return toWords(text)
      .map((word) => word.toLowerCase())
      .join("_");
  },
  "kebab-case": ({ text }) => {
    return slugify(text);
  },
  "toggle-case": ({ text }) => {
    return Array.from(text)
      .map((char) =>
        char === char.toUpperCase() ? char.toLowerCase() : char.toUpperCase(),
      )
      .join("");
  },
  "reverse-text": ({ text }) => {
    return Array.from(text).reverse().join("");
  },
  "reverse-words": ({ text }) => {
    return text.split(/(\s+)/).reverse().join("");
  },
  "sort-lines": ({ options, text }) => {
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
  },
  "sort-words": ({ text }) => {
    return text
      .split(/\s+/)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b))
      .join(" ");
  },
  "dedupe-lines": ({ text, options }) => {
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
  },
  "dedupe-paragraphs": ({ text }) => {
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
  },
  "remove-empty-lines": ({ text }) => {
    return text
      .split(/\r?\n/)
      .filter((line) => line.trim())
      .join("\n");
  },
  "trim-lines": ({ text }) => {
    return text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .join("\n");
  },
  "number-lines": ({ text, options }) => {
    return text
      .split(/\r?\n/)
      .map((line, index) => `${index + toNumber(options.start, 1)}. ${line}`)
      .join("\n");
  },
  "remove-line-breaks": handleRemoveLineBreaks,
  "remove-breaks": handleRemoveLineBreaks,
  "add-line-breaks": ({ text }) => {
    return text.replace(/([.!?])\s+/g, "$1\n");
  },
  "find-replace": handleFindReplace,
  replace: handleFindReplace,
  "remove-punctuation": ({ text }) => {
    return text
      .replace(/[^\w\s]|_/g, "")
      .replace(/\s+/g, " ")
      .trim();
  },
  "remove-numbers": ({ text }) => {
    return text.replace(/\d+/g, "");
  },
  "extract-emails": ({ text }) => {
    return [
      ...new Set(text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) ?? []),
    ].join("\n");
  },
  "extract-urls": ({ text }) => {
    return [...new Set(text.match(/https?:\/\/[^\s<>"')]+/g) ?? [])].join("\n");
  },
  "extract-numbers": ({ text }) => {
    return (text.match(/-?\d+(?:[.,]\d+)?/g) ?? []).join("\n");
  },
  "extract-hashtags": ({ text }) => {
    return (text.match(/#[\p{L}\p{N}_]+/gu) ?? []).join(" ");
  },
  slugify: ({ text }) => {
    return slugify(text);
  },
  wrap: ({ options, text }) => {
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
  },
  "remove-extra-spaces": ({ text }) => {
    return text
      .replace(/[ \t]+/g, " ")
      .replace(/ ?\n ?/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  },
  repeat: ({ count, text, options }) => {
    return Array.from({ length: count }, () => text).join(
      String(options.separator ?? "\n"),
    );
  },
  randomize: ({ options, text }) => {
    const mode = String(options.mode ?? "lines");
    if (mode === "words")
      return shuffle(text.split(/\s+/).filter(Boolean)).join(" ");
    if (mode === "characters") return shuffle(Array.from(text)).join("");
    return shuffle(text.split(/\r?\n/)).join("\n");
  },
  split: ({ options, text }) => {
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
  },
  merge: ({ text, secondary, options }) => {
    return [text, secondary, String(options.third ?? "")]
      .filter((part) => part.trim())
      .join("\n\n");
  },
  "yes-no": ({ text }) => {
    return text;
  },
  "random-color": ({}) => {
    return `#${Array.from({ length: 6 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;
  },
} satisfies Record<string, TextOperation>;

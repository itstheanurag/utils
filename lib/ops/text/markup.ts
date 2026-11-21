import { marked } from "marked";
import TurndownService from "turndown";
import type { TextOptions, TextOperation } from "./types";
import { toNumber } from "../../utils";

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
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<\/(p|div|section|article|li|h[1-6]|tr|blockquote)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number(code)),
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 16)),
    )
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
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

export const markupOperations = {
  "markdown-to-html": async ({ text }) => {
    return String(await marked.parse(text));
  },
  "html-to-markdown": ({ text }) => {
    return htmlToMarkdown(text);
  },
  "html-to-text": ({ text }) => {
    return stripHtml(text);
  },
  "markdown-to-pdf": ({ text }) => {
    return text;
  },
  "text-to-pdf": ({ text }) => {
    return text;
  },
  "js-minify": ({ text }) => {
    return minifyJs(text);
  },
  "css-minify": ({ text }) => {
    return minifyCss(text);
  },
  "svg-optimize": ({ text, options }) => {
    return optimizeSvg(text, options);
  },
  "html-minify": ({ text }) => {
    return minifyHtml(text);
  },
  "css-beautify": ({ text }) => {
    return beautifyCss(text);
  },
  "html-beautify": ({ text }) => {
    return beautifyHtml(text);
  },
  "xml-format": ({ text }) => {
    return formatXml(text);
  },
  "sql-format": ({ text }) => {
    return formatSql(text);
  },
} satisfies Record<string, TextOperation>;

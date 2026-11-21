import { toNumber, escapeHtml } from "../../utils";
import YAML from "yaml";
import type { TextOperation } from "./types";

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

export function escapeXml(value: string): string {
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

export const jsonOperations = {
  "json-format": ({ text, options }) => {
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
  },
  "json-minify": ({ text }) => {
    try {
      return JSON.stringify(JSON.parse(text));
    } catch (error) {
      throw new Error(`Invalid JSON: ${(error as Error).message}`);
    }
  },
  "json-validate": ({ text }) => {
    try {
      const parsed = JSON.parse(text);
      const type = Array.isArray(parsed) ? "array" : typeof parsed;
      return `Valid JSON ✓\n\nType: ${type}\nTop-level size: ${Array.isArray(parsed) ? `${parsed.length} items` : `${Object.keys(parsed).length} keys`}\nBytes: ${byteSize(parsed)}\n\n${JSON.stringify(parsed, null, 2).slice(0, 800)}`;
    } catch (error) {
      throw new Error(`Invalid JSON: ${(error as Error).message}`);
    }
  },
  "json-to-ts": ({ text }) => {
    const parsed = JSON.parse(text);
    const interfaces: string[] = [];
    jsonToType(parsed, "Root", interfaces);
    return interfaces.join("\n\n");
  },
  "json-sort": ({ text }) => {
    return JSON.stringify(deepSort(JSON.parse(text)), null, 2);
  },
  "json-to-yaml": ({ text }) => {
    return YAML.stringify(JSON.parse(text));
  },
  "yaml-to-json": ({ text }) => {
    return JSON.stringify(YAML.parse(text), null, 2);
  },
  "json-to-xml": ({ text }) => {
    return `<root>\n${jsonToXml(JSON.parse(text), "root", 1)}\n</root>`;
  },
  "json-to-js": ({ text }) => {
    return `const data = ${JSON.stringify(JSON.parse(text), null, 2)};\n\nexport default data;`;
  },
  "json-escape": ({ text }) => {
    return JSON.stringify(text).slice(1, -1);
  },
  "json-unescape": ({ text }) => {
    try {
      return JSON.parse(`"${text.replace(/"/g, '\\"')}"`);
    } catch {
      return text
        .replace(/\\n/g, "\n")
        .replace(/\\t/g, "\t")
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, "\\");
    }
  },
  "json-flatten": ({ text }) => {
    return JSON.stringify(flattenJson(JSON.parse(text)), null, 2);
  },
  "json-keys": ({ text }) => {
    return [...collectKeys(JSON.parse(text))].sort().join("\n");
  },
  "json-size": ({ text }) => {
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
  },
  "json-to-query": ({ text }) => {
    const parsed = JSON.parse(text);
    return new URLSearchParams(
      Object.entries(parsed).map(([key, value]) => [
        key,
        typeof value === "object" ? JSON.stringify(value) : String(value),
      ]),
    ).toString();
  },
  "query-to-json": ({ text }) => {
    return JSON.stringify(
      Object.fromEntries(new URLSearchParams(text)),
      null,
      2,
    );
  },
  "json-remove-null": ({ text }) => {
    return JSON.stringify(removeNulls(JSON.parse(text)), null, 2);
  },
  "toml-to-json": async ({ text }) => {
    const { parse } = await import("smol-toml");
    return JSON.stringify(parse(text), null, 2);
  },
} satisfies Record<string, TextOperation>;

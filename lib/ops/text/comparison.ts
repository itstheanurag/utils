import { diffLines } from "diff";
import type { TextOperation } from "./types";

const handleDiff: TextOperation = ({ secondary, op, text }) => {
  if (!secondary.trim()) throw new Error("Add text in both panels to compare.");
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
};

export const comparisonOperations = {
  diff: handleDiff,
  "json-diff": handleDiff,
} satisfies Record<string, TextOperation>;

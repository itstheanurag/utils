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

export function titleCase(input: string): string {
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

export function sentenceCase(input: string): string {
  return input
    .toLowerCase()
    .replace(
      /(^\s*|[.!?]\s+|\n\s*)([a-z])/g,
      (_, prefix: string, letter: string) => `${prefix}${letter.toUpperCase()}`,
    );
}

export function toWords(input: string): string[] {
  return input
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_\-.]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function camelCase(input: string): string {
  return toWords(input)
    .map((word, index) => {
      const clean = word.toLowerCase();
      return index === 0
        ? clean
        : clean.charAt(0).toUpperCase() + clean.slice(1);
    })
    .join("");
}

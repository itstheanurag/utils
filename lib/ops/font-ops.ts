export const DEFAULT_FONT_SAMPLE = "utils.sbs is the best platform ever";

const SCRIPT_UPPER: Record<string, string> = {
  B: "ℬ",
  E: "ℰ",
  F: "ℱ",
  H: "ℋ",
  I: "ℐ",
  L: "ℒ",
  M: "ℳ",
  R: "ℛ",
};

const SCRIPT_LOWER: Record<string, string> = {
  e: "ℯ",
  g: "ℊ",
  h: "ℎ",
  o: "ℴ",
};

const SERIF_ITALIC_LOWER: Record<string, string> = {
  h: "ℎ",
};

const FRAKTUR_UPPER: Record<string, string> = {
  C: "ℭ",
  H: "ℌ",
  I: "ℑ",
  R: "ℜ",
  Z: "ℨ",
};

const DOUBLE_STRUCK_UPPER: Record<string, string> = {
  C: "ℂ",
  H: "ℍ",
  N: "ℕ",
  P: "ℙ",
  Q: "ℚ",
  R: "ℝ",
  Z: "ℤ",
};

const SMALL_CAPS: Record<string, string> = {
  a: "ᴀ",
  b: "ʙ",
  c: "ᴄ",
  d: "ᴅ",
  e: "ᴇ",
  f: "ꜰ",
  g: "ɢ",
  h: "ʜ",
  i: "ɪ",
  j: "ᴊ",
  k: "ᴋ",
  l: "ʟ",
  m: "ᴍ",
  n: "ɴ",
  o: "ᴏ",
  p: "ᴘ",
  q: "ǫ",
  r: "ʀ",
  s: "ꜱ",
  t: "ᴛ",
  u: "ᴜ",
  v: "ᴠ",
  w: "ᴡ",
  x: "x",
  y: "ʏ",
  z: "ᴢ",
};

const SUPERSCRIPT: Record<string, string> = {
  a: "ᵃ",
  b: "ᵇ",
  c: "ᶜ",
  d: "ᵈ",
  e: "ᵉ",
  f: "ᶠ",
  g: "ᵍ",
  h: "ʰ",
  i: "ⁱ",
  j: "ʲ",
  k: "ᵏ",
  l: "ˡ",
  m: "ᵐ",
  n: "ⁿ",
  o: "ᵒ",
  p: "ᵖ",
  q: "ᑫ",
  r: "ʳ",
  s: "ˢ",
  t: "ᵗ",
  u: "ᵘ",
  v: "ᵛ",
  w: "ʷ",
  x: "ˣ",
  y: "ʸ",
  z: "ᶻ",
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};

const UPSIDE_DOWN: Record<string, string> = {
  a: "ɐ",
  b: "q",
  c: "ɔ",
  d: "p",
  e: "ǝ",
  f: "ɟ",
  g: "ƃ",
  h: "ɥ",
  i: "ᴉ",
  j: "ɾ",
  k: "ʞ",
  l: "l",
  m: "ɯ",
  n: "u",
  o: "o",
  p: "d",
  q: "b",
  r: "ɹ",
  s: "s",
  t: "ʇ",
  u: "n",
  v: "ʌ",
  w: "ʍ",
  x: "x",
  y: "ʎ",
  z: "z",
  A: "∀",
  B: "ꓭ",
  C: "Ɔ",
  D: "ᗡ",
  E: "Ǝ",
  F: "Ⅎ",
  G: "⅁",
  H: "H",
  I: "I",
  J: "ſ",
  K: "ʞ",
  L: "˥",
  M: "W",
  N: "N",
  O: "O",
  P: "Ԁ",
  Q: "Q",
  R: "ᴚ",
  S: "S",
  T: "┴",
  U: "∩",
  V: "Λ",
  W: "M",
  X: "X",
  Y: "⅄",
  Z: "Z",
  ".": "˙",
  "!": "¡",
  "?": "¿",
};

function mapMath(
  text: string,
  upperBase: number,
  lowerBase: number,
  digitBase?: number,
  upperExceptions: Record<string, string> = {},
  lowerExceptions: Record<string, string> = {},
): string {
  return Array.from(text)
    .map((char) => {
      const code = char.codePointAt(0) ?? 0;
      if (char >= "A" && char <= "Z") {
        return (
          upperExceptions[char] ?? String.fromCodePoint(upperBase + code - 65)
        );
      }
      if (char >= "a" && char <= "z") {
        return (
          lowerExceptions[char] ?? String.fromCodePoint(lowerBase + code - 97)
        );
      }
      if (digitBase && char >= "0" && char <= "9") {
        return String.fromCodePoint(digitBase + code - 48);
      }
      return char;
    })
    .join("");
}

function mapFullwidth(text: string): string {
  return Array.from(text)
    .map((char) => {
      const code = char.codePointAt(0) ?? 0;
      if (char === " ") return "\u3000";
      if (code >= 0x21 && code <= 0x7e) {
        return String.fromCodePoint(code + 0xfee0);
      }
      return char;
    })
    .join("");
}

function mapCircled(text: string): string {
  return Array.from(text)
    .map((char) => {
      const code = char.codePointAt(0) ?? 0;
      if (char >= "A" && char <= "Z") {
        return String.fromCodePoint(0x24b6 + code - 65);
      }
      if (char >= "a" && char <= "z") {
        return String.fromCodePoint(0x24d0 + code - 97);
      }
      if (char >= "1" && char <= "9") {
        return String.fromCodePoint(0x2460 + code - 49);
      }
      if (char === "0") return "\u24ea";
      return char;
    })
    .join("");
}

function mapDarkCircled(text: string): string {
  return Array.from(text)
    .map((char) => {
      const code = char.codePointAt(0) ?? 0;
      if (char >= "A" && char <= "Z") {
        return String.fromCodePoint(0x1f150 + code - 65);
      }
      if (char >= "a" && char <= "z") {
        return String.fromCodePoint(0x1f150 + code - 97);
      }
      return char;
    })
    .join("");
}

function mapSquared(text: string): string {
  return Array.from(text)
    .map((char) => {
      const code = char.codePointAt(0) ?? 0;
      if (char >= "a" && char <= "z") {
        return String.fromCodePoint(0x1f130 + code - 97);
      }
      if (char >= "A" && char <= "Z") {
        return String.fromCodePoint(0x1f130 + code - 65);
      }
      return char;
    })
    .join("");
}

function mapDarkSquared(text: string): string {
  return Array.from(text)
    .map((char) => {
      const code = char.codePointAt(0) ?? 0;
      if (char >= "a" && char <= "z") {
        return String.fromCodePoint(0x1f170 + code - 97);
      }
      if (char >= "A" && char <= "Z") {
        return String.fromCodePoint(0x1f170 + code - 65);
      }
      return char;
    })
    .join("");
}

function mapParenthesized(text: string): string {
  return Array.from(text)
    .map((char) => {
      const code = char.codePointAt(0) ?? 0;
      if (char >= "a" && char <= "z") {
        return String.fromCodePoint(0x249c + code - 97);
      }
      if (char >= "A" && char <= "Z") {
        return String.fromCodePoint(0x249c + code - 65);
      }
      return char;
    })
    .join("");
}

function mapSmallCaps(text: string): string {
  return Array.from(text)
    .map((char) => SMALL_CAPS[char.toLowerCase()] ?? char)
    .join("");
}

function mapSuperscript(text: string): string {
  return Array.from(text)
    .map((char) => SUPERSCRIPT[char.toLowerCase()] ?? char)
    .join("");
}

function mapUpsideDown(text: string): string {
  return Array.from(text)
    .map((char) => UPSIDE_DOWN[char] ?? char)
    .reverse()
    .join("");
}

function mapSpaced(text: string): string {
  return text
    .split("\n")
    .map((line) => Array.from(line).join(" "))
    .join("\n");
}

function combine(text: string, mark: string): string {
  return Array.from(text)
    .map((char) => (char === " " || char === "\n" ? char : char + mark))
    .join("");
}

export type FontStyleCategory = "clean" | "script" | "display" | "decorated";

export type FontStyle = {
  id: string;
  label: string;
  category: FontStyleCategory;
  transform: (text: string) => string;
};

export const fontStyleCategories: Array<{
  id: "all" | FontStyleCategory;
  label: string;
}> = [
  { id: "all", label: "All" },
  { id: "clean", label: "Clean" },
  { id: "script", label: "Script & Fancy" },
  { id: "display", label: "Display" },
  { id: "decorated", label: "Decorated" },
];

export const fontStyles: FontStyle[] = [
  {
    id: "bold",
    label: "Sans bold",
    category: "clean",
    transform: (text) => mapMath(text, 0x1d5d4, 0x1d5ee, 0x1d7ec),
  },
  {
    id: "italic",
    label: "Sans italic",
    category: "clean",
    transform: (text) => mapMath(text, 0x1d608, 0x1d622),
  },
  {
    id: "bold-italic",
    label: "Sans bold italic",
    category: "clean",
    transform: (text) => mapMath(text, 0x1d63c, 0x1d656),
  },
  {
    id: "serif-bold",
    label: "Serif bold",
    category: "clean",
    transform: (text) => mapMath(text, 0x1d400, 0x1d41a, 0x1d7ce),
  },
  {
    id: "serif-italic",
    label: "Serif italic",
    category: "clean",
    transform: (text) =>
      mapMath(text, 0x1d434, 0x1d44e, undefined, {}, SERIF_ITALIC_LOWER),
  },
  {
    id: "serif-bold-italic",
    label: "Serif bold italic",
    category: "clean",
    transform: (text) => mapMath(text, 0x1d468, 0x1d482),
  },
  {
    id: "monospace",
    label: "Monospace",
    category: "clean",
    transform: (text) => mapMath(text, 0x1d670, 0x1d68a, 0x1d7f6),
  },
  {
    id: "small-caps",
    label: "Small caps",
    category: "clean",
    transform: mapSmallCaps,
  },
  {
    id: "script",
    label: "Cursive",
    category: "script",
    transform: (text) =>
      mapMath(text, 0x1d49c, 0x1d4b6, undefined, SCRIPT_UPPER, SCRIPT_LOWER),
  },
  {
    id: "bold-script",
    label: "Bold cursive",
    category: "script",
    transform: (text) => mapMath(text, 0x1d4d0, 0x1d4ea),
  },
  {
    id: "fraktur",
    label: "Gothic",
    category: "script",
    transform: (text) =>
      mapMath(text, 0x1d504, 0x1d51e, undefined, FRAKTUR_UPPER),
  },
  {
    id: "bold-fraktur",
    label: "Bold gothic",
    category: "script",
    transform: (text) => mapMath(text, 0x1d56c, 0x1d586),
  },
  {
    id: "double-struck",
    label: "Double-struck",
    category: "display",
    transform: (text) =>
      mapMath(text, 0x1d538, 0x1d552, 0x1d7d8, DOUBLE_STRUCK_UPPER),
  },
  {
    id: "bubble",
    label: "Bubble",
    category: "display",
    transform: mapCircled,
  },
  {
    id: "dark-bubble",
    label: "Dark bubble",
    category: "display",
    transform: mapDarkCircled,
  },
  {
    id: "squared",
    label: "Squared",
    category: "display",
    transform: mapSquared,
  },
  {
    id: "dark-squared",
    label: "Dark squared",
    category: "display",
    transform: mapDarkSquared,
  },
  {
    id: "parenthesized",
    label: "Parenthesized",
    category: "display",
    transform: mapParenthesized,
  },
  {
    id: "fullwidth",
    label: "Fullwidth / Vaporwave",
    category: "display",
    transform: mapFullwidth,
  },
  {
    id: "spaced",
    label: "Aesthetic spaced",
    category: "display",
    transform: mapSpaced,
  },
  {
    id: "superscript",
    label: "Tiny superscript",
    category: "display",
    transform: mapSuperscript,
  },
  {
    id: "upside-down",
    label: "Upside down",
    category: "display",
    transform: mapUpsideDown,
  },
  {
    id: "underline",
    label: "Underline",
    category: "decorated",
    transform: (text) => combine(text, "\u0332"),
  },
  {
    id: "double-underline",
    label: "Double underline",
    category: "decorated",
    transform: (text) => combine(text, "\u0333"),
  },
  {
    id: "strikethrough",
    label: "Strikethrough",
    category: "decorated",
    transform: (text) => combine(text, "\u0336"),
  },
  {
    id: "slash-through",
    label: "Slash through",
    category: "decorated",
    transform: (text) => combine(text, "\u0338"),
  },
  {
    id: "sparkles",
    label: "Sparkle frame",
    category: "decorated",
    transform: (text) => `✨ ${mapMath(text, 0x1d5d4, 0x1d5ee, 0x1d7ec)} ✨`,
  },
  {
    id: "brackets",
    label: "Lens brackets",
    category: "decorated",
    transform: (text) => `【 ${text} 】`,
  },
  {
    id: "corner-quotes",
    label: "Corner quotes",
    category: "decorated",
    transform: (text) => `「 ${mapSmallCaps(text)} 」`,
  },
  {
    id: "stars",
    label: "Starred cursive",
    category: "decorated",
    transform: (text) =>
      `★ ${mapMath(text, 0x1d4d0, 0x1d4ea)} ★`,
  },
];

export const fontPlatforms = [
  {
    id: "instagram",
    label: "Instagram",
    tip: "Works in captions, bios, comments and story text. Keep longer captions in plain text for accessibility.",
  },
  {
    id: "tiktok",
    label: "TikTok",
    tip: "Works in captions, display names and comments. Bold and bubble styles stay readable in small video text.",
  },
  {
    id: "x",
    label: "X",
    tip: "Works in posts, replies and display names. Styled Unicode characters count toward the 280-character limit.",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    tip: "Best for short headlines and hook lines. Avoid styling entire posts so screen readers and search still work well.",
  },
  {
    id: "facebook",
    label: "Facebook",
    tip: "Works in posts, comments and profile fields. Keep the styled portion short for readable previews.",
  },
  {
    id: "youtube",
    label: "YouTube",
    tip: "Works in titles, descriptions and channel names. Use it on a few words rather than the whole title.",
  },
] as const;

export type FontPlatform = (typeof fontPlatforms)[number]["id"];

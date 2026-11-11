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

const FRAKTUR_UPPER: Record<string, string> = {
  C: "ℭ",
  H: "ℌ",
  I: "ℑ",
  R: "ℜ",
  Z: "ℨ",
};

const DOUBLE_STRUCK_UPPER: Record<string, string> = {
  C: "ℂ",
  H: "ℌ",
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
          upperExceptions[char] ??
          String.fromCodePoint(upperBase + code - 65)
        );
      }
      if (char >= "a" && char <= "z") {
        return (
          lowerExceptions[char] ??
          String.fromCodePoint(lowerBase + code - 97)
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

function mapSmallCaps(text: string): string {
  return Array.from(text)
    .map((char) => SMALL_CAPS[char.toLowerCase()] ?? char)
    .join("");
}

function combine(text: string, mark: string): string {
  return Array.from(text)
    .map((char) => (char === " " || char === "\n" ? char : char + mark))
    .join("");
}

export type FontStyle = {
  id: string;
  label: string;
  transform: (text: string) => string;
};

export const fontStyles: FontStyle[] = [
  {
    id: "bold",
    label: "Bold",
    transform: (text) => mapMath(text, 0x1d5d4, 0x1d5ee, 0x1d7ec),
  },
  {
    id: "italic",
    label: "Italic",
    transform: (text) => mapMath(text, 0x1d608, 0x1d622),
  },
  {
    id: "bold-italic",
    label: "Bold italic",
    transform: (text) => mapMath(text, 0x1d63c, 0x1d656),
  },
  {
    id: "serif-bold",
    label: "Serif bold",
    transform: (text) => mapMath(text, 0x1d400, 0x1d41a, 0x1d7ce),
  },
  {
    id: "script",
    label: "Cursive",
    transform: (text) =>
      mapMath(text, 0x1d49c, 0x1d4b6, undefined, SCRIPT_UPPER, SCRIPT_LOWER),
  },
  {
    id: "bold-script",
    label: "Bold cursive",
    transform: (text) => mapMath(text, 0x1d4d0, 0x1d4ea),
  },
  {
    id: "monospace",
    label: "Monospace",
    transform: (text) => mapMath(text, 0x1d670, 0x1d68a, 0x1d7f6),
  },
  {
    id: "bubble",
    label: "Bubble",
    transform: mapCircled,
  },
  {
    id: "small-caps",
    label: "Small caps",
    transform: mapSmallCaps,
  },
  {
    id: "fullwidth",
    label: "Fullwidth",
    transform: mapFullwidth,
  },
  {
    id: "double-struck",
    label: "Double-struck",
    transform: (text) =>
      mapMath(
        text,
        0x1d538,
        0x1d552,
        0x1d7d8,
        DOUBLE_STRUCK_UPPER,
      ),
  },
  {
    id: "fraktur",
    label: "Gothic",
    transform: (text) =>
      mapMath(text, 0x1d504, 0x1d51e, undefined, FRAKTUR_UPPER),
  },
  {
    id: "squared",
    label: "Squared",
    transform: mapSquared,
  },
  {
    id: "strikethrough",
    label: "Strikethrough",
    transform: (text) => combine(text, "\u0336"),
  },
  {
    id: "underline",
    label: "Underline",
    transform: (text) => combine(text, "\u0332"),
  },
];

export const fontPlatforms = [
  {
    id: "instagram",
    label: "Instagram",
    tip: "Use styled text in captions, bios, comments and story text. Keep longer captions in plain text for accessibility.",
  },
  {
    id: "tiktok",
    label: "TikTok",
    tip: "Works in captions, display names and comments. Bold and bubble styles stay readable in small video text.",
  },
  {
    id: "x",
    label: "X",
    tip: "Works in posts, replies and display names. Unicode characters count toward the 280-character limit.",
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

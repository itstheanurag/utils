import { toNumber, bytesToBase64, base64ToBytes } from "../../utils";
import type { TextOperation } from "./types";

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

export const encodingOperations = {
  "unicode-lookup": ({ text }) => {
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
  },
  "base64-encode": ({ text }) => {
    return base64Encode(text);
  },
  "base64-decode": ({ text }) => {
    return base64Decode(text);
  },
  "url-encode": ({ text }) => {
    return encodeURIComponent(text);
  },
  "url-decode": ({ text }) => {
    return decodeURIComponent(text.replace(/\+/g, " "));
  },
  "html-entity-encode": ({ text }) => {
    return htmlEntityEncode(text);
  },
  "html-entity-decode": ({ text }) => {
    return htmlEntityDecode(text);
  },
  "hex-encode": ({ text }) => {
    return toHex(text);
  },
  "hex-decode": ({ text }) => {
    return fromHex(text);
  },
  "binary-encode": ({ text }) => {
    return Array.from(new TextEncoder().encode(text))
      .map((byte) => byte.toString(2).padStart(8, "0"))
      .join(" ");
  },
  "binary-decode": ({ text }) => {
    const clean = text.replace(/[^01]/g, "");
    if (!clean || clean.length % 8 !== 0)
      throw new Error("Binary input must contain groups of 8 bits.");
    const bytes = new Uint8Array(clean.length / 8);
    for (let i = 0; i < bytes.length; i++)
      bytes[i] = parseInt(clean.slice(i * 8, i * 8 + 8), 2);
    return new TextDecoder().decode(bytes);
  },
  ascii: ({ text }) => {
    return Array.from(text)
      .map((char) => char.charCodeAt(0))
      .join(" ");
  },
  "unicode-escape": ({ text }) => {
    return Array.from(text)
      .map(
        (char) =>
          `\\u${(char.codePointAt(0) ?? 0).toString(16).padStart(4, "0")}`,
      )
      .join("");
  },
  rot13: ({ text }) => {
    return text.replace(/[a-z]/gi, (char) => {
      const base = char <= "Z" ? 65 : 97;
      return String.fromCharCode(
        ((char.charCodeAt(0) - base + 13) % 26) + base,
      );
    });
  },
  caesar: ({ options, text }) => {
    const shift = ((toNumber(options.shift, 3) % 26) + 26) % 26;
    return text.replace(/[a-z]/gi, (char) => {
      const base = char <= "Z" ? 65 : 97;
      return String.fromCharCode(
        ((char.charCodeAt(0) - base + shift) % 26) + base,
      );
    });
  },
  "morse-encode": ({ text }) => {
    return morseEncode(text);
  },
  "morse-decode": ({ text }) => {
    return morseDecode(text);
  },
  "base32-encode": ({ text }) => {
    return base32Encode(text);
  },
  "base32-decode": ({ text }) => {
    return base32Decode(text);
  },
  nato: ({ text }) => {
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
  },
  "quoted-printable": ({ text }) => {
    const bytes = new TextEncoder().encode(text);
    return Array.from(bytes)
      .map((byte) =>
        byte >= 33 && byte <= 126 && byte !== 61
          ? String.fromCharCode(byte)
          : `=${byte.toString(16).toUpperCase().padStart(2, "0")}`,
      )
      .join("");
  },
} satisfies Record<string, TextOperation>;

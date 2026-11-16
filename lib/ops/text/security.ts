import { base64ToBytes } from "../../utils";
import type { TextOptions, TextOperation } from "./types";

function crc32(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, "0");
}

export function decodeJwt(token: string): string {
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
    output = output.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, marker);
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
  const markers = text.match(
    /(?:█{2,}|\[REDACTED\]|<REDACTED>|\*{3,}|X{3,})/gi,
  );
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

export const securityOperations = {
  "text-redact": ({ text, options }) => {
    return redactText(text, options);
  },
  "redaction-check": ({ text }) => {
    return checkRedactions(text);
  },
  "basic-auth": ({ options, text }) => {
    const user = String(options.username ?? text.split(":")[0] ?? "");
    const pass = String(
      options.password ?? text.split(":").slice(1).join(":") ?? "",
    );
    if (!user)
      throw new Error("Enter a username and password (username:password).");
    return `Authorization: Basic ${btoa(`${user}:${pass}`)}`;
  },
  "secret-scanner": ({ text }) => {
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
  },
  entropy: ({ text }) => {
    const pool =
      [
        /[a-z]/.test(text) ? 26 : 0,
        /[A-Z]/.test(text) ? 26 : 0,
        /[0-9]/.test(text) ? 10 : 0,
        /[^a-zA-Z0-9]/.test(text) ? 33 : 0,
      ].reduce((a, b) => a + b, 0) || 1;
    const bits = Math.round(text.length * Math.log2(pool));
    return `Characters: ${text.length}\nCharacter pool: ${pool}\nEntropy: ~${bits} bits\nStrength: ${bits < 40 ? "Weak" : bits < 60 ? "Reasonable" : bits < 80 ? "Strong" : "Very strong"}\n\nEntropy is only one signal. Avoid reused passwords and known patterns.`;
  },
  crc32: ({ text }) => {
    return `CRC32: ${crc32(text)}\n\nInput bytes: ${new TextEncoder().encode(text).length}`;
  },
  "password-policy": ({}) => {
    return `PASSWORD POLICY\n\n1. Use at least 14 characters; prefer a passphrase.\n2. Never reuse passwords across services.\n3. Use a password manager to generate and store unique credentials.\n4. Enable multi-factor authentication wherever possible.\n5. Rotate credentials only after suspected compromise (or as required by policy).\n6. Never send passwords over email or chat.\n7. Store only salted, slow hashes (Argon2id, scrypt or bcrypt) in applications.`;
  },
} satisfies Record<string, TextOperation>;

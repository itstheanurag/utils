import type { Field } from "./forms";
import { clamp, shuffle, toNumber } from "../utils";

type Values = Record<string, string | number | boolean | undefined>;
export type GeneratorOutput = { text: string; meta?: string };

const num = (
  key: string,
  label: string,
  defaultValue: number,
  extra: Partial<Field> = {},
): Field => ({ key, label, type: "number", defaultValue, ...extra });
const area = (
  key: string,
  label: string,
  defaultValue = "",
  extra: Partial<Field> = {},
): Field => ({ key, label, type: "textarea", defaultValue, ...extra });
const text = (
  key: string,
  label: string,
  defaultValue = "",
  extra: Partial<Field> = {},
): Field => ({ key, label, type: "text", defaultValue, ...extra });
const select = (
  key: string,
  label: string,
  defaultValue: string,
  options: Array<{ value: string; label: string }>,
  extra: Partial<Field> = {},
): Field => ({ key, label, type: "select", defaultValue, options, ...extra });
const check = (key: string, label: string, defaultValue = true): Field => ({
  key,
  label,
  type: "checkbox",
  defaultValue,
});

const passwordRules: Field[] = [
  num("length", "Length", 20, { min: 4, max: 128, suffix: "chars" }),
  check("upper", "Uppercase", true),
  check("lower", "Lowercase", true),
  check("digits", "Numbers", true),
  check("symbols", "Symbols", true),
  check("ambiguous", "Avoid ambiguous characters", true),
];

export const generatorFields: Record<string, Field[]> = {
  lorem: [num("count", "Paragraphs", 3, { min: 1, max: 20 })],
  "lorem-words": [num("count", "Words", 50, { min: 1, max: 1000 })],
  "lorem-sentences": [num("count", "Sentences", 8, { min: 1, max: 100 })],
  paragraphs: [
    num("count", "Paragraphs", 3, { min: 1, max: 20 }),
    num("sentences", "Sentences per paragraph", 4, { min: 1, max: 12 }),
  ],
  names: [
    num("count", "Names", 10, { min: 1, max: 100 }),
    select("style", "Style", "mixed", [
      { value: "mixed", label: "Mixed" },
      { value: "western", label: "Western" },
      { value: "international", label: "International" },
    ]),
  ],
  addresses: [num("count", "Addresses", 5, { min: 1, max: 50 })],
  emails: [num("count", "Emails", 10, { min: 1, max: 100 })],
  phones: [num("count", "Phone numbers", 5, { min: 1, max: 50 })],
  companies: [num("count", "Companies", 10, { min: 1, max: 100 })],
  "job-titles": [num("count", "Titles", 10, { min: 1, max: 100 })],
  "business-names": [num("count", "Ideas", 12, { min: 1, max: 60 })],
  domains: [num("count", "Domains", 12, { min: 1, max: 60 })],
  "team-names": [num("count", "Names", 10, { min: 1, max: 60 })],
  "project-names": [num("count", "Codenames", 10, { min: 1, max: 60 })],
  "writing-prompts": [num("count", "Prompts", 5, { min: 1, max: 30 })],
  "story-starters": [num("count", "Starters", 5, { min: 1, max: 30 })],
  quotes: [num("count", "Quotes", 5, { min: 1, max: 30 })],
  slogans: [
    text("phrase", "Brand / topic", "your idea", { full: true }),
    num("count", "Slogans", 10, { min: 1, max: 40 }),
  ],
  acronyms: [
    area("phrase", "Phrase to abbreviate", "Creative Useful Tools", {
      full: true,
    }),
  ],
  "hashtag-sets": [
    text("phrase", "Topic", "creator", { full: true }),
    num("count", "Tags", 20, { min: 5, max: 60 }),
  ],
  uuid: [
    num("count", "How many", 5, { min: 1, max: 500 }),
    check("uppercase", "Uppercase", false),
  ],
  password: passwordRules,
  "password-strength": [
    area("password", "Password to test", "correct horse battery staple", {
      full: true,
    }),
  ],
  passphrase: [
    num("words", "Words", 4, { min: 3, max: 10 }),
    select("separator", "Separator", "-", [
      { value: "-", label: "Hyphen" },
      { value: " ", label: "Space" },
      { value: ".", label: "Dot" },
      { value: "_", label: "Underscore" },
    ]),
    check("capitalize", "Capitalise words", true),
    check("addNumber", "Append a number", true),
  ],
  token: [
    num("length", "Length", 32, { min: 8, max: 256 }),
    select("encoding", "Encoding", "hex", [
      { value: "hex", label: "Hex" },
      { value: "base64", label: "Base64 URL-safe" },
    ]),
  ],
  pin: [
    num("count", "How many", 5, { min: 1, max: 100 }),
    num("length", "Digits", 4, { min: 3, max: 12 }),
  ],
  "bulk-passwords": [
    num("count", "How many", 10, { min: 1, max: 200 }),
    ...passwordRules,
  ],
  "wifi-password": [num("length", "Length", 24, { min: 8, max: 63 })],
  "random-number": [
    num("min", "Minimum", 1),
    num("max", "Maximum", 100),
    num("count", "How many", 5, { min: 1, max: 100 }),
    check("unique", "Unique values", false),
  ],
  "random-integer": [
    num("min", "Minimum", 1),
    num("max", "Maximum", 1000),
    num("count", "How many", 10, { min: 1, max: 200 }),
  ],
  "random-decimal": [
    num("min", "Minimum", 0),
    num("max", "Maximum", 1),
    num("count", "How many", 5, { min: 1, max: 100 }),
    num("places", "Decimal places", 2, { min: 0, max: 10 }),
  ],
  dice: [
    select("sides", "Die", "6", [
      { value: "4", label: "d4" },
      { value: "6", label: "d6" },
      { value: "8", label: "d8" },
      { value: "10", label: "d10" },
      { value: "12", label: "d12" },
      { value: "20", label: "d20" },
      { value: "100", label: "d100" },
    ]),
    num("count", "Dice", 2, { min: 1, max: 20 }),
  ],
  coin: [num("count", "Coins", 1, { min: 1, max: 100 })],
  lottery: [
    num("count", "Numbers", 6, { min: 1, max: 10 }),
    num("max", "Highest number", 49, { min: 1, max: 100 }),
  ],
  "random-color": [num("count", "Colours", 5, { min: 1, max: 50 })],
  "pick-name": [
    area(
      "list",
      "Your list (one item per line)",
      "Alice\nBen\nChloe\nDev\nEva",
      { full: true },
    ),
    num("count", "Picks", 1, { min: 1, max: 20 }),
    check("unique", "No repeats", true),
  ],
  "team-picker": [
    area(
      "list",
      "Names (one per line)",
      "Alice\nBen\nChloe\nDev\nEva\nFinn\nGrace\nHugo",
      { full: true },
    ),
    num("teams", "Number of teams", 2, { min: 2, max: 10 }),
  ],
  shuffle: [
    area("list", "Items to shuffle", "One\nTwo\nThree\nFour\nFive", {
      full: true,
    }),
  ],
  "random-letter": [
    num("count", "Letters", 10, { min: 1, max: 200 }),
    select("letterCase", "Case", "upper", [
      { value: "upper", label: "Uppercase" },
      { value: "lower", label: "Lowercase" },
      { value: "mixed", label: "Mixed" },
    ]),
  ],
  "random-emoji": [num("count", "Emojis", 10, { min: 1, max: 50 })],
  "random-date": [
    area("start", "Earliest date", "2020-01-01"),
    area("end", "Latest date", "2030-12-31"),
    num("count", "Dates", 5, { min: 1, max: 50 }),
  ],
  "random-time": [num("count", "Times", 5, { min: 1, max: 50 })],
  card: [
    num("count", "Cards", 1, { min: 1, max: 52 }),
    check("unique", "No repeats", true),
  ],
  "yes-no": [num("count", "Answers", 1, { min: 1, max: 20 })],
};

const LOREM =
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum".split(
    " ",
  );
const FIRST_NAMES = [
  "Alex",
  "Sam",
  "Jordan",
  "Taylor",
  "Morgan",
  "Casey",
  "Riley",
  "Avery",
  "Jamie",
  "Quinn",
  "Noah",
  "Maya",
  "Elena",
  "Theo",
  "Imani",
  "Kai",
  "Luca",
  "Nadia",
  "Owen",
  "Priya",
  "Ravi",
  "Sofia",
  "Tariq",
  "Yuki",
];
const LAST_NAMES = [
  "Morgan",
  "Reed",
  "Patel",
  "Chen",
  "Rivera",
  "Okafor",
  "Kim",
  "Novak",
  "Silva",
  "Hassan",
  "Bennett",
  "Diaz",
  "Fischer",
  "Gupta",
  "Ibrahim",
  "Jensen",
  "Kowalski",
  "Lopez",
  "Mensah",
  "Nguyen",
];
const STREETS = [
  "Maple",
  "Oak",
  "Cedar",
  "Birch",
  "Willow",
  "Juniper",
  "Harbor",
  "Market",
  "Sunset",
  "Meadow",
  "Kingsley",
  "Riverside",
];
const CITIES = [
  "Portland",
  "Austin",
  "Brooklyn",
  "Denver",
  "Lisbon",
  "Berlin",
  "Kyoto",
  "Melbourne",
  "Toronto",
  "Nairobi",
  "Bristol",
  "Seoul",
];
const COMPANIES = [
  "North",
  "Field",
  "Good",
  "Bright",
  "Common",
  "Lumen",
  "Orbit",
  "Grain",
  "Mono",
  "Vela",
  "Harbor",
  "Signal",
  "Pilot",
  "Kindred",
];
const SUFFIXES = [
  "Studio",
  "Labs",
  "Works",
  "Co.",
  "Collective",
  "Supply",
  "& Co",
  "Group",
  "House",
  "Systems",
];
const JOBS = [
  "Product Designer",
  "Frontend Engineer",
  "Content Strategist",
  "Data Analyst",
  "Operations Lead",
  "Brand Manager",
  "Research Scientist",
  "Customer Success Manager",
  "Technical Writer",
  "Growth Marketer",
  "Project Coordinator",
  "UX Researcher",
];
const PROMPTS = [
  "Write about a town where every clock runs at a different speed.",
  "Describe a conversation between two people who refuse to name the thing they are discussing.",
  "A character finds a receipt for something they have not bought yet.",
  "Tell the story of a reunion from the point of view of the restaurant.",
  "Write a letter that is never sent, but is somehow delivered.",
  "A mapmaker discovers a street that appears only at night.",
  "Two neighbours disagree about a sound only one of them can hear.",
  "Describe a perfect day that quietly goes wrong in the last hour.",
];
const STORY_STARTERS = [
  "The first thing I noticed was that the door was already open.",
  "Nobody in the family mentioned the photograph until the last evening.",
  "By the time the train arrived, the platform had emptied.",
  "She had rehearsed the conversation a hundred times, but not for this room.",
  "The message was short: do not come tomorrow.",
  "It started with a small act of kindness that nobody could explain.",
  "We agreed never to talk about the summer of 2019. Then the letter arrived.",
  "The town looked exactly the same, which was the problem.",
];
const QUOTES = [
  "Make the next decision obvious.",
  "Clarity is a form of care.",
  "Good tools disappear into the work.",
  "Start where the friction is.",
  "Small, finished things beat large, imagined ones.",
  "The best system is the one you actually use.",
  "Attention is the rarest raw material.",
  "Make it useful before you make it clever.",
  "Progress is often just a shorter feedback loop.",
  "Leave enough room for the unexpected.",
];
const EMOJIS = [
  "✨",
  "🌿",
  "🔥",
  "🌊",
  "🍋",
  "🪴",
  "🧭",
  "🎨",
  "📚",
  "🛠️",
  "💡",
  "🌞",
  "🫶",
  "🧠",
  "📈",
  "🎧",
  "🍜",
  "✈️",
  "🏃",
  "💬",
  "🌙",
  "⚡",
  "🪄",
  "🧩",
];

function secureInt(max: number): number {
  if (max <= 0) return 0;
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return bytes[0] % max;
}

function pick<T>(items: T[]): T {
  return items[secureInt(items.length)];
}

function between(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function sentence(): string {
  const length = 6 + secureInt(10);
  const words = Array.from({ length }, () => LOREM[secureInt(LOREM.length)]);
  const result = words.join(" ");
  return `${result.charAt(0).toUpperCase()}${result.slice(1)}.`;
}

function paragraph(): string {
  return Array.from({ length: 3 + secureInt(3) }, () => sentence()).join(" ");
}

function password(
  length: number,
  upper: boolean,
  lower: boolean,
  digits: boolean,
  symbols: boolean,
  ambiguous: boolean,
): string {
  let pool = "";
  if (upper)
    pool += ambiguous
      ? "ABCDEFGHJKLMNPQRSTUVWXYZ"
      : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (lower)
    pool += ambiguous
      ? "abcdefghijkmnopqrstuvwxyz"
      : "abcdefghijklmnopqrstuvwxyz";
  if (digits) pool += ambiguous ? "23456789" : "0123456789";
  if (symbols) pool += "!@#$%^&*()-_=+[]{};:,.?/";
  if (!pool) throw new Error("Select at least one character set.");
  const values = new Uint32Array(length);
  crypto.getRandomValues(values);
  return Array.from(values, (value) => pool[value % pool.length]).join("");
}

function passphrase(
  count: number,
  separator: string,
  capitalize: boolean,
  addNumber: boolean,
): string {
  const words = Array.from({ length: count }, () =>
    pick(LOREM.filter((word) => word.length > 3)),
  );
  const formatted = words.map((word) =>
    capitalize ? word.charAt(0).toUpperCase() + word.slice(1) : word,
  );
  return `${formatted.join(separator)}${addNumber ? separator + secureInt(100) : ""}`;
}

function uuidv4(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const value = secureInt(16);
    return (char === "x" ? value : (value & 0x3) | 0x8).toString(16);
  });
}

function randomToken(length: number, encoding: string): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  if (encoding === "base64")
    return btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function passwordStrength(password: string): string {
  const pools = [
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ].filter(Boolean).length;
  const poolSize = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].reduce(
    (sum, regex) =>
      sum +
      (regex.test(password)
        ? regex.source === "[^a-zA-Z0-9]"
          ? 33
          : regex.source === "[0-9]"
            ? 10
            : 26
        : 0),
    0,
  );
  const entropy = password.length * Math.log2(Math.max(1, poolSize));
  const guesses = Math.pow(2, entropy);
  const seconds = guesses / 1e10;
  const durations: Array<[number, string]> = [
    [60, "seconds"],
    [3600, "minutes"],
    [86400, "hours"],
    [2592000, "days"],
    [31536000, "years"],
    [31536000 * 1000, "millennia"],
  ];
  let time = "instantly";
  if (pools > 0) {
    for (const [limit, label] of durations) {
      if (seconds < limit) {
        const divisor =
          label === "seconds"
            ? 1
            : label === "minutes"
              ? 60
              : label === "hours"
                ? 3600
                : label === "days"
                  ? 86400
                  : label === "years"
                    ? 31536000
                    : 31536000000;
        time = `~${Math.max(1, Math.round(seconds / divisor)).toLocaleString()} ${label}`;
        break;
      }
      time = "longer than a millennium";
    }
  }
  return `Length: ${password.length}\nCharacter sets: ${pools}\nEntropy: ~${Math.round(entropy)} bits\nOffline crack time (10B guesses/sec): ${time}\n\n${entropy < 40 ? "Weak — choose more length and variety." : entropy < 60 ? "Reasonable — stronger for low-risk accounts." : entropy < 80 ? "Strong." : "Very strong."}\n\nDo not reuse passwords. Use a password manager.`;
}

export async function generate(
  op: string,
  values: Values,
): Promise<GeneratorOutput> {
  const v = (key: string, fallback = 0) => toNumber(values[key], fallback);
  const s = (key: string, fallback = "") => String(values[key] ?? fallback);
  const count = (max = 100) => clamp(Math.floor(v("count", 5)), 1, max);
  const list = () =>
    s("list")
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);

  switch (op) {
    case "lorem":
      return {
        text: Array.from({ length: count(20) }, () => paragraph()).join("\n\n"),
      };
    case "lorem-words":
      return {
        text: Array.from(
          { length: clamp(Math.floor(v("count", 50)), 1, 1000) },
          () => LOREM[secureInt(LOREM.length)],
        ).join(" "),
      };
    case "lorem-sentences":
      return {
        text: Array.from({ length: count(100) }, () => sentence()).join(" "),
      };
    case "paragraphs":
      return {
        text: Array.from({ length: count(20) }, () =>
          Array.from(
            { length: clamp(Math.floor(v("sentences", 4)), 1, 12) },
            () => sentence(),
          ).join(" "),
        ).join("\n\n"),
      };
    case "names": {
      const style = s("style", "mixed");
      return {
        text: Array.from({ length: count(100) }, () =>
          style === "western"
            ? `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`
            : style === "international"
              ? `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)} ${pick(["Khan", "García", "Müller", "Rossi", "Tanaka", "Osei"])}`
              : `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
        ).join("\n"),
      };
    }
    case "addresses":
      return {
        text: Array.from(
          { length: count(50) },
          (_, index) =>
            `${100 + secureInt(900)} ${pick(STREETS)} Street\n${pick(CITIES)}, ${10000 + secureInt(90000)}\nApartment ${1 + secureInt(20)}-${index + 1}`,
        ).join("\n\n"),
      };
    case "emails":
      return {
        text: Array.from(
          { length: count(100) },
          () =>
            `${pick(FIRST_NAMES).toLowerCase()}.${pick(LAST_NAMES).toLowerCase()}${secureInt(100)}@example.com`,
        ).join("\n"),
      };
    case "phones":
      return {
        text: Array.from(
          { length: count(50) },
          () =>
            `+1 (${200 + secureInt(700)}) ${100 + secureInt(900)}-${1000 + secureInt(9000)}`,
        ).join("\n"),
      };
    case "companies":
      return {
        text: Array.from(
          { length: count(100) },
          () => `${pick(COMPANIES)} ${pick(SUFFIXES)}`,
        ).join("\n"),
      };
    case "job-titles":
      return {
        text: Array.from({ length: count(100) }, () =>
          `${pick(["Senior", "Lead", "Principal", "Associate", "Staff", ""])} ${pick(JOBS)}`.trim(),
        ).join("\n"),
      };
    case "business-names":
      return {
        text: Array.from(
          { length: count(60) },
          () => `${pick(COMPANIES)} ${pick(SUFFIXES)}`,
        ).join("\n"),
      };
    case "domains":
      return {
        text: Array.from(
          { length: count(60) },
          () =>
            `${pick(COMPANIES).toLowerCase()}${pick(["", "hq", "studio", "labs", "co", "works"])}.${pick(["com", "co", "io", "studio", "app"])}`,
        ).join("\n"),
      };
    case "team-names":
      return {
        text: Array.from(
          { length: count(60) },
          () =>
            `${pick(["The", "Team", "Club"])} ${pick(["Raccoons", "Northstars", "Comets", "Foxes", "Wavelengths", "Momentum", "Wildcards", "Beacons", "Orbit", "Daybreak"])}`,
        ).join("\n"),
      };
    case "project-names":
      return {
        text: Array.from(
          { length: count(60) },
          () =>
            `${pick(["Project", "Operation", "Codename"])} ${pick(["Aurora", "Basalt", "Cobalt", "Drift", "Ember", "Fable", "Glass", "Harbor", "Iris", "Juniper", "Kestrel", "Lumen", "Mosaic", "North", "Orchid", "Pilot"])}`,
        ).join("\n"),
      };
    case "writing-prompts":
      return {
        text: Array.from({ length: count(30) }, () => pick(PROMPTS)).join(
          "\n\n",
        ),
      };
    case "story-starters":
      return {
        text: Array.from({ length: count(30) }, () =>
          pick(STORY_STARTERS),
        ).join("\n\n"),
      };
    case "quotes":
      return {
        text: Array.from({ length: count(30) }, () => `“${pick(QUOTES)}”`).join(
          "\n\n",
        ),
      };
    case "slogans": {
      const subject = s("phrase", "your idea").trim() || "your idea";
      return {
        text: Array.from({ length: count(40) }, () =>
          pick([
            `${subject}, made simple.`,
            `Less friction. More ${subject}.`,
            `Built for the way you ${subject.toLowerCase()}.`,
            `${subject} without the busywork.`,
            `Start with ${subject}.`,
            `Make room for ${subject}.`,
            `The practical way to ${subject.toLowerCase()}.`,
          ]),
        ).join("\n"),
      };
    }
    case "acronyms": {
      const words = s("phrase", "Creative Useful Tools")
        .split(/\s+/)
        .filter(Boolean);
      return {
        text:
          words.map((word) => word[0]?.toUpperCase() ?? "").join("") +
          `\n\n${words.map((word) => word[0]?.toUpperCase() + word.slice(1)).join(" · ")}`,
      };
    }
    case "hashtag-sets": {
      const topic = s("phrase", "creator")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      return {
        text: Array.from(
          { length: count(60) },
          (_, index) =>
            `#${topic}${pick(["tips", "daily", "life", "studio", "ideas", "2026", "love", "community", "work", "inspo"])}${index % 7 === 0 ? " #" + topic : ""}`,
        ).join(" "),
      };
    }
    case "uuid": {
      const upper = Boolean(values.uppercase);
      return {
        text: Array.from(
          { length: clamp(Math.floor(v("count", 5)), 1, 500) },
          () => (upper ? uuidv4().toUpperCase() : uuidv4()),
        ).join("\n"),
      };
    }
    case "password":
      return {
        text: password(
          clamp(Math.floor(v("length", 20)), 4, 128),
          values.upper !== false,
          values.lower !== false,
          values.digits !== false,
          values.symbols !== false,
          values.ambiguous !== false,
        ),
      };
    case "password-strength":
      return { text: passwordStrength(s("password")) };
    case "passphrase":
      return {
        text: passphrase(
          clamp(Math.floor(v("words", 4)), 3, 10),
          s("separator", "-"),
          values.capitalize !== false,
          values.addNumber !== false,
        ),
      };
    case "token":
      return {
        text: randomToken(
          clamp(Math.floor(v("length", 32)), 8, 256),
          s("encoding", "hex"),
        ),
      };
    case "pin":
      return {
        text: Array.from(
          { length: clamp(Math.floor(v("count", 5)), 1, 100) },
          () =>
            Array.from(
              { length: clamp(Math.floor(v("length", 4)), 3, 12) },
              () => secureInt(10),
            ).join(""),
        ).join("\n"),
      };
    case "bulk-passwords":
      return {
        text: Array.from(
          { length: clamp(Math.floor(v("count", 10)), 1, 200) },
          () =>
            password(
              clamp(Math.floor(v("length", 20)), 8, 128),
              values.upper !== false,
              values.lower !== false,
              values.digits !== false,
              values.symbols !== false,
              values.ambiguous !== false,
            ),
        ).join("\n"),
        meta: `${clamp(Math.floor(v("count", 10)), 1, 200)} generated locally`,
      };
    case "wifi-password":
      return {
        text: password(
          clamp(Math.floor(v("length", 24)), 8, 63),
          true,
          true,
          true,
          false,
          true,
        ),
      };
    case "random-number":
    case "random-integer": {
      const min = Math.ceil(v("min", 1));
      const max = Math.floor(v("max", 100));
      if (max < min) throw new Error("Maximum must be greater than minimum.");
      const total = clamp(Math.floor(v("count", 5)), 1, 200);
      if (values.unique && max - min + 1 < total)
        throw new Error("Range is too small for that many unique values.");
      if (values.unique === false) {
        return {
          text: Array.from(
            { length: total },
            () => min + secureInt(max - min + 1),
          ).join("\n"),
        };
      }
      const results = new Set<number>();
      while (results.size < total) results.add(min + secureInt(max - min + 1));
      return { text: [...results].join("\n") };
    }
    case "random-decimal": {
      const min = v("min", 0);
      const max = v("max", 1);
      const places = clamp(Math.floor(v("places", 2)), 0, 10);
      return {
        text: Array.from({ length: count(100) }, () =>
          between(min, max).toFixed(places),
        ).join("\n"),
      };
    }
    case "dice": {
      const sides = Math.max(2, Math.floor(v("sides", 6)));
      const dice = clamp(Math.floor(v("count", 2)), 1, 20);
      const rolls = Array.from({ length: dice }, () => 1 + secureInt(sides));
      return {
        text: `🎲 ${rolls.join(" + ")}${dice > 1 ? ` = ${rolls.reduce((a, b) => a + b, 0)}` : ""}`,
      };
    }
    case "coin":
      return {
        text: Array.from({ length: count(100) }, () =>
          secureInt(2) ? "Heads" : "Tails",
        ).join("\n"),
      };
    case "lottery": {
      const total = clamp(Math.floor(v("count", 6)), 1, 10);
      const max = clamp(Math.floor(v("max", 49)), total, 100);
      const numbers = new Set<number>();
      while (numbers.size < total) numbers.add(1 + secureInt(max));
      return { text: [...numbers].sort((a, b) => a - b).join(" · ") };
    }
    case "random-color":
      return {
        text: Array.from(
          { length: count(50) },
          () =>
            `#${Array.from({ length: 3 }, () => secureInt(256).toString(16).padStart(2, "0")).join("")}`,
        ).join("\n"),
      };
    case "pick-name": {
      const items = list();
      if (!items.length) throw new Error("Add at least one item to your list.");
      const picks = clamp(Math.floor(v("count", 1)), 1, 20);
      if (picks > items.length && values.unique)
        throw new Error("Not enough items for that many unique picks.");
      const selected: string[] = [];
      const pool = [...items];
      while (selected.length < picks) {
        if (values.unique)
          selected.push(pool.splice(secureInt(pool.length), 1)[0]);
        else selected.push(pick(items));
      }
      return { text: selected.join("\n") };
    }
    case "team-picker": {
      const items = list();
      if (items.length < 2) throw new Error("Add at least two names.");
      const teams = clamp(Math.floor(v("teams", 2)), 2, 10);
      const shuffled = shuffle(items);
      const groups = Array.from({ length: teams }, () => [] as string[]);
      shuffled.forEach((item, index) => groups[index % teams].push(item));
      return {
        text: groups
          .map(
            (group, index) =>
              `Team ${index + 1}\n${group.map((item) => `• ${item}`).join("\n")}`,
          )
          .join("\n\n"),
      };
    }
    case "shuffle": {
      const items = list();
      if (items.length < 2) throw new Error("Add at least two items.");
      return { text: shuffle(items).join("\n") };
    }
    case "random-letter":
      return {
        text: Array.from({ length: count(200) }, () => {
          const letter = String.fromCharCode(97 + secureInt(26));
          return s("letterCase", "upper") === "lower"
            ? letter
            : s("letterCase") === "mixed" && secureInt(2)
              ? letter
              : letter.toUpperCase();
        }).join(""),
      };
    case "random-emoji":
      return {
        text: Array.from({ length: count(50) }, () => pick(EMOJIS)).join(" "),
      };
    case "random-date": {
      const start = new Date(`${s("start", "2020-01-01")}T12:00:00`).getTime();
      const end = new Date(`${s("end", "2030-12-31")}T12:00:00`).getTime();
      if (end < start) throw new Error("End date must be after start date.");
      return {
        text: Array.from({ length: count(50) }, () =>
          new Date(start + Math.random() * (end - start))
            .toISOString()
            .slice(0, 10),
        ).join("\n"),
      };
    }
    case "random-time":
      return {
        text: Array.from(
          { length: count(50) },
          () =>
            `${String(secureInt(24)).padStart(2, "0")}:${String(secureInt(60)).padStart(2, "0")}`,
        ).join("\n"),
      };
    case "card": {
      const suits = ["♠", "♥", "♦", "♣"];
      const ranks = [
        "A",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8",
        "9",
        "10",
        "J",
        "Q",
        "K",
      ];
      const deck = suits.flatMap((suit) =>
        ranks.map((rank) => `${rank}${suit}`),
      );
      const picks = clamp(Math.floor(v("count", 1)), 1, 52);
      return {
        text: (values.unique === false
          ? Array.from({ length: picks }, () => pick(deck))
          : shuffle(deck).slice(0, picks)
        ).join("\n"),
      };
    }
    case "yes-no":
      return {
        text: Array.from({ length: count(20) }, () =>
          pick(["Yes", "No", "Maybe"]),
        ).join("\n"),
      };
    default:
      throw new Error("This generator is not implemented yet.");
  }
}

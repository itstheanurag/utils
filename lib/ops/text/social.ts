import { titleCase } from "./casing";
import type { TextOperation } from "./types";

function alphanumeric(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

const CAPTION_OPENERS = [
  "Hot take:",
  "Small reminder:",
  "Here is the thing:",
  "Nobody talks about this enough:",
  "A quick story:",
  "Unpopular opinion:",
];

function generateHashtags(topic: string): string {
  const base = alphanumeric(topic);
  if (!base) throw new Error("Add a topic or keyword first.");
  const words = base.match(/[a-z0-9]+/g) ?? [base];
  const tags = new Set<string>([
    `#${base}`,
    "#" + words.join(""),
    ...words.map((word) => `#${word}`),
  ]);
  const suffixes = [
    "tips",
    "life",
    "daily",
    "inspo",
    "community",
    "love",
    "2026",
    "ideas",
    "creator",
    "business",
  ];
  suffixes.forEach((suffix) => tags.add(`#${base}${suffix}`));
  return [...tags].slice(0, 30).join(" ");
}

function socialCaption(topic: string, tone: string): string {
  const subject = topic.trim() || "this";
  const openers: Record<string, string> = {
    friendly: `A little note about ${subject}:`,
    bold: `Let’s talk about ${subject}.`,
    professional: `A quick insight on ${subject}:`,
    funny: `Me, thinking I understood ${subject}… anyway:`,
    minimal: `${subject}.`,
  };
  return `${openers[tone] ?? openers.friendly}\n\nThe best ideas rarely arrive fully formed. They start as a question, a draft, a conversation — and get better when shared.\n\nWhat would you add?\n\n#${alphanumeric(subject).slice(0, 24) || "create"} #ideas #learn`;
}

function usernameIdeas(input: string): string {
  const base = alphanumeric(input) || "creator";
  const patterns = [
    base,
    `${base}hq`,
    `the${base}`,
    `${base}studio`,
    `${base}co`,
    `hey${base}`,
    `${base}daily`,
    `${base}x`,
    `real${base}`,
    `${base}lab`,
    `${base}works`,
    `by${base}`,
  ];
  return [...new Set(patterns)].slice(0, 12).join("\n");
}

function emojiFor(text: string): string {
  const map: Array<[RegExp, string[]]> = [
    [/love|heart|date/i, ["❤️", "💘", "🥰"]],
    [/money|business|finance/i, ["💸", "📈", "💰"]],
    [/food|recipe|eat/i, ["🍜", "🥑", "👨‍🍳"]],
    [/travel|trip|world/i, ["✈️", "🌍", "🧳"]],
    [/fitness|gym|workout/i, ["💪", "🏃", "🔥"]],
    [/tech|code|build/i, ["💻", "⚡", "🛠️"]],
    [/design|art|creative/i, ["🎨", "✨", "🖌️"]],
    [/nature|plant|garden/i, ["🌿", "🌱", "🌞"]],
    [/music|audio/i, ["🎧", "🎵", "🔊"]],
    [/book|read|write/i, ["📚", "✍️", "📝"]],
  ];
  for (const [pattern, emojis] of map)
    if (pattern.test(text)) return emojis.join(" ");
  return "✨ 🙌 🔥";
}

function linkedinHeadlines(input: string): string {
  const role = input.trim() || "product designer";
  const title = titleCase(role);
  return [
    `${title} turning complex problems into simple, useful products`,
    `${title} | research, craft and shipped work`,
    `Helping teams ship better ${role} — one clear decision at a time`,
    `${title} focused on clarity, craft and measurable outcomes`,
    `I make ${role} feel effortless for the people who use it`,
    `${title} · accessible experiences that hold up in the real world`,
    `From first idea to launch: ${title} with a bias for shipping`,
    `${title} who cares about the details and the outcome`,
    `Making ${role} clearer, faster and easier to maintain`,
    `${title} — strategy, collaboration and thoughtful execution`,
  ].join("\n");
}

function youtubeTitles(input: string): string {
  const topic = input.trim() || "your topic";
  const title = titleCase(topic);
  return [
    `${title}: The Complete Beginner's Guide`,
    `I Tried ${title} for 30 Days — Here's What Happened`,
    `${title} in 10 Minutes`,
    `5 ${title} Mistakes Everyone Makes`,
    `The Truth About ${title}`,
    `How to Get Started With ${title}`,
    `${title} — What Nobody Tells You`,
    `The Fastest Way to Learn ${title}`,
    `${title} Explained Simply`,
    `Stop Doing This With ${title}`,
  ].join("\n");
}

function youtubeDescription(input: string): string {
  const topic = input.trim() || "your topic";
  const title = titleCase(topic);
  return `${title} — a practical walkthrough.\n\nIn this video we cover the essentials, the common mistakes and a simple process you can follow.\n\nChapters\n00:00 Intro\n00:45 Why ${topic} matters\n02:10 Getting started\n05:30 A practical example\n08:15 Common mistakes\n10:00 Next steps\n\nResources\n- Add your links here\n- Add your tools here\n\n#${alphanumeric(topic).split(/\s+/).filter(Boolean).slice(0, 3).join(" #") || "tutorial"}`;
}

function pinterestDescriptions(input: string): string {
  const topic = input.trim() || "your idea";
  const title = titleCase(topic);
  return [
    `${title}: a simple idea worth saving. Save this pin for later and follow for more practical inspiration.`,
    `Looking for ${topic} ideas? This pin breaks it down into a clear, easy-to-try starting point.`,
    `${title} made simple. Pin it now, come back when you are ready to make it.`,
    `A useful ${topic} reference — clear steps, fewer decisions and a result you can actually finish.`,
    `Save this ${topic} guide for your next project. Practical, approachable and easy to share.`,
  ].join("\n\n");
}

function redditTitles(input: string): string {
  const topic = input.trim() || "your topic";
  const title = titleCase(topic);
  return [
    `${title}: what actually worked for me`,
    `I spent a month learning ${title} — here is what surprised me`,
    `A practical guide to ${title} for beginners`,
    `What do you wish you knew before starting ${title}?`,
    `${title}: common mistakes and how to avoid them`,
    `Honest thoughts on ${title} after trying it`,
    `Looking for advice on ${title} — where should I start?`,
    `The ${title} checklist I wish I had earlier`,
    `Is ${title} worth it? My experience so far`,
    `A few lessons from ${title} that changed my approach`,
  ].join("\n");
}

const handleLinkedinFormat: TextOperation = ({ text }) => {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) =>
      /^[-•*]/.test(line) ? line : line.replace(/\.\s+/g, ".\n\n"),
    )
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n");
};

const handleUsername: TextOperation = ({ text }) => {
  return usernameIdeas(text);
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
  l: "ʅ",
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
  "0": "0",
  "1": "Ɩ",
  "2": "ᄅ",
  "3": "Ɛ",
  "4": "ㄣ",
  "5": "ϛ",
  "6": "9",
  "7": "ㄥ",
  "8": "8",
  "9": "6",
  ".": "˙",
  ",": "'",
  "'": ",",
  '"': "„",
  "?": "¿",
  "!": "¡",
  "(": ")",
  ")": "(",
  "[": "]",
  "]": "[",
  "{": "}",
  "}": "{",
  "<": ">",
  ">": "<",
  "&": "⅋",
  _: "‾",
  ";": "؛",
  "‿": "⁀",
};

function upsideDown(text: string): string {
  return Array.from(text)
    .map((character) => UPSIDE_DOWN[character] ?? character)
    .reverse()
    .join("");
}

function formatCaption(
  text: string,
  options: { style?: unknown; emoji?: unknown; hashtags?: unknown },
): string {
  const clean = text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (!clean) return "";

  const style = String(options.style ?? "hook");
  const sentences = clean
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
  let body = clean;

  if (style === "hook" && sentences.length > 1) {
    body = `${sentences[0]}\n\n${sentences.slice(1).join(" ")}`;
  } else if (style === "list") {
    const items = clean
      .split(/\n+|(?<=[.!?])\s+/)
      .map((item) => item.trim())
      .filter(Boolean);
    body = items.map((item) => `• ${item}`).join("\n");
  }

  const tags = String(options.hashtags ?? "")
    .split(/[\s,]+/)
    .map((tag) => tag.replace(/^#+/, "").replace(/[^\p{L}\p{N}_]/gu, ""))
    .filter(Boolean)
    .slice(0, 12)
    .map((tag) => `#${tag}`);

  const closing = Boolean(options.emoji) ? "\n\n👉 Save this for later." : "";
  const tagLine = tags.length ? `\n\n${tags.join(" ")}` : "";
  return `${body}${closing}${tagLine}`;
}

export const socialOperations = {
  "limit-instagram": ({ text }) => {
    return `Characters: ${text.length} / 2,200\nRemaining: ${Math.max(0, 2200 - text.length)}\nCaption length: ${text.length <= 125 ? "Mostly visible before “more”." : "Truncated after ~125 characters in feed."}\nHashtags: ${(text.match(/#[\p{L}\p{N}_]+/gu) ?? []).length}`;
  },
  "limit-twitter": ({ text }) => {
    return `Characters: ${text.length} / 280\nRemaining: ${Math.max(0, 280 - text.length)}\n${text.length > 280 ? "Over the limit. Consider splitting into a thread." : "Fits in a single post."}`;
  },
  "limit-linkedin": ({ text }) => {
    return `Characters: ${text.length} / 3,000\nRemaining: ${Math.max(0, 3000 - text.length)}\nVisible before “see more”: ~210 characters.`;
  },
  "limit-tiktok": ({ text }) => {
    return `Characters: ${text.length} / 2,200\nRemaining: ${Math.max(0, 2200 - text.length)}\nHashtags: ${(text.match(/#[\p{L}\p{N}_]+/gu) ?? []).length}`;
  },
  "limit-youtube": ({ text }) => {
    return `Characters: ${text.length} / 5,000\nRemaining: ${Math.max(0, 5000 - text.length)}\nFirst 157 characters appear in search snippets.`;
  },
  "limit-facebook": ({ text }) => {
    return `Characters: ${text.length}\nVisual truncation: ~${text.length > 477 ? "477+ characters — use “see more” deliberately." : "likely fully visible."}\nLinks detected: ${(text.match(/https?:\/\//g) ?? []).length}`;
  },
  "limit-threads": ({ text }) => {
    return `Characters: ${text.length} / 500\nRemaining: ${Math.max(0, 500 - text.length)}\n${text.length > 500 ? "Over the limit. Consider splitting into a thread." : "Fits in a single Threads post."}`;
  },
  "linkedin-headline": ({ text }) => {
    return linkedinHeadlines(text);
  },
  "youtube-title": ({ text }) => {
    return youtubeTitles(text);
  },
  "youtube-description": ({ text }) => {
    return youtubeDescription(text);
  },
  "pinterest-description": ({ text }) => {
    return pinterestDescriptions(text);
  },
  "reddit-title": ({ text }) => {
    return redditTitles(text);
  },
  hashtags: ({ text }) => {
    return generateHashtags(text);
  },
  "hashtag-sets": ({ text }) => {
    return generateHashtags(text);
  },
  bio: ({ text }) => {
    const subject = text.trim() || "creator";
    return [
      `${subject} • building useful things • sharing the process`,
      `Writing about ${subject}. Learning in public.`,
      `${subject} enthusiast. Occasional opinions. Always curious.`,
      `Helping people get better at ${subject} — one post at a time.`,
      `Less noise, more ${subject}.`,
    ].join("\n");
  },
  caption: ({ text, options }) => {
    return socialCaption(text, String(options.tone ?? "friendly"));
  },
  "youtube-tags": ({ text }) => {
    const base = text.trim() || "video topic";
    const words = alphanumeric(base).split(/\s+/).filter(Boolean);
    return [
      base,
      `${base} tutorial`,
      `${base} tips`,
      `how to ${base}`,
      `${base} 2026`,
      `${base} guide`,
      ...words,
      `${base} explained`,
      `best ${base}`,
    ]
      .map((tag) => tag.trim())
      .filter(Boolean)
      .join(", ");
  },
  thread: ({ text }) => {
    const max = 270;
    const words = text.split(/\s+/).filter(Boolean);
    const posts: string[] = [];
    let current = "";
    for (const word of words) {
      if ((current + " " + word).trim().length > max) {
        posts.push(current.trim());
        current = word;
      } else current = `${current} ${word}`.trim();
    }
    if (current) posts.push(current.trim());
    return posts
      .map((post, index) => `${index + 1}/${posts.length} ${post}`)
      .join("\n\n");
  },
  "linkedin-format": handleLinkedinFormat,
  "post-format": handleLinkedinFormat,
  "line-break": ({ text }) => {
    return text.replace(/\n/g, "\n\u200b").replace(/\. /g, ".\n");
  },
  "tiktok-caption": ({ text }) => {
    return `${text.trim() || "POV"} — wait for it 👀\n\n${socialCaption(text, "funny")}\n\n#fyp #foryou #creator`;
  },
  username: handleUsername,
  handle: handleUsername,
  "post-ideas": ({ text }) => {
    return [
      `Myth vs. reality: the most common misconception about ${text || "your niche"}.`,
      `A behind-the-scenes look at one small decision that made a difference.`,
      `3 tools I use every week (and what I use each one for).`,
      `What I would do differently if I started ${text || "this"} again.`,
      `A quick before/after with the lesson attached.`,
      `Answer the question clients ask most often.`,
      `Share a mistake and the rule you now follow.`,
    ].join("\n");
  },
  "emoji-adder": ({ text }) => {
    return `${emojiFor(text)} ${text} ${emojiFor(text)}`
      .replace(/\s+/g, " ")
      .trim();
  },
  "upside-down": ({ text }) => {
    return upsideDown(text);
  },
  "caption-format": ({ text, options }) => {
    return formatCaption(text, options);
  },
  "social-clean": ({ text }) => {
    return text
      .replace(/[\u200b-\u200d\ufeff]/g, "")
      .replace(/https?:\/\/\S+\?utm_[^\s]+/g, (url) =>
        url.replace(/[?&]utm_[^&\s]+/g, ""),
      )
      .replace(/[ \t]+/g, " ")
      .trim();
  },
} satisfies Record<string, TextOperation>;

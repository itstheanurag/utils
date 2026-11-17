import type { TextOperation } from "./types";

const tokenPattern = /[a-z0-9]+/gi;

function readability(input: string): {
  ease: number;
  grade: number;
  words: number;
  sentences: number;
  syllables: number;
  label: string;
} {
  const words = input.match(/\b[\w'’-]+\b/g) ?? [];
  const sentences = input
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const syllables = words.reduce(
    (sum, word) =>
      sum +
      Math.max(
        1,
        (word.toLowerCase().match(/[aeiouy]+/g) ?? []).length -
          (/[^aeiou]e$/.test(word.toLowerCase()) ? 1 : 0),
      ),
    0,
  );
  const wordCount = Math.max(words.length, 1);
  const sentenceCount = Math.max(sentences.length, 1);
  const ease = Math.max(
    0,
    Math.min(
      100,
      206.835 -
        1.015 * (wordCount / sentenceCount) -
        84.6 * (syllables / wordCount),
    ),
  );
  const grade = Math.max(
    0,
    0.39 * (wordCount / sentenceCount) + 11.8 * (syllables / wordCount) - 15.59,
  );
  const label =
    ease >= 80
      ? "Very easy"
      : ease >= 60
        ? "Plain English"
        : ease >= 45
          ? "Fairly difficult"
          : ease >= 30
            ? "Difficult"
            : "Very difficult";
  return {
    ease: Math.round(ease * 10) / 10,
    grade: Math.round(grade * 10) / 10,
    words: words.length,
    sentences: sentences.length,
    syllables,
    label,
  };
}

export const STOPWORDS = new Set(
  "the a an and or but if then than that this these those is are was were be been being to of in on at for from with by as it its into about over after before under above you your we our they their i me my he she his her them can could would should will just not no so very more most much many also only".split(
    " ",
  ),
);

function keywordStats(
  input: string,
  limit = 15,
): Array<{ word: string; count: number; density: number }> {
  const words = (
    input.toLowerCase().match(/[a-z][a-z0-9'-]{2,}/g) ?? []
  ).filter((word) => !STOPWORDS.has(word));
  const total = Math.max(1, (input.match(/\b[\w'-]+\b/g) ?? []).length);
  const freq = new Map<string, number>();
  for (const word of words) freq.set(word, (freq.get(word) ?? 0) + 1);
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => ({
      word,
      count,
      density: Math.round((count / total) * 10000) / 100,
    }));
}

function keywordPhrases(input: string, limit = 12): string[] {
  const words = input.toLowerCase().match(/[a-z][a-z0-9'-]{2,}/g) ?? [];
  const freq = new Map<string, number>();
  for (let i = 0; i < words.length - 1; i++) {
    if (STOPWORDS.has(words[i]) || STOPWORDS.has(words[i + 1])) continue;
    const phrase = `${words[i]} ${words[i + 1]}`;
    freq.set(phrase, (freq.get(phrase) ?? 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([phrase]) => phrase);
}

export const statisticsOperations = {
  "word-count": ({ text }) => {
    const words = text.match(/\b[\w'’-]+\b/g) ?? [];
    const sentences = text.split(/[.!?]+/).filter((part) => part.trim()).length;
    const paragraphs = text
      .split(/\n\s*\n/)
      .filter((part) => part.trim()).length;
    return `Words: ${words.length}\nCharacters: ${text.length}\nCharacters (no spaces): ${text.replace(/\s/g, "").length}\nSentences: ${sentences}\nParagraphs: ${paragraphs}\nLines: ${text ? text.split(/\r?\n/).length : 0}\nReading time: ~${Math.max(1, Math.round(words.length / 220))} min`;
  },
  "char-count": ({ text }) => {
    const words = text.match(/\b[\w'’-]+\b/g) ?? [];
    return `Characters: ${text.length}\nCharacters (no spaces): ${text.replace(/\s/g, "").length}\nWords: ${words.length}\nLines: ${text ? text.split(/\r?\n/).length : 0}\nBytes (UTF-8): ${new TextEncoder().encode(text).length}`;
  },
  "reading-time": ({ text }) => {
    const words = (text.match(/\b[\w'’-]+\b/g) ?? []).length;
    return `Words: ${words}\nReading time: ${Math.max(1, Math.round(words / 220))} min\nSpeaking time: ${Math.max(1, Math.round(words / 140))} min\nAt 300 wpm: ${Math.max(1, Math.round(words / 300))} min`;
  },
  frequency: ({ text }) => {
    return keywordStats(text, 30)
      .map((item) => `${item.word}: ${item.count} (${item.density}%)`)
      .join("\n");
  },
  readability: ({ text }) => {
    const result = readability(text);
    return `Flesch Reading Ease: ${result.ease} (${result.label})\nFlesch-Kincaid Grade: ${result.grade}\nWords: ${result.words}\nSentences: ${result.sentences}\nSyllables: ${result.syllables}\n\nWhat this means: ${result.label === "Very easy" || result.label === "Plain English" ? "This is comfortable for a broad audience." : "Consider shorter sentences and simpler words for a broader audience."}`;
  },
  "keyword-density": ({ text }) => {
    const stats = keywordStats(text, 20);
    const total = (text.match(/\b[\w'-]+\b/g) ?? []).length;
    return `Total words: ${total}\n\n${stats.map((item) => `${item.word}\t${item.count}\t${item.density}%`).join("\n")}`;
  },
  "keyword-extract": ({ text }) => {
    return [
      ...keywordStats(text, 12).map((item) => item.word),
      ...keywordPhrases(text, 8),
    ].join("\n");
  },
  "seo-word-count": ({ text }) => {
    const words = (text.match(/\b[\w'’-]+\b/g) ?? []).length;
    return `Words: ${words}\nCharacters: ${text.length}\n\nSEO guidance:\n• Short update: 300–600 words\n• Standard article: 800–1,200 words\n• In-depth guide: 1,500–2,500+ words\n\nLength is a signal, not a rule. Match search intent first.`;
  },
} satisfies Record<string, TextOperation>;

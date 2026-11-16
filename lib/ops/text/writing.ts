import { STOPWORDS } from "./statistics";
import { titleCase } from "./casing";
import type { TextOperation } from "./types";

function summarize(input: string, count = 5): string {
  const sentences = input
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 20);
  if (sentences.length <= count) return sentences.join(" ");
  const freq = new Map<string, number>();
  for (const word of input.toLowerCase().match(/[a-z0-9']{3,}/g) ?? []) {
    if (!STOPWORDS.has(word)) freq.set(word, (freq.get(word) ?? 0) + 1);
  }
  const scores = sentences.map((sentence, index) => {
    const words = sentence.toLowerCase().match(/[a-z0-9']{3,}/g) ?? [];
    if (!words.length) return { sentence, index, score: 0 };
    const score =
      words.reduce((sum, word) => sum + (freq.get(word) ?? 0), 0) /
      Math.sqrt(words.length);
    return { sentence, index, score };
  });
  return scores
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.sentence)
    .join(" ");
}

function toneAnalysis(input: string): string {
  const counts = {
    positive: (
      input.match(
        /\b(good|great|excellent|love|happy|success|growth|win|best|help|improve|delight)\b/gi,
      ) ?? []
    ).length,
    negative: (
      input.match(
        /\b(bad|poor|hate|sad|fail|problem|risk|angry|difficult|wrong|loss)\b/gi,
      ) ?? []
    ).length,
    formal: (
      input.match(
        /\b(therefore|furthermore|regarding|hereby|pursuant|accordingly)\b/gi,
      ) ?? []
    ).length,
  };
  const dominant =
    counts.positive > counts.negative
      ? "Positive"
      : counts.negative > counts.positive
        ? "Negative"
        : "Neutral";
  return `${dominant} tone\n\nPositive signals: ${counts.positive}\nNegative signals: ${counts.negative}\nFormal signals: ${counts.formal}\n\nWriting tip: ${dominant === "Neutral" ? "Add a clear stance or specific detail to give the text more colour." : "Match the tone to your audience and keep claims concrete."}`;
}

function generateOutline(topic: string): string {
  const subject = topic.trim() || "your topic";
  return `# ${subject}\n\n## 1. Why this matters\n- Context and current landscape\n- The specific problem\n\n## 2. What most people get wrong\n- Common assumptions\n- What the evidence says\n\n## 3. A practical framework\n- Step one\n- Step two\n- Step three\n\n## 4. Examples in the wild\n- Short case study\n- What to copy\n\n## 5. Key takeaways\n- Three things to remember\n\n## 6. Further reading\n- Books, articles and tools`;
}

function generateHeadlines(topic: string): string {
  const subject = topic.trim() || "your idea";
  return [
    `The Practical Guide to ${titleCase(subject)}`,
    `${titleCase(subject)}: What Actually Works`,
    `How to Get Better at ${titleCase(subject)}`,
    `${titleCase(subject)} Without the Busywork`,
    `A Simpler Way to Think About ${titleCase(subject)}`,
    `${titleCase(subject)}, Explained in 5 Minutes`,
    `Why Most ${titleCase(subject)} Advice Falls Short`,
  ].join("\n");
}

export const writingOperations = {
  summarize: ({ text, count }) => {
    return summarize(text, count);
  },
  shorten: ({ text, count }) => {
    const summary = summarize(text, Math.max(3, count));
    return (
      summary ||
      text
        .replace(/\b(very|really|actually|basically|just|quite)\b\s*/gi, "")
        .replace(/\s+/g, " ")
        .trim()
    );
  },
  expand: ({ text }) => {
    return `${text.trim()}\n\n${text.trim() ? "To build on that: " : ""}The details matter here. A useful next step is to make the idea concrete, test it with a real audience, and refine based on what you learn. This keeps the work grounded while leaving room to improve.`;
  },
  grammar: ({ text }) => {
    let output = text
      .replace(/\s+([,.!?;:])/g, "$1")
      .replace(/([,.!?;:])(?=[^\s\n])/g, "$1 ")
      .replace(/[ \t]{2,}/g, " ");
    output = output.replace(
      /(^|[.!?]\s+|\n\s*)([a-z])/g,
      (_, prefix: string, letter: string) => `${prefix}${letter.toUpperCase()}`,
    );
    output = output.replace(/\bi\b/g, "I");
    return output.trim();
  },
  headlines: ({ text }) => {
    return generateHeadlines(text);
  },
  "outline-gen": ({ text }) => {
    return generateOutline(text);
  },
  "blog-intro": ({ text }) => {
    const topic = text.trim() || "this topic";
    return `Most advice about ${topic} starts in the same place: with a list of tactics. The problem is that tactics only work when the underlying idea is clear.\n\nThis piece takes a different route. We will look at why ${topic} feels harder than it should, what a better mental model looks like, and the small decisions that make progress stick. No hacks, no 47-step checklist — just a practical way to think about the work.`;
  },
  rewrite: ({ text }) => {
    return text
      .replace(/\bimportant\b/gi, "essential")
      .replace(/\buse\b/gi, "apply")
      .replace(/\bhelp\b/gi, "support")
      .replace(/\bshow\b/gi, "demonstrate")
      .replace(/\bstart\b/gi, "begin")
      .replace(/\bbig\b/gi, "significant")
      .replace(/\bgood\b/gi, "strong");
  },
  "email-rewrite": ({ text }) => {
    return `Subject: A quick follow-up\n\nHi there,\n\n${text.trim()}\n\nI wanted to keep this brief and make the next step clear. If it works for you, reply with a time that suits and I will send an invite.\n\nBest,\nYour Name`;
  },
  "product-desc": ({ text }) => {
    return `${text.trim() || "This product"} is designed for people who want less friction and more control. It handles the essentials well, stays out of the way when you are focused, and is built to fit into an existing routine from day one.\n\nKey benefits:\n• Clear, considered design\n• Fast setup with no unnecessary steps\n• Works locally, with no account required`;
  },
  "resume-bullets": ({ text }) => {
    return text
      .split(/\r?\n/)
      .filter(Boolean)
      .map(
        (line) =>
          `• ${line.replace(/^[-•*]\s*/, "").replace(/^(responsible for|helped with|worked on)\s*/i, "Delivered ")} , improving quality and speed.`,
      )
      .join("\n");
  },
  "story-idea": ({}) => {
    return `Premise: A ${["quiet archivist", "night-shift radio host", "street photographer", "small-town mechanic", "retired cartographer"][Math.floor(Math.random() * 5)]} discovers ${["a letter addressed to them from 30 years in the future", "a map of a city that does not exist", "a recording of a conversation that has not happened yet", "a key that opens every door except their own", "a photograph with today's date and tomorrow's weather"][Math.floor(Math.random() * 5)]}.\n\nConflict: Solving the mystery would mean giving up the one certainty they have built their life around.\n\nCharacter seed: They are careful, observant and privately convinced they have already missed their chance.`;
  },
  "essay-outline": ({ text }) => {
    return `Thesis: ${text.trim() || "Your central argument."}\n\nI. Introduction\n   A. Hook and context\n   B. Why the question matters\n   C. Thesis statement\n\nII. First supporting argument\n   A. Evidence\n   B. Analysis\n   C. Connection to thesis\n\nIII. Counterargument\n   A. The strongest objection\n   B. Where it is right\n   C. Why the thesis still holds\n\nIV. Second supporting argument\n   A. Evidence\n   B. Implications\n\nV. Conclusion\n   A. Restate the argument in fresh language\n   B. Close with the larger stakes`;
  },
  "readability-improve": ({ text }) => {
    return text
      .replace(/([^.!?]{35,}?),\s+(and|but|so|which|while)\s+/gi, "$1. $2 ")
      .replace(
        /\b(utilize|leverage|facilitate|commence|terminate)\b/gi,
        (word) =>
          ({
            utilize: "use",
            leverage: "use",
            facilitate: "help",
            commence: "start",
            terminate: "end",
          })[word.toLowerCase()] ?? word,
      )
      .replace(/\s+/g, " ")
      .trim();
  },
  conclusion: ({ text }) => {
    return `In short, ${text.trim().replace(/[.!?]$/, "") || "the idea is worth taking seriously"}. The strongest case is not that it is simple, but that it is useful: it gives people a clearer way to decide what to do next.\n\nThat is the test worth applying. Not whether the idea sounds impressive, but whether it changes the quality of the next decision.`;
  },
  tone: ({ text }) => {
    return toneAnalysis(text);
  },
  outline: ({ text }) => {
    const headings = text
      .split(/\r?\n/)
      .filter((line) => /^#{1,6}\s+/.test(line));
    if (!headings.length) {
      return text
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .map((line, index) => `${index + 1}. ${line.trim()}`)
        .join("\n");
    }
    return headings
      .map((line) => {
        const match = line.match(/^(#{1,6})\s+(.*)$/);
        if (!match) return line;
        return `${"  ".repeat(match[1].length - 1)}${match[1].length <= 2 ? "■" : "•"} ${match[2]}`;
      })
      .join("\n");
  },
} satisfies Record<string, TextOperation>;

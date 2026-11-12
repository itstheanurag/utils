export type Source = {
  label: string;
  url: string;
};

export type Competitor = {
  slug: string;
  name: string;
  url: string;
  categorySlugs: string[];
  pricing: "free" | "freemium" | "paid";
  freeTier: string;
  accountRequired: boolean;
  uploadsFiles: boolean;
  batch: boolean;
  api: boolean;
  strengths: string[];
  limitations: string[];
  sources: Source[];
  lastVerified: string;
};

export type FormatComparison = {
  slug: string;
  a: { name: string; summary: string };
  b: { name: string; summary: string };
  verdict: string;
  intro: string;
  rows: { label: string; a: string; b: string }[];
  chooseA: string[];
  chooseB: string[];
  technical: { heading: string; body: string }[];
  gotchas: string[];
  steps: string[];
  toolSlugs: string[];
  faqs: { question: string; answer: string }[];
  related: string[];
  reviewed: string;
};

export type AlternativeEntry = {
  name: string;
  href: string;
  ours?: boolean;
  bestFor: string;
  pricing: string;
  pros: string[];
  cons: string[];
};

export type AlternativePage = {
  slug: string;
  competitor: Competitor;
  intro: string;
  quickPicks: { label: string; pick: string }[];
  alternatives: AlternativeEntry[];
  matrix: { feature: string; values: (string | boolean)[] }[];
  evaluation: string;
  faqs: { question: string; answer: string }[];
  bottomLine: string;
  related: string[];
  reviewed: string;
};

export type BestItem = {
  name: string;
  href: string;
  ours?: boolean;
  bestFor: string;
  pricing: string;
  pros: string[];
  cons: string[];
  verdict: string;
};

export type BestPage = {
  slug: string;
  title: string;
  intro: string;
  rubric: { criterion: string; weight: string }[];
  items: BestItem[];
  tested: string;
  faqs: { question: string; answer: string }[];
  bottomLine: string;
  related: string[];
  reviewed: string;
};

export const MIN_ALTERNATIVES = 5;
export const MIN_BEST_ITEMS = 6;

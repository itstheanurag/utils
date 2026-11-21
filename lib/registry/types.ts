export type ToolUI =
  | "text"
  | "image"
  | "pdf"
  | "audio"
  | "video"
  | "data"
  | "subtitle"
  | "color"
  | "calc"
  | "generator"
  | "qr"
  | "mockup"
  | "files"
  | "special";

export type ToolCategory = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  accent: string;
};

export type Tool = {
  slug: string;
  name: string;
  description: string;
  category: string;
  ui: ToolUI;
  op: string;
  accept?: string;
  multiple?: boolean;
  badge?: "popular" | "new";
  keywords: string[];
};

export type Extras = {
  accept?: string;
  multiple?: boolean;
  badge?: "popular" | "new";
  keywords?: string[];
};

export type Row = [
  slug: string,
  name: string,
  desc: string,
  ui: ToolUI,
  op: string,
  extras?: Extras,
];

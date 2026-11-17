import type { Field } from "../forms";

const color = (key: string, label: string, defaultValue: string): Field => ({
  key,
  label,
  type: "color",
  defaultValue,
});

const range = (
  key: string,
  label: string,
  defaultValue: number,
  min = 0,
  max = 1,
  step = 0.05,
): Field => ({ key, label, type: "range", defaultValue, min, max, step });

const text = (
  key: string,
  label: string,
  defaultValue = "",
  extra: Partial<Field> = {},
): Field => ({ key, label, type: "text", defaultValue, ...extra });

const area = (
  key: string,
  label: string,
  defaultValue = "",
  extra: Partial<Field> = {},
): Field => ({ key, label, type: "textarea", defaultValue, ...extra });

const check = (key: string, label: string, defaultValue = false): Field => ({
  key,
  label,
  type: "checkbox",
  defaultValue,
});

const scene = [
  color("background", "Scene colour", "#e9e4d6"),
  color("background2", "Scene gradient", "#cfc8b8"),
  range("shadow", "Ambient shadow", 0.5),
];

const social = [
  ...scene,
  text("name", "Display name", "Alex Morgan"),
  text("handle", "Handle", "@alexmakes"),
  area(
    "caption",
    "Caption",
    "A small tool with a very specific job. Made locally, used everywhere.",
  ),
  check("verified", "Verified badge", true),
];

const print = [
  ...scene,
  text("brand", "Brand / caption", "UTILS"),
  range("grain", "Texture", 0.25),
];

export const mockupFields: Record<string, Field[]> = {
  browser: [
    ...scene,
    {
      key: "frame",
      label: "Frame style",
      type: "select",
      defaultValue: "macos",
      options: [
        { value: "macos", label: "macOS — traffic lights" },
        { value: "windows", label: "Windows — tab strip" },
        { value: "chrome", label: "Chrome — compact tab" },
        { value: "minimal", label: "Minimal — thin bar" },
        { value: "none", label: "No frame — screenshot only" },
      ],
    },
    text("url", "Address bar", "utils.sbs"),
    text("tab", "Tab title", "utils.sbs"),
    color("chrome", "Frame colour", "#f5f3ec"),
  ],
  laptop: [
    ...scene,
    {
      key: "style",
      label: "Laptop style",
      type: "select",
      defaultValue: "macbook",
      options: [
        { value: "macbook", label: "MacBook — silver aluminium" },
        { value: "windows", label: "Windows — graphite" },
      ],
    },
    color("device", "Device finish", "#d8dad6"),
  ],
  phone: [
    ...scene,
    {
      key: "model",
      label: "Phone style",
      type: "select",
      defaultValue: "iphone",
      options: [
        { value: "iphone", label: "iPhone — Dynamic Island" },
        { value: "android", label: "Android — punch hole" },
      ],
    },
    check("statusBar", "Show status bar", false),
    color("device", "Device finish", "#171812"),
    text("time", "Status bar time", "9:41"),
  ],
  tablet: [
    ...scene,
    {
      key: "orientation",
      label: "Orientation",
      type: "select",
      defaultValue: "portrait",
      options: [
        { value: "portrait", label: "Portrait" },
        { value: "landscape", label: "Landscape" },
      ],
    },
    check("notch", "Camera notch", false),
    check("homeIndicator", "Home indicator", true),
    color("device", "Device finish", "#20211c"),
  ],
  monitor: [
    ...scene,
    {
      key: "stand",
      label: "Stand",
      type: "select",
      defaultValue: "desk",
      options: [
        { value: "desk", label: "Desk stand" },
        { value: "floating", label: "Floating screen" },
      ],
    },
    color("device", "Device finish", "#20211c"),
  ],
  "dual-monitor": [
    ...scene,
    {
      key: "stand",
      label: "Stands",
      type: "select",
      defaultValue: "desk",
      options: [
        { value: "desk", label: "Desk stands" },
        { value: "floating", label: "Floating screens" },
      ],
    },
    color("device", "Device finish", "#20211c"),
  ],
  instagram: [...social],
  story: [...social],
  x: [...social],
  linkedin: [...social],
  youtube: [
    ...scene,
    text("title", "Thumbnail title", "The quiet case for local tools"),
    text("badge", "Badge", "NEW"),
    range("imageDarkness", "Image shade", 0.32),
  ],
  "app-store": [
    ...scene,
    text("headline", "Headline", "Small tools. Big focus."),
    text("subhead", "Subhead", "A quieter way to get things done."),
  ],
  "play-store": [
    ...scene,
    text("headline", "Headline", "Everything in one tab."),
    text("subhead", "Subhead", "600 local tools, none of the uploads."),
  ],
  poster: [...print, text("caption", "Caption", "Local tools / 2026")],
  "business-card": [
    ...print,
    text("name", "Name", "Alex Morgan"),
    text("role", "Role", "Product Designer"),
    text("contact", "Contact", "alex@example.com"),
  ],
  tshirt: [
    ...scene,
    color("shirt", "Shirt colour", "#f1ede2"),
    range("grain", "Fabric texture", 0.3),
  ],
  tote: [
    ...scene,
    color("bag", "Bag colour", "#ede5d3"),
    range("grain", "Fabric texture", 0.25),
  ],
  book: [
    ...scene,
    color("cover", "Cover colour", "#14150f"),
    text("title", "Book title", "UTILS"),
    text("author", "Author", "Alex Morgan"),
  ],
  box: [
    ...scene,
    color("box", "Box colour", "#d9c8ff"),
    text("brand", "Brand", "UTILS"),
    text("caption", "Product", "The browser toolbox"),
  ],
  billboard: [
    ...scene,
    text("caption", "Campaign line", "EVERY TOOL. ONE TAB."),
    text("url", "URL", "utils.sbs"),
  ],
};

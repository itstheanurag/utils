import QRCode from "qrcode";
import JsBarcode from "jsbarcode";
import type { Field } from "./forms";

type Values = Record<string, string | number | boolean | undefined>;
export type QrOutput = {
  text: string;
  dataUrl?: string;
  meta?: string;
  payload?: string;
};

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
const num = (
  key: string,
  label: string,
  defaultValue: number,
  extra: Partial<Field> = {},
): Field => ({ key, label, type: "number", defaultValue, ...extra });
const check = (key: string, label: string, defaultValue = false): Field => ({
  key,
  label,
  type: "checkbox",
  defaultValue,
});

const appearance: Field[] = [
  num("size", "Size", 512, { min: 128, max: 2048, suffix: "px" }),
  { key: "fg", label: "Foreground", type: "color", defaultValue: "#12130f" },
  { key: "bg", label: "Background", type: "color", defaultValue: "#ffffff" },
  {
    key: "level",
    label: "Error correction",
    type: "select",
    defaultValue: "M",
    options: [
      { value: "L", label: "Low" },
      { value: "M", label: "Medium" },
      { value: "Q", label: "Quartile" },
      { value: "H", label: "High" },
    ],
  },
];

export const qrFields: Record<string, Field[]> = {
  qr: [
    area("content", "Text or URL", "https://example.com", { full: true }),
    ...appearance,
  ],
  url: [
    text("url", "Website URL", "https://example.com", { full: true }),
    ...appearance,
  ],
  wifi: [
    text("ssid", "Network name (SSID)", "My Network"),
    text("password", "Password", "supersecret123"),
    {
      key: "security",
      label: "Security",
      type: "select",
      defaultValue: "WPA",
      options: [
        { value: "WPA", label: "WPA/WPA2/WPA3" },
        { value: "WEP", label: "WEP" },
        { value: "nopass", label: "Open network" },
      ],
    },
    check("hidden", "Hidden network"),
    ...appearance,
  ],
  vcard: [
    text("name", "Full name", "Alex Morgan"),
    text("phone", "Phone", "+1 555 0100"),
    text("email", "Email", "alex@example.com"),
    text("org", "Company", "Studio North"),
    text("title", "Job title", "Product Designer"),
    text("site", "Website", "https://example.com", { full: true }),
    ...appearance,
  ],
  email: [
    text("to", "To", "hello@example.com"),
    text("subject", "Subject", "Hello there"),
    area("body", "Message", "I would love to connect.", { full: true }),
    ...appearance,
  ],
  sms: [
    text("phone", "Phone", "+15550100"),
    area("message", "Message", "Hello from utils", { full: true }),
    ...appearance,
  ],
  phone: [
    text("phone", "Phone number", "+15550100", { full: true }),
    ...appearance,
  ],
  whatsapp: [
    text("phone", "Phone (with country code)", "15550100"),
    area("message", "Message", "Hi! I found you via your QR code.", {
      full: true,
    }),
    ...appearance,
  ],
  barcode: [
    text("value", "Barcode value", "UTILS-2026", { full: true }),
    {
      key: "format",
      label: "Format",
      type: "select",
      defaultValue: "CODE128",
      options: [
        { value: "CODE128", label: "Code 128" },
        { value: "EAN13", label: "EAN-13" },
        { value: "UPC", label: "UPC-A" },
        { value: "CODE39", label: "Code 39" },
        { value: "ITF14", label: "ITF-14" },
      ],
    },
    num("width", "Bar width", 2, { min: 1, max: 6 }),
    num("height", "Height", 100, { min: 40, max: 300, suffix: "px" }),
    check("displayValue", "Show value", true),
  ],
  scanner: [],
};

export function qrPayload(op: string, values: Values): string {
  const s = (key: string, fallback = "") => String(values[key] ?? fallback);
  if (op === "url") return s("url", "https://example.com").trim();
  if (op === "wifi") {
    const security = s("security", "WPA");
    const password = security === "nopass" ? "" : s("password");
    return `WIFI:T:${security};S:${s("ssid").replace(/([\\;,:"])/g, "\\$1")};${password ? `P:${password.replace(/([\\;,:"])/g, "\\$1")};` : ""}${values.hidden ? "H:true;" : ""};`;
  }
  if (op === "vcard") {
    return `BEGIN:VCARD\nVERSION:3.0\nFN:${s("name")}\nORG:${s("org")}\nTITLE:${s("title")}\nTEL:${s("phone")}\nEMAIL:${s("email")}\nURL:${s("site")}\nEND:VCARD`;
  }
  if (op === "email")
    return `mailto:${encodeURIComponent(s("to"))}?subject=${encodeURIComponent(s("subject"))}&body=${encodeURIComponent(s("body"))}`;
  if (op === "sms") return `SMSTO:${s("phone")}:${s("message")}`;
  if (op === "phone") return `tel:${s("phone").replace(/\s/g, "")}`;
  if (op === "whatsapp")
    return `https://wa.me/${s("phone").replace(/\D/g, "")}?text=${encodeURIComponent(s("message"))}`;
  return s("content", "https://example.com");
}

export async function makeQr(op: string, values: Values): Promise<QrOutput> {
  if (op === "scanner")
    return { text: "Use the camera controls to scan a QR code." };
  if (op === "barcode") {
    if (typeof document === "undefined")
      throw new Error("Barcode generation needs a browser.");
    const canvas = document.createElement("canvas");
    const value = String(values.value ?? "").trim();
    if (!value) throw new Error("Enter a value to encode.");
    JsBarcode(canvas, value, {
      format: String(values.format ?? "CODE128"),
      width: Number(values.width ?? 2),
      height: Number(values.height ?? 100),
      displayValue: Boolean(values.displayValue),
      margin: 16,
      background: String(values.bg ?? "#ffffff"),
      lineColor: String(values.fg ?? "#12130f"),
    });
    const dataUrl = canvas.toDataURL("image/png");
    return {
      text: value,
      dataUrl,
      payload: value,
      meta: `${canvas.width}×${canvas.height}px`,
    };
  }
  const payload = qrPayload(op, values);
  if (!payload.trim()) throw new Error("Nothing to encode yet.");
  const dataUrl = await QRCode.toDataURL(payload, {
    width: Number(values.size ?? 512),
    margin: 2,
    errorCorrectionLevel: String(values.level ?? "M") as "L" | "M" | "Q" | "H",
    color: {
      dark: String(values.fg ?? "#12130f"),
      light: String(values.bg ?? "#ffffff"),
    },
  });
  return {
    text: payload,
    dataUrl,
    payload,
    meta: `${values.size ?? 512}×${values.size ?? 512}px`,
  };
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, content] = dataUrl.split(",");
  const mime = meta.match(/data:([^;]+)/)?.[1] ?? "image/png";
  const binary = atob(content);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

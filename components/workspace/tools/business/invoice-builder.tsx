"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  Check,
  Download,
  ImagePlus,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { ThemedSelect } from "../../shared/themed-select";
import { downloadBlob } from "@/lib/utils";

type LogoPosition = "left" | "center" | "right";
type Variant = "classic" | "modern" | "minimal";

type Party = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

type LineItem = {
  id: string;
  description: string;
  quantity: number;
  rate: number;
};

type InvoiceState = {
  logo: string | null;
  logoName: string;
  logoPosition: LogoPosition;
  logoSize: number;
  accent: string;
  textColor: string;
  variant: Variant;
  title: string;
  from: Party & { website: string };
  to: Party;
  number: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  terms: string;
  notes: string;
  taxRate: number;
  discountRate: number;
  items: LineItem[];
};

const STORAGE_KEY = "utils:invoice-builder:v1";

const CURRENCIES = [
  ["USD", "USD · US dollar"],
  ["EUR", "EUR · Euro"],
  ["GBP", "GBP · Pound sterling"],
  ["INR", "INR · Indian rupee"],
  ["CAD", "CAD · Canadian dollar"],
  ["AUD", "AUD · Australian dollar"],
  ["JPY", "JPY · Japanese yen"],
  ["CHF", "CHF · Swiss franc"],
  ["SGD", "SGD · Singapore dollar"],
  ["AED", "AED · UAE dirham"],
  ["BRL", "BRL · Brazilian real"],
  ["ZAR", "ZAR · South African rand"],
].map(([value, label]) => ({ value, label }));

const isoDate = (offsetDays = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
};

function defaultState(): InvoiceState {
  return {
    logo: null,
    logoName: "",
    logoPosition: "left",
    logoSize: 84,
    accent: "#c2410c",
    textColor: "#1c1813",
    variant: "classic",
    title: "Invoice",
    from: {
      name: "Studio North",
      email: "hello@studionorth.co",
      phone: "+44 117 000 0000",
      website: "studionorth.co",
      address: "12 Market Street\nBristol BS1 1AA\nUnited Kingdom",
    },
    to: {
      name: "Acme Inc.",
      email: "accounts@acme.com",
      phone: "+44 20 0000 0000",
      address: "88 Bridge Road\nLondon E1 6AA",
    },
    number: "INV-001",
    issueDate: isoDate(),
    dueDate: isoDate(14),
    currency: "USD",
    terms: "Payment due within 14 days. Bank transfer preferred.",
    notes: "Thank you for your business.",
    taxRate: 0,
    discountRate: 0,
    items: [
      {
        id: "item-1",
        description: "Brand identity design",
        quantity: 1,
        rate: 2400,
      },
      {
        id: "item-2",
        description: "Landing page build",
        quantity: 1,
        rate: 1800,
      },
    ],
  };
}

const INVOICE_CSS = `
.inv-sheet{--inv-accent:#c2410c;--inv-text:#1c1813;width:100%;max-width:720px;min-height:900px;background:#fff;color:var(--inv-text);padding:48px 52px;font-family:"Instrument Sans",ui-sans-serif,system-ui,sans-serif;font-size:13px;line-height:1.55;box-shadow:0 30px 70px -40px rgba(28,24,19,.45),0 2px 4px rgba(28,24,19,.06);border-radius:4px;display:flex;flex-direction:column;box-sizing:border-box}
.inv-brand{display:flex;align-items:center;margin-bottom:36px;min-height:48px}
.inv-brand--left{justify-content:flex-start}
.inv-brand--center{justify-content:center}
.inv-brand--right{justify-content:flex-end}
.inv-brand img{max-height:140px;object-fit:contain;display:block}
.inv-brand-name{font-family:"Instrument Serif",Georgia,serif;font-size:27px;letter-spacing:-.02em}
.inv-head{display:flex;align-items:flex-start;justify-content:space-between;gap:24px;padding-bottom:22px;border-bottom:2px solid var(--inv-accent)}
.inv-title{margin:0;font-family:"Instrument Serif",Georgia,serif;font-weight:400;font-size:44px;line-height:.9;letter-spacing:-.03em;text-transform:uppercase;color:var(--inv-accent)}
.inv-number{margin:9px 0 0;font-family:ui-monospace,monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;opacity:.55}
.inv-meta{display:grid;gap:7px;text-align:right;font-size:11px}
.inv-meta div{display:grid;gap:1px}
.inv-meta span{font-family:ui-monospace,monospace;font-size:8.5px;letter-spacing:.14em;text-transform:uppercase;opacity:.55}
.inv-meta strong{font-weight:500}
.inv-parties{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin:26px 0 30px}
.inv-label{margin:0 0 6px;font-family:ui-monospace,monospace;font-size:8.5px;letter-spacing:.16em;text-transform:uppercase;opacity:.55}
.inv-party p{margin:0}
.inv-strong{font-weight:600;font-size:14px}
.inv-line{font-size:11.5px;opacity:.75;white-space:pre-line}
.inv-table{width:100%;border-collapse:collapse}
.inv-table th{padding:9px 0;font-family:ui-monospace,monospace;font-size:8.5px;letter-spacing:.12em;text-transform:uppercase;opacity:.55;text-align:left;border-bottom:1px solid rgba(28,24,19,.16)}
.inv-table th.num,.inv-table td.num{text-align:right}
.inv-table td{padding:11px 0;border-bottom:1px solid rgba(28,24,19,.08);vertical-align:top}
.inv-table td.desc{font-weight:500}
.inv-totals{margin:22px 0 0 auto;width:280px;display:grid;gap:8px}
.inv-totals>div{display:flex;justify-content:space-between;gap:16px;font-size:12px}
.inv-total{margin-top:6px;padding-top:12px;border-top:2px solid var(--inv-accent);font-family:"Instrument Serif",Georgia,serif;font-size:25px;color:var(--inv-accent);align-items:baseline}
.inv-total span:first-child{font-family:ui-monospace,monospace;font-size:9px;letter-spacing:.16em;text-transform:uppercase}
.inv-foot{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:34px;padding-top:20px;border-top:1px solid rgba(28,24,19,.12)}
.inv-foot p{margin:0;font-size:11px;opacity:.75;white-space:pre-line}
.inv-credit{margin:auto 0 0;padding-top:28px;font-family:ui-monospace,monospace;font-size:8.5px;letter-spacing:.14em;text-transform:uppercase;opacity:.35;text-align:center}
.inv--modern{padding-top:0}
.inv--modern .inv-brand{margin:0 -52px 32px;padding:26px 52px;background:var(--inv-accent)}
.inv--modern .inv-brand-name{color:#fff}
.inv--modern .inv-head{border-bottom-width:1px}
.inv--modern .inv-table thead th{background:var(--inv-accent);color:#fff;opacity:1;padding:8px 10px;border-bottom:0}
.inv--modern .inv-table td{padding:11px 10px}
.inv--minimal .inv-head{border-bottom-width:1px}
.inv--minimal .inv-title{font-size:36px}
.inv--minimal .inv-total{border-top-width:1px}
@media (max-width:680px){
  .inv-sheet{padding:28px 24px;min-height:auto;font-size:12px}
  .inv-title{font-size:34px}
  .inv-parties{gap:16px}
  .inv-meta{font-size:10px}
  .inv-foot{grid-template-columns:1fr;gap:16px}
  .inv-totals{width:100%}
  .inv--modern{padding-top:0}
.inv--modern .inv-brand{margin:0 -24px 24px;padding:20px 24px}
  .inv-table th:nth-child(2),.inv-table td:nth-child(2){display:none}
}
@media print{
  @page{size:auto;margin:12mm}
  body{margin:0;background:#fff}
  .inv-sheet{box-shadow:none;border-radius:0;max-width:none;min-height:0;padding:0}
}
`;

const money = (value: number, currency: string) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

const prettyDate = (value: string) => {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

const controlClass =
  "h-9 w-full rounded-lg border border-ink/15 bg-card px-2.5 text-[12px] text-ink outline-none transition focus:border-ink/40";
const areaClass =
  "w-full resize-y rounded-lg border border-ink/15 bg-card px-2.5 py-2 text-[12px] text-ink outline-none transition focus:border-ink/40";

export function InvoiceBuilder() {
  const [state, setState] = useState<InvoiceState>(defaultState);
  const [open, setOpen] = useState(false);
  const [logoError, setLogoError] = useState("");
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const sheetRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (document.getElementById("invoice-sheet-styles")) return;
    const styles = document.createElement("style");
    styles.id = "invoice-sheet-styles";
    styles.textContent = INVOICE_CSS;
    document.head.appendChild(styles);
    return () => {
      styles.remove();
    };
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as InvoiceState;
      if (parsed && Array.isArray(parsed.items)) setState(parsed);
    } catch {
      // A corrupt draft should never break the tool.
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Storage can be full or blocked; the builder still works.
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const update = (patch: Partial<InvoiceState>) =>
    setState((current) => ({ ...current, ...patch }));
  const updateFrom = (patch: Partial<InvoiceState["from"]>) =>
    setState((current) => ({
      ...current,
      from: { ...current.from, ...patch },
    }));
  const updateTo = (patch: Partial<Party>) =>
    setState((current) => ({ ...current, to: { ...current.to, ...patch } }));
  const updateItem = (id: string, patch: Partial<LineItem>) =>
    setState((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }));

  const totals = useMemo(() => {
    const subtotal = state.items.reduce(
      (sum, item) => sum + item.quantity * item.rate,
      0,
    );
    const discount = subtotal * (state.discountRate / 100);
    const taxable = subtotal - discount;
    const tax = taxable * (state.taxRate / 100);
    return { subtotal, discount, tax, total: taxable + tax };
  }, [state.items, state.discountRate, state.taxRate]);

  const currency = state.currency;
  const accent = state.accent;

  function chooseLogo(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setLogoError("Choose a PNG, JPG, SVG or WebP image.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setLogoError("Keep the logo under 4 MB so the export stays light.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setLogoError("");
      update({ logo: String(reader.result), logoName: file.name });
    };
    reader.onerror = () => setLogoError("That file could not be read.");
    reader.readAsDataURL(file);
  }

  function addItem() {
    setState((current) => ({
      ...current,
      items: [
        ...current.items,
        {
          id: `item-${Date.now()}-${current.items.length}`,
          description: "",
          quantity: 1,
          rate: 0,
        },
      ],
    }));
  }

  function removeItem(id: string) {
    setState((current) => ({
      ...current,
      items:
        current.items.length > 1
          ? current.items.filter((item) => item.id !== id)
          : current.items,
    }));
  }

  function documentHtml() {
    const sheet = sheetRef.current;
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${state.title} ${state.number}</title><style>${INVOICE_CSS}</style></head><body>${sheet?.outerHTML ?? ""}</body></html>`;
  }

  function downloadHtml() {
    downloadBlob(
      new Blob([documentHtml()], { type: "text/html;charset=utf-8" }),
      `${(state.number || "invoice").toLowerCase().replace(/[^a-z0-9-]+/g, "-")}.html`,
    );
  }

  async function downloadPdf() {
    setPdfBusy(true);
    setPdfError("");
    try {
      const { buildInvoicePdf } = await import("@/lib/invoice-pdf");
      const bytes = await buildInvoicePdf(state);
      downloadBlob(
        new Blob([bytes as BlobPart], { type: "application/pdf" }),
        `${(state.number || "invoice").toLowerCase().replace(/[^a-z0-9-]+/g, "-")}.pdf`,
      );
    } catch (error) {
      setPdfError(
        (error as Error).message ||
          "The PDF could not be generated. Try a different logo or remove it.",
      );
    } finally {
      setPdfBusy(false);
    }
  }

  const brand = state.from.name || "Your business";

  return (
    <>
      <div className="depth-card rounded-2xl border border-dashed border-ink/20 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <p className="mono-label text-brand">Invoice builder</p>
            <h3 className="serif mt-2 text-3xl leading-none tracking-[-0.03em] sm:text-4xl">
              A proper invoice, not a stub.
            </h3>
            <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
              Add your logo, brand colours and as many line items as you need.
              The preview updates as you type, and everything — including the
              logo — stays in this tab.
            </p>
            <ul className="mt-4 grid gap-1.5 text-[11.5px] text-muted sm:grid-cols-2">
              {[
                "Logo position and size",
                "Title and accent colours",
                "Unlimited line items",
                "Print, save PDF or export HTML",
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-1.5">
                  <Check className="h-3 w-3 shrink-0 text-brand" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="depth-ink inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-[12.5px] font-medium text-paper transition hover:bg-ink-soft"
          >
            Open invoice builder
            <ArrowRight className="h-4 w-4 text-lime" />
          </button>
        </div>
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <>
            {open && (
              <div className="fixed inset-0 z-[95] flex items-center justify-center sm:p-5">
                <button
                  type="button"
                  aria-label="Close invoice builder"
                  onClick={() => setOpen(false)}
                  className="absolute inset-0 bg-ink/50 backdrop-blur-[3px]"
                />
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Invoice builder"
                  className="relative flex h-dvh w-full flex-col overflow-hidden border border-ink/15 bg-paper shadow-[0_40px_120px_-30px_rgba(20,21,15,0.6)] sm:h-[min(92vh,980px)] sm:w-[min(97vw,1440px)] sm:rounded-2xl"
                >
                  <header className="flex shrink-0 flex-wrap items-center gap-2 border-b border-ink/15 bg-card/80 px-3 py-2.5 backdrop-blur sm:px-5">
                    <div className="min-w-0 flex-1">
                      <p className="mono-label text-[8.5px] text-muted">
                        Invoice builder
                      </p>
                      <p className="truncate text-[13px] font-medium">
                        {state.number || "Untitled invoice"} ·{" "}
                        {state.to.name || "No client yet"}
                      </p>
                      {pdfError && (
                        <p className="mt-0.5 text-[10px] text-coral">
                          {pdfError}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={downloadHtml}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-2 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
                      >
                        <Download className="h-3.5 w-3.5" /> HTML
                      </button>
                      <button
                        type="button"
                        onClick={() => void downloadPdf()}
                        disabled={pdfBusy}
                        className="depth-ink inline-flex items-center gap-1.5 rounded-lg bg-ink px-2.5 py-2 text-[11px] font-medium text-paper transition hover:bg-ink-soft disabled:opacity-70"
                      >
                        {pdfBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-lime" />
                        ) : (
                          <Download className="h-3.5 w-3.5 text-lime" />
                        )}
                        {pdfBusy ? "Building PDF…" : "Download PDF"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpen(false)}
                        aria-label="Close invoice builder"
                        className="rounded-lg p-2 text-muted transition hover:bg-paper-2 hover:text-ink"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </header>

                  <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1fr)_420px] lg:overflow-hidden">
                    <div className="flex max-h-[46vh] justify-center overflow-y-auto bg-[#e9e2d8] p-3 sm:p-8 lg:max-h-none lg:overflow-y-auto">
                      <div
                        ref={sheetRef}
                        className={`inv-sheet inv--${state.variant}`}
                        style={
                          {
                            "--inv-accent": accent,
                            "--inv-text": state.textColor,
                          } as React.CSSProperties
                        }
                      >
                        <div
                          className={`inv-brand inv-brand--${state.logoPosition}`}
                        >
                          {state.logo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={state.logo}
                              alt=""
                              style={{ width: state.logoSize }}
                            />
                          ) : (
                            <span className="inv-brand-name">{brand}</span>
                          )}
                        </div>

                        <div className="inv-head">
                          <div>
                            <h1 className="inv-title">
                              {state.title || "Invoice"}
                            </h1>
                            <p className="inv-number">
                              {state.number || "INV-001"}
                            </p>
                          </div>
                          <div className="inv-meta">
                            <div>
                              <span>Issued</span>
                              <strong>{prettyDate(state.issueDate)}</strong>
                            </div>
                            <div>
                              <span>Due</span>
                              <strong>{prettyDate(state.dueDate)}</strong>
                            </div>
                            <div>
                              <span>Currency</span>
                              <strong>{state.currency}</strong>
                            </div>
                          </div>
                        </div>

                        <div className="inv-parties">
                          <section className="inv-party">
                            <p className="inv-label">From</p>
                            <p className="inv-strong">{brand}</p>
                            {state.from.address && (
                              <p className="inv-line">{state.from.address}</p>
                            )}
                            {state.from.email && (
                              <p className="inv-line">{state.from.email}</p>
                            )}
                            {state.from.phone && (
                              <p className="inv-line">{state.from.phone}</p>
                            )}
                            {state.from.website && (
                              <p className="inv-line">{state.from.website}</p>
                            )}
                          </section>
                          <section className="inv-party">
                            <p className="inv-label">Bill to</p>
                            <p className="inv-strong">
                              {state.to.name || "Client name"}
                            </p>
                            {state.to.address && (
                              <p className="inv-line">{state.to.address}</p>
                            )}
                            {state.to.email && (
                              <p className="inv-line">{state.to.email}</p>
                            )}
                            {state.to.phone && (
                              <p className="inv-line">{state.to.phone}</p>
                            )}
                          </section>
                        </div>

                        <table className="inv-table">
                          <thead>
                            <tr>
                              <th>Description</th>
                              <th className="num">Qty</th>
                              <th className="num">Rate</th>
                              <th className="num">Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {state.items.map((item) => (
                              <tr key={item.id}>
                                <td className="desc">
                                  {item.description || "Line item"}
                                </td>
                                <td className="num">{item.quantity}</td>
                                <td className="num">
                                  {money(item.rate, currency)}
                                </td>
                                <td className="num">
                                  {money(item.quantity * item.rate, currency)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>

                        <div className="inv-totals">
                          <div>
                            <span>Subtotal</span>
                            <span>{money(totals.subtotal, currency)}</span>
                          </div>
                          {state.discountRate > 0 && (
                            <div>
                              <span>Discount ({state.discountRate}%)</span>
                              <span>−{money(totals.discount, currency)}</span>
                            </div>
                          )}
                          {state.taxRate > 0 && (
                            <div>
                              <span>Tax ({state.taxRate}%)</span>
                              <span>{money(totals.tax, currency)}</span>
                            </div>
                          )}
                          <div className="inv-total">
                            <span>Total</span>
                            <span>{money(totals.total, currency)}</span>
                          </div>
                        </div>

                        {(state.notes || state.terms) && (
                          <div className="inv-foot">
                            {state.notes && (
                              <div>
                                <p className="inv-label">Notes</p>
                                <p>{state.notes}</p>
                              </div>
                            )}
                            {state.terms && (
                              <div>
                                <p className="inv-label">Terms</p>
                                <p>{state.terms}</p>
                              </div>
                            )}
                          </div>
                        )}

                        <p className="inv-credit">Created with utils.sbs</p>
                      </div>
                    </div>

                    <aside className="min-h-0 border-t border-ink/15 bg-card lg:overflow-y-auto lg:border-l lg:border-t-0">
                      <Section title="Branding">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => fileRef.current?.click()}
                            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-dashed border-ink/25 bg-white text-[11.5px] font-medium text-muted transition hover:border-ink/40 hover:text-ink"
                          >
                            <ImagePlus className="h-3.5 w-3.5" />
                            {state.logo ? "Replace logo" : "Upload logo"}
                          </button>
                          {state.logo && (
                            <button
                              type="button"
                              onClick={() =>
                                update({ logo: null, logoName: "" })
                              }
                              className="inline-flex h-9 items-center rounded-lg border border-line px-2.5 text-[11px] text-muted transition hover:border-coral/40 hover:text-ink"
                            >
                              Remove
                            </button>
                          )}
                          <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(event) => {
                              chooseLogo(event.target.files?.[0]);
                              event.target.value = "";
                            }}
                          />
                        </div>
                        {state.logo && (
                          <p className="truncate text-[10px] text-muted">
                            {state.logoName}
                          </p>
                        )}
                        {logoError && (
                          <p className="text-[10.5px] text-coral">
                            {logoError}
                          </p>
                        )}

                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Logo position">
                            <ThemedSelect
                              value={state.logoPosition}
                              onChange={(value) =>
                                update({
                                  logoPosition: value as LogoPosition,
                                })
                              }
                              options={[
                                { value: "left", label: "Left" },
                                { value: "center", label: "Centre" },
                                { value: "right", label: "Right" },
                              ]}
                              ariaLabel="Logo position"
                            />
                          </Field>
                          <Field label={`Logo width · ${state.logoSize}px`}>
                            <input
                              type="range"
                              min={48}
                              max={200}
                              step={4}
                              value={state.logoSize}
                              onChange={(event) =>
                                update({ logoSize: Number(event.target.value) })
                              }
                              className="h-9 w-full"
                            />
                          </Field>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Accent colour">
                            <ColorInput
                              value={state.accent}
                              onChange={(value) => update({ accent: value })}
                            />
                          </Field>
                          <Field label="Body colour">
                            <ColorInput
                              value={state.textColor}
                              onChange={(value) => update({ textColor: value })}
                            />
                          </Field>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Template">
                            <ThemedSelect
                              value={state.variant}
                              onChange={(value) =>
                                update({ variant: value as Variant })
                              }
                              options={[
                                { value: "classic", label: "Classic" },
                                { value: "modern", label: "Modern" },
                                { value: "minimal", label: "Minimal" },
                              ]}
                              ariaLabel="Invoice template"
                            />
                          </Field>
                          <Field label="Document title">
                            <input
                              value={state.title}
                              onChange={(event) =>
                                update({ title: event.target.value })
                              }
                              className={controlClass}
                              placeholder="Invoice"
                            />
                          </Field>
                        </div>
                      </Section>

                      <Section title="Invoice details">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Invoice number">
                            <input
                              value={state.number}
                              onChange={(event) =>
                                update({ number: event.target.value })
                              }
                              className={controlClass}
                            />
                          </Field>
                          <Field label="Currency">
                            <ThemedSelect
                              value={state.currency}
                              onChange={(value) => update({ currency: value })}
                              options={CURRENCIES}
                              ariaLabel="Currency"
                            />
                          </Field>
                          <Field label="Issue date">
                            <input
                              type="date"
                              value={state.issueDate}
                              onChange={(event) =>
                                update({ issueDate: event.target.value })
                              }
                              className={controlClass}
                            />
                          </Field>
                          <Field label="Due date">
                            <input
                              type="date"
                              value={state.dueDate}
                              onChange={(event) =>
                                update({ dueDate: event.target.value })
                              }
                              className={controlClass}
                            />
                          </Field>
                        </div>
                      </Section>

                      <Section title="From">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Business name">
                            <input
                              value={state.from.name}
                              onChange={(event) =>
                                updateFrom({ name: event.target.value })
                              }
                              className={controlClass}
                            />
                          </Field>
                          <Field label="Email">
                            <input
                              type="email"
                              value={state.from.email}
                              onChange={(event) =>
                                updateFrom({ email: event.target.value })
                              }
                              className={controlClass}
                            />
                          </Field>
                          <Field label="Phone">
                            <input
                              value={state.from.phone}
                              onChange={(event) =>
                                updateFrom({ phone: event.target.value })
                              }
                              className={controlClass}
                            />
                          </Field>
                          <Field label="Website">
                            <input
                              value={state.from.website}
                              onChange={(event) =>
                                updateFrom({ website: event.target.value })
                              }
                              className={controlClass}
                            />
                          </Field>
                        </div>
                        <Field label="Address">
                          <textarea
                            value={state.from.address}
                            onChange={(event) =>
                              updateFrom({ address: event.target.value })
                            }
                            rows={3}
                            className={areaClass}
                          />
                        </Field>
                      </Section>

                      <Section title="Bill to">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Client name">
                            <input
                              value={state.to.name}
                              onChange={(event) =>
                                updateTo({ name: event.target.value })
                              }
                              className={controlClass}
                            />
                          </Field>
                          <Field label="Email">
                            <input
                              type="email"
                              value={state.to.email}
                              onChange={(event) =>
                                updateTo({ email: event.target.value })
                              }
                              className={controlClass}
                            />
                          </Field>
                          <Field label="Phone">
                            <input
                              value={state.to.phone}
                              onChange={(event) =>
                                updateTo({ phone: event.target.value })
                              }
                              className={controlClass}
                            />
                          </Field>
                          <Field label="Address">
                            <textarea
                              value={state.to.address}
                              onChange={(event) =>
                                updateTo({ address: event.target.value })
                              }
                              rows={2}
                              className={areaClass}
                            />
                          </Field>
                        </div>
                      </Section>

                      <Section title="Line items">
                        <div className="space-y-2.5">
                          {state.items.map((item, index) => (
                            <div
                              key={item.id}
                              className="rounded-xl border border-ink/10 bg-paper/60 p-2.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="mono-label text-[8px] text-muted">
                                  Item {index + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeItem(item.id)}
                                  disabled={state.items.length === 1}
                                  aria-label={`Remove item ${index + 1}`}
                                  className="rounded p-1 text-muted/60 transition hover:bg-paper-2 hover:text-coral disabled:opacity-30"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <input
                                value={item.description}
                                onChange={(event) =>
                                  updateItem(item.id, {
                                    description: event.target.value,
                                  })
                                }
                                placeholder="Description"
                                className={`${controlClass} mt-1.5`}
                              />
                              <div className="mt-2 grid grid-cols-2 gap-2">
                                <Field label="Quantity">
                                  <input
                                    type="number"
                                    min={0}
                                    step={1}
                                    value={item.quantity}
                                    onChange={(event) =>
                                      updateItem(item.id, {
                                        quantity:
                                          Number(event.target.value) || 0,
                                      })
                                    }
                                    className={controlClass}
                                  />
                                </Field>
                                <Field label="Rate">
                                  <input
                                    type="number"
                                    min={0}
                                    step={0.01}
                                    value={item.rate}
                                    onChange={(event) =>
                                      updateItem(item.id, {
                                        rate: Number(event.target.value) || 0,
                                      })
                                    }
                                    className={controlClass}
                                  />
                                </Field>
                              </div>
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={addItem}
                          className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-ink/25 bg-white text-[11.5px] font-medium text-muted transition hover:border-ink/40 hover:text-ink"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add line item
                        </button>
                      </Section>

                      <Section title="Totals & notes">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Tax %">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step={0.1}
                              value={state.taxRate}
                              onChange={(event) =>
                                update({
                                  taxRate: Number(event.target.value) || 0,
                                })
                              }
                              className={controlClass}
                            />
                          </Field>
                          <Field label="Discount %">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step={0.1}
                              value={state.discountRate}
                              onChange={(event) =>
                                update({
                                  discountRate: Number(event.target.value) || 0,
                                })
                              }
                              className={controlClass}
                            />
                          </Field>
                        </div>
                        <Field label="Payment terms">
                          <textarea
                            value={state.terms}
                            onChange={(event) =>
                              update({ terms: event.target.value })
                            }
                            rows={2}
                            className={areaClass}
                          />
                        </Field>
                        <Field label="Notes">
                          <textarea
                            value={state.notes}
                            onChange={(event) =>
                              update({ notes: event.target.value })
                            }
                            rows={2}
                            className={areaClass}
                          />
                        </Field>
                      </Section>

                      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4">
                        <button
                          type="button"
                          onClick={() => setState(defaultState())}
                          className="inline-flex items-center gap-1.5 text-[11px] text-muted transition hover:text-ink"
                        >
                          <RotateCcw className="h-3 w-3" /> Reset draft
                        </button>
                        <span className="font-mono text-[9px] text-muted/60">
                          Draft saved in this browser
                        </span>
                      </div>
                    </aside>
                  </div>
                </div>
              </div>
            )}
          </>,
          document.body,
        )}
    </>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2.5 border-b border-dashed border-ink/15 px-4 py-4 last:border-0">
      <p className="mono-label text-[8.5px] text-muted/70">{title}</p>
      {children}
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block min-w-0 space-y-1">
      <span className="block text-[10px] font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}

function ColorInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex h-9 items-center gap-2 rounded-lg border border-ink/15 bg-card px-1.5">
      <input
        type="color"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label="Choose colour"
        className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
      />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 bg-transparent font-mono text-[11px] uppercase text-ink outline-none"
      />
    </div>
  );
}

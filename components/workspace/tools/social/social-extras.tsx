"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Download,
  ExternalLink,
  Image as ImageIcon,
  MessageCircle,
  Share2,
  Youtube,
} from "lucide-react";
import {
  CopyButton,
  DownloadTextButton,
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
} from "../../shared/ui";
import {
  canvasToBlob,
  copyText,
  downloadBlob,
  formatBytes,
  loadImage,
} from "@/lib/utils";
import type { Tool } from "@/lib/registry";
import {
  EmptyHint,
  OrderedFilePicker,
  ResultCard,
  StatGrid,
} from "../files/shared";

export function SocialExtras({ tool }: { tool: Tool }) {
  switch (tool.op) {
    case "x-payout":
      return <XPayoutTool />;
    case "invisible":
      return <InvisibleCharacterTool />;
    case "instagram-grid":
      return <InstagramGridTool />;
    case "whatsapp-link":
      return <WhatsAppLinkTool />;
    case "share-links":
      return <ShareLinksTool />;
    case "youtube-thumbnail":
      return <YouTubeThumbnailTool />;
    case "youtube-timestamp":
      return <YouTubeTimestampTool />;
    case "youtube-embed":
      return <YouTubeEmbedTool />;
    default:
      return (
        <div className="rounded-xl border border-line bg-card p-6 text-sm text-muted">
          This social tool is being prepared. Try another tool in the meantime.
        </div>
      );
  }
}

function money(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function XPayoutTool() {
  const [impressions, setImpressions] = useState(1_000_000);
  const [rpm, setRpm] = useState(5);
  const [months, setMonths] = useState(12);

  const monthly = (Math.max(0, impressions) / 1_000_000) * Math.max(0, rpm);
  const annual = monthly * Math.max(1, months);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <FieldInput
          field={{
            key: "impressions",
            label: "Eligible impressions per month",
            type: "number",
            defaultValue: 1_000_000,
            min: 0,
            help: "Impressions from Premium users that qualify for payouts.",
          }}
          value={impressions}
          onChange={(value) => setImpressions(Number(value))}
        />
        <FieldInput
          field={{
            key: "rpm",
            label: "Payout per 1,000,000 impressions",
            type: "number",
            defaultValue: 5,
            min: 0,
            step: 0.1,
            suffix: "USD",
            help: "Use a rate from your own payout history or an estimate.",
          }}
          value={rpm}
          onChange={(value) => setRpm(Number(value))}
        />
        <FieldInput
          field={{
            key: "months",
            label: "Projection length",
            type: "number",
            defaultValue: 12,
            min: 1,
            max: 60,
            suffix: "months",
          }}
          value={months}
          onChange={(value) => setMonths(Number(value))}
        />
        <p className="text-[11px] leading-relaxed text-muted">
          X does not publish a fixed creator RPM. This calculator applies the
          rate you enter, so treat the result as a planning estimate rather than
          a promised payout. Eligibility, Premium impressions and programme
          rules all change over time.
        </p>
      </div>

      <ResultCard title="Estimated payout">
        <div className="space-y-3 p-3">
          <div className="rounded-xl border border-ink/10 bg-lime/40 px-4 py-4">
            <p className="mono-label text-muted">Per month</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight">
              {money(monthly)}
            </p>
            <p className="mt-1 text-[11px] text-muted">
              {impressions.toLocaleString()} impressions × {money(rpm)} RPM
            </p>
          </div>
          <StatGrid
            items={[
              { label: "Annual estimate", value: money(annual) },
              { label: "Per 1,000 impressions", value: money(monthly / 1000) },
              {
                label: "Total impressions",
                value: (impressions * Math.max(1, months)).toLocaleString(),
              },
              { label: "Projection", value: `${Math.max(1, months)} months` },
            ]}
          />
        </div>
      </ResultCard>
    </div>
  );
}

const invisibleKinds = [
  {
    value: "\u200b",
    label: "Zero-width space (U+200B)",
    note: "The most widely supported invisible separator.",
  },
  {
    value: "\u200c",
    label: "Zero-width non-joiner (U+200C)",
    note: "Prevents two characters from joining in scripts that ligature.",
  },
  {
    value: "\u200d",
    label: "Zero-width joiner (U+200D)",
    note: "Keeps emoji sequences and joined scripts together.",
  },
  {
    value: "\u2060",
    label: "Word joiner (U+2060)",
    note: "Stops a line break at this position.",
  },
  {
    value: "\ufeff",
    label: "Byte order mark (U+FEFF)",
    note: "Can interfere with parsers. Use sparingly.",
  },
  {
    value: "\u2800",
    label: "Braille blank (U+2800)",
    note: "A visible-width blank that some platforms keep.",
  },
  {
    value: "\u3164",
    label: "Hangul filler (U+3164)",
    note: "Renders as a blank with normal spacing.",
  },
];

function InvisibleCharacterTool() {
  const [kind, setKind] = useState(invisibleKinds[0].value);
  const [count, setCount] = useState(10);
  const [copied, setCopied] = useState(false);
  const active =
    invisibleKinds.find((item) => item.value === kind) ?? invisibleKinds[0];
  const safeCount = Math.max(1, Math.min(500, Math.round(count) || 1));
  const output = kind.repeat(safeCount);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <FieldInput
          field={{
            key: "kind",
            label: "Character",
            type: "select",
            defaultValue: invisibleKinds[0].value,
            options: invisibleKinds.map((item) => ({
              value: item.value,
              label: item.label,
            })),
          }}
          value={kind}
          onChange={(value) => setKind(String(value))}
        />
        <FieldInput
          field={{
            key: "count",
            label: "How many characters",
            type: "number",
            defaultValue: 10,
            min: 1,
            max: 500,
          }}
          value={count}
          onChange={(value) => setCount(Number(value))}
        />
        <div className="rounded-lg border border-line bg-paper/50 px-3 py-2 text-[11px] leading-relaxed text-muted">
          <p className="font-medium text-ink">{active.label.split(" (")[0]}</p>
          <p className="mt-1">{active.note}</p>
          <p className="mt-1 font-mono text-[10px]">
            U+
            {active.value
              .codePointAt(0)
              ?.toString(16)
              .toUpperCase()
              .padStart(4, "0")}
          </p>
        </div>
        <p className="text-[11px] leading-relaxed text-muted">
          Invisible characters are useful for spacing or blank display names,
          but they can break search, screen readers and form validation. Avoid
          putting them in important text or code. Some platforms strip them.
        </p>
      </div>

      <ResultCard title="Invisible text">
        <div className="space-y-3 p-3">
          <div className="rounded-lg border border-line bg-card px-3 py-6 text-center">
            <p className="text-[11px] text-muted">Preview with markers</p>
            <p className="mt-2 break-all text-sm">
              {Array.from({ length: Math.min(safeCount, 80) })
                .map(() => "·")
                .join("")}
              {safeCount > 80 ? " …" : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                const ok = await copyText(output);
                setCopied(ok);
                if (ok) setTimeout(() => setCopied(false), 1500);
              }}
              className="depth-ink inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-paper"
            >
              {copied
                ? "Copied"
                : `Copy ${safeCount} character${safeCount === 1 ? "" : "s"}`}
            </button>
            <span className="font-mono text-[10px] text-muted">
              {safeCount} chars · {safeCount * 3} bytes max
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-muted">
            The copy button copies the real invisible characters, not the
            markers.
          </p>
        </div>
      </ResultCard>
    </div>
  );
}

function InstagramGridTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [cell, setCell] = useState("640");
  const [gap, setGap] = useState(0);
  const [background, setBackground] = useState("#ffffff");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    blob: Blob;
    url: string;
    width: number;
    height: number;
    rows: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  useEffect(() => {
    setResult(null);
    setError("");
  }, [files, cell, gap, background]);

  async function build() {
    if (!files.length) return;
    setBusy(true);
    setError("");
    try {
      const size = Number(cell) || 640;
      const gutter = Math.max(0, gap);
      const columns = 3;
      const rows = Math.ceil(files.length / columns);
      const width = columns * size + (columns - 1) * gutter;
      const height = rows * size + (rows - 1) * gutter;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is not available in this browser.");
      context.fillStyle = background || "#ffffff";
      context.fillRect(0, 0, width, height);

      for (let index = 0; index < files.length; index++) {
        const image = await loadImage(files[index]);
        const column = index % columns;
        const row = Math.floor(index / columns);
        const x = column * (size + gutter);
        const y = row * (size + gutter);
        const scale = Math.max(
          size / image.naturalWidth,
          size / image.naturalHeight,
        );
        const sourceWidth = size / scale;
        const sourceHeight = size / scale;
        const sourceX = (image.naturalWidth - sourceWidth) / 2;
        const sourceY = (image.naturalHeight - sourceHeight) / 2;
        context.drawImage(
          image,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          x,
          y,
          size,
          size,
        );
      }

      const blob = await canvasToBlob(canvas, "image/png");
      const url = URL.createObjectURL(blob);
      setResult({ blob, url, width, height, rows });
      downloadBlob(blob, "instagram-grid.png");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
      <div className="space-y-4">
        <div className="space-y-1">
          <OrderedFilePicker
            files={files}
            onFiles={(next) => setFiles(next.slice(0, 9))}
            accept="image/*"
            label="Drop up to nine images"
            hint="first image top-left"
          />
          <p className="text-[11px] text-muted">
            {files.length} of 9 images · next slots fill left to right, top to
            bottom.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FieldInput
            field={{
              key: "cell",
              label: "Cell size",
              type: "select",
              defaultValue: "640",
              options: [
                { value: "320", label: "320 px (960 px grid)" },
                { value: "640", label: "640 px (1920 px grid)" },
                { value: "1080", label: "1080 px (3240 px grid)" },
              ],
            }}
            value={cell}
            onChange={(value) => setCell(String(value))}
          />
          <FieldInput
            field={{
              key: "gap",
              label: "Gap",
              type: "number",
              defaultValue: 0,
              min: 0,
              max: 60,
              suffix: "px",
            }}
            value={gap}
            onChange={(value) => setGap(Number(value))}
          />
          <FieldInput
            field={{
              key: "background",
              label: "Gap colour",
              type: "color",
              defaultValue: "#ffffff",
            }}
            value={background}
            onChange={(value) => setBackground(String(value))}
          />
        </div>
        <RunButton
          onClick={() => void build()}
          loading={busy}
          disabled={!files.length}
        >
          Build grid
        </RunButton>
        <StatusLine error={error} />
        <p className="text-[11px] leading-relaxed text-muted">
          Images are centre-cropped into square cells, just like an Instagram
          profile grid. Use a 3×3 grid for a full nine-post set, or fewer images
          for a partial preview.
        </p>
      </div>

      <ResultCard
        title="Grid preview"
        meta={result ? `${result.width} × ${result.height}` : undefined}
      >
        {!result ? (
          <div className="p-3">
            <EmptyHint>
              <ImageIcon className="mx-auto mb-2 h-5 w-5" />
              Add images to compose a 3-column Instagram grid.
            </EmptyHint>
          </div>
        ) : (
          <div className="space-y-3 p-3">
            <img
              src={result.url}
              alt="Instagram grid preview"
              className="w-full rounded-lg border border-line"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-muted">
                {files.length} images · {result.rows} row
                {result.rows === 1 ? "" : "s"} · {formatBytes(result.blob.size)}
              </p>
              <button
                type="button"
                onClick={() => downloadBlob(result.blob, "instagram-grid.png")}
                className="depth-raised inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium hover:border-ink/30"
              >
                <Download className="h-3.5 w-3.5" /> Download PNG
              </button>
            </div>
          </div>
        )}
      </ResultCard>
    </div>
  );
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

function WhatsAppLinkTool() {
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(
    "Hi! I found you through your website.",
  );
  const clean = digitsOnly(phone);
  const link = clean
    ? `https://wa.me/${clean}${message.trim() ? `?text=${encodeURIComponent(message.trim())}` : ""}`
    : "";
  const [copied, setCopied] = useState(false);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <FieldInput
          field={{
            key: "phone",
            label: "Phone number with country code",
            type: "text",
            placeholder: "14155550123",
            help: "Digits only. Do not add +, spaces or dashes.",
          }}
          value={phone}
          onChange={(value) => setPhone(String(value))}
        />
        <FieldInput
          field={{
            key: "message",
            label: "Prefilled message",
            type: "textarea",
            defaultValue: "Hi! I found you through your website.",
            placeholder: "Optional message",
          }}
          value={message}
          onChange={(value) => setMessage(String(value))}
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!link}
            onClick={async () => {
              if (!link) return;
              const ok = await copyText(link);
              setCopied(ok);
              if (ok) setTimeout(() => setCopied(false), 1500);
              window.open(link, "_blank", "noopener,noreferrer");
            }}
            className="depth-ink inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-paper disabled:opacity-50"
          >
            <MessageCircle className="h-3.5 w-3.5" /> Open in WhatsApp
          </button>
          {link && (
            <button
              type="button"
              onClick={async () => {
                const ok = await copyText(link);
                setCopied(ok);
                if (ok) setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium hover:border-ink/30"
            >
              {copied ? "Link copied" : "Copy link"}
            </button>
          )}
        </div>
        <p className="text-[11px] leading-relaxed text-muted">
          wa.me links open a chat with the number you supply. No message is sent
          automatically — the visitor still has to press send. Numbers without a
          country code may open the wrong chat.
        </p>
      </div>

      <div className="space-y-2">
        <OutputPanel
          text={link}
          filename="whatsapp-link.txt"
          label="WhatsApp link"
          rows={8}
          placeholder="Add a phone number to build a link."
        />
        <div className="rounded-xl border border-line bg-paper/50 p-3 text-[11px] leading-relaxed text-muted">
          <p className="font-medium text-ink">How the link is built</p>
          <p className="mt-1 font-mono text-[10px] break-all">
            https://wa.me/&lt;digits&gt;?text=&lt;url-encoded-message&gt;
          </p>
          {clean && (
            <p className="mt-2">
              Using {clean.length} digits. If the number includes a leading zero
              after the country code, remove it.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function ShareLinksTool() {
  const [url, setUrl] = useState("https://utils.sbs");
  const [title, setTitle] = useState("utils — small browser tools");
  const [text, setText] = useState("A quiet toolbox of private browser tools.");

  const links = useMemo(() => {
    const encodedUrl = encodeURIComponent(url.trim());
    const encodedTitle = encodeURIComponent(title.trim());
    const encodedText = encodeURIComponent(
      `${text.trim()} ${url.trim()}`.trim(),
    );
    return [
      {
        name: "X",
        href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
      },
      {
        name: "Facebook",
        href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      },
      {
        name: "LinkedIn",
        href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      },
      {
        name: "Reddit",
        href: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
      },
      {
        name: "WhatsApp",
        href: `https://wa.me/?text=${encodedText}`,
      },
      {
        name: "Telegram",
        href: `https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(text.trim())}`,
      },
      {
        name: "Pinterest",
        href: `https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${encodedTitle}`,
      },
      {
        name: "Email",
        href: `mailto:?subject=${encodedTitle}&body=${encodedText}`,
      },
    ];
  }, [text, title, url]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <FieldInput
          field={{
            key: "url",
            label: "Page URL",
            type: "url",
            defaultValue: "https://utils.sbs",
          }}
          value={url}
          onChange={(value) => setUrl(String(value))}
        />
        <FieldInput
          field={{
            key: "title",
            label: "Title",
            type: "text",
            defaultValue: "utils — small browser tools",
          }}
          value={title}
          onChange={(value) => setTitle(String(value))}
        />
        <FieldInput
          field={{
            key: "text",
            label: "Share text",
            type: "textarea",
            defaultValue: "A quiet toolbox of private browser tools.",
            placeholder: "Optional caption",
          }}
          value={text}
          onChange={(value) => setText(String(value))}
        />
        {typeof navigator !== "undefined" && "share" in navigator && (
          <button
            type="button"
            onClick={() => {
              void navigator.share({ title, text, url }).catch(() => undefined);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium hover:border-ink/30"
          >
            <Share2 className="h-3.5 w-3.5" /> Use device share sheet
          </button>
        )}
        <p className="text-[11px] leading-relaxed text-muted">
          Links open the platform&apos;s own share composer. Some networks cache
          or rewrite the preview from the destination page&apos;s metadata, so
          the text you enter may be shortened.
        </p>
      </div>

      <ResultCard title="Share links">
        <div className="space-y-1.5 p-3">
          {links.map((link) => (
            <div
              key={link.name}
              className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2"
            >
              <span className="w-20 shrink-0 text-xs font-medium">
                {link.name}
              </span>
              <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-muted">
                {link.href}
              </span>
              <CopyButton text={link.href} />
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer noopener"
                className="rounded p-1 text-muted hover:text-ink"
                aria-label={`Open ${link.name} share link`}
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      </ResultCard>
    </div>
  );
}

function youtubeId(input: string): string | null {
  const value = input.trim();
  if (!value) return null;
  if (/^[a-z0-9_-]{11}$/i.test(value)) return value;
  try {
    const url = new URL(value.startsWith("http") ? value : `https://${value}`);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be")
      return url.pathname.split("/").filter(Boolean)[0]?.slice(0, 11) ?? null;
    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      const fromQuery = url.searchParams.get("v");
      if (fromQuery) return fromQuery.slice(0, 11);
      const parts = url.pathname.split("/").filter(Boolean);
      if (["shorts", "embed", "live", "v"].includes(parts[0] ?? ""))
        return parts[1]?.slice(0, 11) ?? null;
    }
  } catch {
    return null;
  }
  return null;
}

function YouTubeThumbnailTool() {
  const [input, setInput] = useState("");
  const id = youtubeId(input);
  const thumbnails = id
    ? [
        { name: "Maximum resolution", key: "maxresdefault" },
        { name: "Standard definition", key: "sddefault" },
        { name: "High quality", key: "hqdefault" },
        { name: "Medium quality", key: "mqdefault" },
      ]
    : [];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <FieldInput
          field={{
            key: "url",
            label: "YouTube URL or video ID",
            type: "url",
            placeholder: "https://www.youtube.com/watch?v=…",
          }}
          value={input}
          onChange={(value) => setInput(String(value))}
        />
        <span
          className={
            id
              ? "rounded-lg border border-line bg-lime/40 px-3 py-2 font-mono text-[11px]"
              : "rounded-lg border border-line bg-paper/50 px-3 py-2 font-mono text-[11px] text-muted"
          }
        >
          {id ? `ID ${id}` : "No video ID yet"}
        </span>
      </div>

      {!id ? (
        <EmptyHint>
          <Youtube className="mx-auto mb-2 h-5 w-5" />
          Paste a watch, share, Shorts or embed URL to see its thumbnails.
        </EmptyHint>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {thumbnails.map((thumb) => {
            const src = `https://i.ytimg.com/vi/${id}/${thumb.key}.jpg`;
            return (
              <ResultCard key={thumb.key} title={thumb.name} meta={thumb.key}>
                <div className="space-y-2 p-3">
                  <img
                    src={src}
                    alt={`${thumb.name} thumbnail`}
                    className="w-full rounded-lg border border-line bg-paper"
                    loading="lazy"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const response = await fetch(src);
                          if (!response.ok) throw new Error("Unavailable");
                          const blob = await response.blob();
                          downloadBlob(blob, `${id}-${thumb.key}.jpg`);
                        } catch {
                          window.open(src, "_blank", "noopener,noreferrer");
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30"
                    >
                      <Download className="h-3 w-3" /> Download
                    </button>
                    <a
                      href={src}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium hover:border-ink/30"
                    >
                      <ExternalLink className="h-3 w-3" /> Open
                    </a>
                  </div>
                </div>
              </ResultCard>
            );
          })}
        </div>
      )}
      <p className="text-[11px] leading-relaxed text-muted">
        Thumbnails are served by i.ytimg.com. Maximum-resolution images do not
        exist for every video; if one is missing, try a smaller size. Downloads
        depend on the image host allowing cross-origin requests, so the Open
        option is always available.
      </p>
    </div>
  );
}

function YouTubeTimestampTool() {
  const [input, setInput] = useState("");
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(1);
  const [seconds, setSeconds] = useState(30);
  const id = youtubeId(input);
  const total = Math.max(
    0,
    Math.round(hours) * 3600 + Math.round(minutes) * 60 + Math.round(seconds),
  );
  const shortLink = id ? `https://youtu.be/${id}?t=${total}` : "";
  const longLink = id
    ? `https://www.youtube.com/watch?v=${id}&t=${total}s`
    : "";

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <FieldInput
          field={{
            key: "url",
            label: "YouTube URL or video ID",
            type: "url",
            placeholder: "https://www.youtube.com/watch?v=…",
          }}
          value={input}
          onChange={(value) => setInput(String(value))}
        />
        <div className="grid grid-cols-3 gap-3">
          <FieldInput
            field={{
              key: "h",
              label: "Hours",
              type: "number",
              defaultValue: 0,
              min: 0,
              max: 99,
            }}
            value={hours}
            onChange={(value) => setHours(Number(value))}
          />
          <FieldInput
            field={{
              key: "m",
              label: "Minutes",
              type: "number",
              defaultValue: 1,
              min: 0,
              max: 59,
            }}
            value={minutes}
            onChange={(value) => setMinutes(Number(value))}
          />
          <FieldInput
            field={{
              key: "s",
              label: "Seconds",
              type: "number",
              defaultValue: 30,
              min: 0,
              max: 59,
            }}
            value={seconds}
            onChange={(value) => setSeconds(Number(value))}
          />
        </div>
        <div className="rounded-lg border border-line bg-paper/50 px-3 py-2 text-[11px] text-muted">
          Starts at{" "}
          <span className="font-mono text-ink">
            {Math.floor(total / 3600)}h{" "}
            {String(Math.floor((total % 3600) / 60)).padStart(2, "0")}m{" "}
            {String(total % 60).padStart(2, "0")}s
          </span>{" "}
          ({total.toLocaleString()} seconds).
        </div>
        <p className="text-[11px] leading-relaxed text-muted">
          Timestamp links work on the watch page, in embeds and on mobile. The
          short youtu.be form is handy for sharing; the long form is easier to
          add to an existing URL.
        </p>
      </div>

      <div className="space-y-2">
        <OutputPanel
          text={shortLink}
          filename="youtube-timestamp.txt"
          label="Short link"
          rows={3}
          placeholder="Paste a video URL to build a timestamp link."
        />
        <OutputPanel
          text={longLink}
          filename="youtube-timestamp-long.txt"
          label="Watch link"
          rows={3}
        />
        {id && (
          <div className="flex justify-end">
            <a
              href={shortLink}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium hover:border-ink/30"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Test link
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

function YouTubeEmbedTool() {
  const [input, setInput] = useState("");
  const [width, setWidth] = useState(560);
  const [height, setHeight] = useState(315);
  const [start, setStart] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [controls, setControls] = useState(true);
  const [loop, setLoop] = useState(false);
  const [privacy, setPrivacy] = useState(true);
  const [copied, setCopied] = useState(false);
  const id = youtubeId(input);

  const params = new URLSearchParams();
  if (start > 0) params.set("start", String(start));
  if (autoplay) params.set("autoplay", "1");
  if (!controls) params.set("controls", "0");
  if (loop && id) {
    params.set("loop", "1");
    params.set("playlist", id);
  }
  const query = params.toString();
  const origin = privacy
    ? "https://www.youtube-nocookie.com"
    : "https://www.youtube.com";
  const src = id ? `${origin}/embed/${id}${query ? `?${query}` : ""}` : "";
  const code = src
    ? `<iframe width="${width}" height="${height}" src="${src}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`
    : "";

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <FieldInput
          field={{
            key: "url",
            label: "YouTube URL or video ID",
            type: "url",
            placeholder: "https://www.youtube.com/watch?v=…",
          }}
          value={input}
          onChange={(value) => setInput(String(value))}
        />
        <div className="grid grid-cols-2 gap-3">
          <FieldInput
            field={{
              key: "width",
              label: "Width",
              type: "number",
              defaultValue: 560,
              min: 200,
              max: 1920,
              suffix: "px",
            }}
            value={width}
            onChange={(value) => setWidth(Number(value))}
          />
          <FieldInput
            field={{
              key: "height",
              label: "Height",
              type: "number",
              defaultValue: 315,
              min: 120,
              max: 1080,
              suffix: "px",
            }}
            value={height}
            onChange={(value) => setHeight(Number(value))}
          />
          <FieldInput
            field={{
              key: "start",
              label: "Start at",
              type: "number",
              defaultValue: 0,
              min: 0,
              suffix: "sec",
            }}
            value={start}
            onChange={(value) => setStart(Number(value))}
          />
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            ["Autoplay", autoplay, setAutoplay] as const,
            ["Show controls", controls, setControls] as const,
            ["Loop", loop, setLoop] as const,
            ["Privacy-enhanced domain", privacy, setPrivacy] as const,
          ].map(([label, value, setter]) => (
            <label
              key={label}
              className="flex h-10 cursor-pointer items-center gap-2.5 rounded-lg border border-line bg-card px-3 text-xs text-muted"
            >
              <input
                type="checkbox"
                checked={value}
                onChange={(event) => setter(event.target.checked)}
                className="h-4 w-4 rounded border-line accent-ink"
              />
              {label}
            </label>
          ))}
        </div>
        {src && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                const ok = await copyText(code);
                setCopied(ok);
                if (ok) setTimeout(() => setCopied(false), 1500);
              }}
              className="depth-ink inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-paper"
            >
              {copied ? "Embed code copied" : "Copy embed code"}
            </button>
            <DownloadTextButton text={code} filename="youtube-embed.html" />
          </div>
        )}
        <p className="text-[11px] leading-relaxed text-muted">
          Autoplay usually requires the video to be muted first. The
          privacy-enhanced domain avoids setting YouTube cookies until the
          player starts. Loop needs the playlist parameter, which this tool adds
          automatically.
        </p>
      </div>

      <div className="space-y-3">
        {!src ? (
          <EmptyHint>
            <Youtube className="mx-auto mb-2 h-5 w-5" />
            Paste a video URL to generate an iframe embed.
          </EmptyHint>
        ) : (
          <>
            <ResultCard title="Live preview">
              <div className="p-3">
                <div className="aspect-video overflow-hidden rounded-lg border border-line bg-ink/5">
                  <iframe
                    src={src}
                    title="YouTube embed preview"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              </div>
            </ResultCard>
            <OutputPanel
              text={code}
              filename="youtube-embed.html"
              label="Embed code"
              rows={8}
              mime="text/html;charset=utf-8"
            />
          </>
        )}
      </div>
    </div>
  );
}

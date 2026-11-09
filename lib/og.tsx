import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { categories } from "@/lib/registry";
import { categoryTheme } from "@/lib/category-theme";
import { CategoryIcon } from "@/components/icon";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

type SocialImageOptions = {
  eyebrow: string;
  title: string;
  description: string;
  accent: string;
  meta: string;
  activeCategory?: string;
  variant?: "landing" | "page";
};

const TILE = 62;
const GAP = 8;
const OFFSET = (TILE + GAP) / 2;

let assetCache: Promise<{
  serif: ArrayBuffer;
  serifItalic: ArrayBuffer;
  mascot: string;
}> | null = null;

async function loadAssets() {
  assetCache ??= Promise.all([
    readFile(
      join(process.cwd(), "assets/fonts/instrument-serif-400.woff"),
    ),
    readFile(
      join(process.cwd(), "assets/fonts/instrument-serif-400-italic.woff"),
    ),
    readFile(join(process.cwd(), "public/mascot.png")),
  ]).then(([serifBuffer, serifItalicBuffer, mascotBuffer]) => ({
    serif: serifBuffer.buffer.slice(
      serifBuffer.byteOffset,
      serifBuffer.byteOffset + serifBuffer.byteLength,
    ) as ArrayBuffer,
    serifItalic: serifItalicBuffer.buffer.slice(
      serifItalicBuffer.byteOffset,
      serifItalicBuffer.byteOffset + serifItalicBuffer.byteLength,
    ) as ArrayBuffer,
    mascot: `data:image/png;base64,${mascotBuffer.toString("base64")}`,
  }));
  return assetCache;
}

function Honeycomb({ activeCategory }: { activeCategory?: string }) {
  const tiles = categories.map((category) => ({
    slug: category.slug,
    icon: category.icon,
    theme: categoryTheme(category.slug),
  }));
  const items = [...tiles, null];
  const rows = Array.from({ length: 6 }, (_, rowIndex) =>
    items.slice(rowIndex * 5, rowIndex * 5 + 5),
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: GAP,
        width: 5 * TILE + 4 * GAP + OFFSET,
      }}
    >
      {rows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          style={{
            display: "flex",
            gap: GAP,
            marginLeft: rowIndex % 2 === 1 ? OFFSET : 0,
          }}
        >
          {row.map((tile, tileIndex) => {
            if (!tile) {
              return (
                <div
                  key="count"
                  style={{
                    width: TILE,
                    height: TILE,
                    borderRadius: 16,
                    backgroundColor: "#1c1813",
                    backgroundImage:
                      "linear-gradient(145deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.02) 45%, rgba(0,0,0,0.35) 100%)",
                    color: "#f4cf6a",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow:
                      "inset 0 2px 0 rgba(255,255,255,0.2), inset 0 -3px 7px rgba(0,0,0,0.35), 0 10px 20px -14px rgba(28,24,19,0.5)",
                  }}
                >
                  <span style={{ fontSize: 23, lineHeight: 1 }}>584</span>
                  <span
                    style={{
                      marginTop: 2,
                      fontSize: 8,
                      letterSpacing: 1,
                      textTransform: "uppercase",
                      color: "#fbf8f3",
                    }}
                  >
                    tools
                  </span>
                </div>
              );
            }

            const active = tile.slug === activeCategory;

            return (
              <div
                key={tile.slug}
                style={{
                  width: TILE,
                  height: TILE,
                  borderRadius: 16,
                  backgroundColor: tile.theme.tile,
                  backgroundImage:
                    "linear-gradient(145deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.04) 46%, rgba(0,0,0,0.22) 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ffffff",
                  border: active
                    ? "3px solid #1c1813"
                    : "1px solid rgba(255,255,255,0.28)",
                  boxShadow: active
                    ? "inset 0 2px 0 rgba(255,255,255,0.45), inset 0 -3px 7px rgba(0,0,0,0.22), 0 12px 24px -12px rgba(28,24,19,0.6)"
                    : "inset 0 2px 0 rgba(255,255,255,0.4), inset 0 -3px 7px rgba(0,0,0,0.18), 0 10px 20px -14px rgba(28,24,19,0.4)",
                }}
              >
                <div style={{ display: "flex", width: 34, height: 34, alignItems: "center", justifyContent: "center" }}>
                  <CategoryIcon name={tile.icon} className="" />
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export async function createSocialImage({
  eyebrow,
  title,
  description,
  accent,
  meta,
  activeCategory,
  variant = "page",
}: SocialImageOptions) {
  const { serif, serifItalic, mascot } = await loadAssets();
  const landing = variant === "landing";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#fbf8f3",
          color: "#1c1813",
          padding: "46px 56px",
          position: "relative",
          fontFamily: "Instrument Serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -180,
            top: -220,
            width: 620,
            height: 620,
            borderRadius: 999,
            backgroundColor: accent,
            opacity: 0.18,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -80,
            bottom: -120,
            width: 320,
            height: 320,
            borderRadius: 999,
            border: "1px solid rgba(28,24,19,0.08)",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mascot}
              alt=""
              width={58}
              height={58}
              style={{ objectFit: "contain" }}
            />
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                fontSize: 32,
                fontWeight: 700,
                letterSpacing: -1.5,
              }}
            >
              utils
              <span style={{ color: "#c2410c" }}>.sbs</span>
            </div>
          </div>
          <div
            style={{
              fontSize: 14,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: "#746c61",
            }}
          >
            {eyebrow}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 28,
            flex: 1,
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: landing ? 610 : 620,
              maxWidth: 620,
            }}
          >
            <div
              style={{
                fontSize: landing ? (title.length > 34 ? 64 : 78) : 82,
                lineHeight: 0.94,
                letterSpacing: -2.5,
              }}
            >
              {title}
            </div>
            <div
              style={{
                marginTop: 22,
                fontSize: landing ? 23 : 25,
                lineHeight: 1.35,
                color: "#746c61",
                maxWidth: 600,
              }}
            >
              {description}
            </div>
          </div>

          <div style={{ display: "flex", flexShrink: 0 }}>
            <Honeycomb activeCategory={activeCategory} />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px dashed #d9d0c5",
            paddingTop: 16,
            fontSize: 13,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "#746c61",
            position: "relative",
          }}
        >
          <span>{meta}</span>
          <span>Runs on-device · No uploads · Free</span>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        {
          name: "Instrument Serif",
          data: serif,
          weight: 400,
          style: "normal",
        },
        {
          name: "Instrument Serif",
          data: serifItalic,
          weight: 400,
          style: "italic",
        },
      ],
    },
  );
}

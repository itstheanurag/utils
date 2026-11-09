import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

type SocialImageOptions = {
  eyebrow: string;
  title: string;
  description: string;
  accent: string;
  meta: string;
};

async function loadFont(path: string) {
  const buffer = await readFile(join(process.cwd(), path));
  return buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength,
  ) as ArrayBuffer;
}

let fontCache: Promise<{ serif: ArrayBuffer; serifItalic: ArrayBuffer }> | null =
  null;

function loadFonts() {
  fontCache ??= Promise.all([
    loadFont("assets/fonts/instrument-serif-400.woff"),
    loadFont("assets/fonts/instrument-serif-400-italic.woff"),
  ]).then(([serif, serifItalic]) => ({ serif, serifItalic }));
  return fontCache;
}

export async function createSocialImage({
  eyebrow,
  title,
  description,
  accent,
  meta,
}: SocialImageOptions) {
  const { serif, serifItalic } = await loadFonts();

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
          padding: "56px 64px",
          position: "relative",
          fontFamily: "Instrument Serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -150,
            top: -190,
            width: 520,
            height: 520,
            borderRadius: 999,
            backgroundColor: accent,
            opacity: 0.22,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 90,
            top: 40,
            width: 200,
            height: 200,
            borderRadius: 999,
            border: "1px solid rgba(28,24,19,0.12)",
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
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 12,
                backgroundColor: "#1c1813",
                color: "#f4cf6a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 26,
              }}
            >
              u
            </div>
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
              fontSize: 15,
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
            flexDirection: "column",
            maxWidth: 950,
            position: "relative",
          }}
        >
          <div
            style={{
              fontSize: title.length > 34 ? 72 : 92,
              lineHeight: 0.95,
              letterSpacing: -2.5,
            }}
          >
            {title}
          </div>
          <div
            style={{
              marginTop: 24,
              fontSize: 27,
              lineHeight: 1.35,
              color: "#746c61",
              maxWidth: 800,
            }}
          >
            {description}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px dashed #d9d0c5",
            paddingTop: 18,
            fontSize: 14,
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

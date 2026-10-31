import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  FileText,
  Image as ImageIcon,
  Palette,
  ShieldCheck,
  Sparkles,
  Zap,
  LockKeyhole,
  Globe2,
  Search,
  QrCode,
  Braces,
  Video,
} from "lucide-react";
import { ToolCard } from "@/components/tool-card";
import { CategoryCard } from "@/components/category-card";
import { CategoryIcon } from "@/components/icon";
import {
  categories,
  categoryBySlug,
  toolBySlug,
  toolBySlug as bySlug,
  TOOL_COUNT,
} from "@/lib/registry";

const popularSlugs = [
  "image-compressor",
  "merge-pdf",
  "json-formatter",
  "color-picker",
  "qr-code-generator",
  "video-trimmer",
  "contrast-checker",
  "instagram-post-mockup",
  "srt-to-vtt",
  "bmi-calculator",
  "password-generator",
  "heic-to-jpg",
];

const picks = popularSlugs.map((slug) => bySlug.get(slug)).filter(Boolean);
const featured =
  picks.length >= 8
    ? picks.slice(0, 8)
    : [
        ...picks,
        ...Array.from(bySlug.values())
          .filter(
            (tool) =>
              tool.badge === "popular" && !popularSlugs.includes(tool.slug),
          )
          .slice(0, 8 - picks.length),
      ];

const counts = new Map<string, number>();
for (const category of categories) counts.set(category.slug, 0);

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-ink/10">
        <div
          className="absolute inset-0 paper-grid opacity-70"
          aria-hidden="true"
        />
        <div
          className="absolute -right-32 top-10 h-[520px] w-[520px] rounded-full bg-lime/25 blur-[100px]"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-[1400px] gap-14 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.07fr_0.93fr] lg:items-center lg:px-8 lg:pb-24 lg:pt-20">
          <div className="fade-up">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-card/80 px-3 py-1.5 text-xs">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-deep opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-deep" />
              </span>
              <span className="font-medium">{TOOL_COUNT} tools</span>
              <span className="text-muted">
                across {categories.length} categories
              </span>
              <span className="hidden h-3 w-px bg-line sm:block" />
              <span className="hidden text-muted sm:inline">zero uploads</span>
            </div>

            <h1 className="serif text-[clamp(3.4rem,8.2vw,7.2rem)] leading-[0.86] tracking-[-0.045em]">
              Every tool.
              <br />
              <span className="relative inline-block">
                One tab
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  height="14"
                  viewBox="0 0 300 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 10.5C74 3.5 201 3.5 297 8"
                    stroke="#a8d92e"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="text-muted/50">.</span>
            </h1>

            <p className="mt-8 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
              A working shelf of {TOOL_COUNT} browser-native utilities for
              images, PDFs, video, audio, data, colour, code and the small
              decisions in between. Open a tool, get the job done, close the
              tab.
            </p>

            <form
              action="/tools"
              className="mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-ink/15 bg-card p-1.5 shadow-[0_20px_50px_-32px_rgba(20,21,15,0.4)]"
            >
              <Search className="ml-3 h-5 w-5 shrink-0 text-muted" />
              <input
                name="q"
                type="search"
                placeholder="What do you need to do?"
                className="h-11 w-full bg-transparent px-1 text-[15px] outline-none placeholder:text-muted/65"
                aria-label="Search all tools"
              />
              <button
                type="submit"
                className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-medium text-paper transition hover:bg-ink-soft"
              >
                Search
                <ArrowRight className="h-4 w-4 text-lime" />
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-muted">Popular:</span>
              {[
                "compress image",
                "merge PDF",
                "JSON formatter",
                "contrast checker",
                "QR code",
              ].map((item) => (
                <Link
                  key={item}
                  href={`/tools?q=${encodeURIComponent(item)}`}
                  className="rounded-full border border-line bg-card px-3 py-1.5 text-muted transition hover:border-ink/30 hover:text-ink"
                >
                  {item}
                </Link>
              ))}
            </div>

            <div className="mt-10 grid max-w-xl grid-cols-3 divide-x divide-ink/10 border-y border-ink/10 py-4">
              {[
                [TOOL_COUNT, "browser tools"],
                [categories.length, "categories"],
                ["0", "files uploaded"],
              ].map(([value, label]) => (
                <div key={label} className="px-4 first:pl-0">
                  <p className="serif text-3xl leading-none">{value}</p>
                  <p className="mt-1.5 text-[11px] text-muted">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div
            className="relative mx-auto hidden w-full max-w-[500px] lg:block"
            aria-hidden="true"
          >
            <div className="absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink/10" />
            <div className="absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-ink/15" />
            <div className="absolute left-1/2 top-1/2 h-[250px] w-[250px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/70" />
            <div className="spin-slow absolute left-1/2 top-1/2 flex h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 items-start justify-center">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 bg-card">
                <Sparkles className="h-4 w-4" />
              </span>
            </div>

            <div className="absolute left-0 top-6 w-[245px] -rotate-6 rounded-2xl border border-ink/15 bg-card p-4 shadow-[0_24px_60px_-24px_rgba(20,21,15,0.35)]">
              <div className="flex items-center justify-between">
                <span className="mono-label text-muted">Image / resize</span>
                <ImageIcon className="h-4 w-4" />
              </div>
              <div className="mt-4 overflow-hidden rounded-lg border border-ink/10">
                <div className="checkerboard flex h-28 items-center justify-center">
                  <div className="h-16 w-24 rounded-sm bg-gradient-to-br from-lime to-sky shadow-md" />
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px]">
                <span className="text-muted">2400 × 1600</span>
                <span className="rounded-full bg-lime px-2 py-0.5 font-medium">
                  1200 × 800
                </span>
              </div>
            </div>

            <div className="absolute bottom-16 right-0 w-[260px] rotate-3 rounded-2xl border border-ink/15 bg-ink p-4 text-paper shadow-[0_28px_70px_-28px_rgba(20,21,15,0.55)]">
              <div className="flex items-center justify-between">
                <span className="mono-label text-paper/40">JSON / format</span>
                <Braces className="h-4 w-4 text-lime" />
              </div>
              <pre className="mt-3 overflow-hidden font-mono text-[10px] leading-relaxed text-paper/70">
                <span className="text-lime">{`{`}</span>
                {`\n  "name": "toolhaus",\n  "tools": `}
                <span className="text-lime">{TOOL_COUNT}</span>
                {`,\n  "uploads": `}
                <span className="text-coral">0</span>
                {`\n`}
                <span className="text-lime">{`}`}</span>
              </pre>
            </div>

            <div className="absolute bottom-0 left-8 w-[220px] -rotate-2 rounded-2xl border border-ink/15 bg-sky p-4 shadow-[0_20px_50px_-24px_rgba(20,21,15,0.3)]">
              <div className="flex items-center justify-between">
                <span className="mono-label text-ink/50">Contrast</span>
                <Palette className="h-4 w-4" />
              </div>
              <div className="mt-3 flex gap-2">
                <div className="h-14 flex-1 rounded-lg bg-ink" />
                <div className="h-14 flex-1 rounded-lg bg-lime" />
              </div>
              <p className="mt-3 flex items-center gap-2 text-[11px]">
                <span className="rounded-full bg-ink px-2 py-0.5 text-paper">
                  12.4:1
                </span>{" "}
                AAA pass
              </p>
            </div>

            <div className="absolute right-4 top-0 flex flex-col items-center rounded-full border border-ink/15 bg-card px-3 py-4 shadow-lg">
              <QrCode className="h-5 w-5" />
              <span className="mt-2 [writing-mode:vertical-rl] font-mono text-[9px] tracking-[0.18em] text-muted">
                SCAN ME
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="marquee overflow-hidden border-b border-ink/10 bg-lime py-3">
        <div className="marquee-track flex w-max items-center gap-0">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center">
              {categories.map((category) => (
                <span
                  key={`${copy}-${category.slug}`}
                  className="flex items-center gap-3 px-5 text-[12px] font-medium uppercase tracking-[0.13em] text-ink/80"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-ink/60" />
                  {category.name}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mono-label text-muted">Start here</p>
            <h2 className="serif mt-3 text-4xl tracking-[-0.03em] sm:text-5xl">
              Tools people reach for.
            </h2>
          </div>
          <Link
            href="/tools"
            className="group inline-flex items-center gap-2 text-sm font-medium"
          >
            All {TOOL_COUNT} tools
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-ink/20 transition group-hover:bg-ink group-hover:text-paper">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
        <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map(
            (tool) => tool && <ToolCard key={tool.slug} tool={tool} />,
          )}
        </div>
      </section>

      <section className="border-y border-ink/10 bg-paper-2/70">
        <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <p className="mono-label text-muted">The full shelf</p>
              <h2 className="serif mt-3 text-4xl leading-[0.95] tracking-[-0.03em] sm:text-5xl">
                {categories.length} categories.
                <br />
                No filler.
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
                Image plumbing, PDF surgery, caption timing, salary maths,
                colour decisions. Every tool is a small, focused thing that
                should just work.
              </p>
              <Link
                href="/categories"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-medium text-paper transition hover:bg-ink-soft"
              >
                Browse by category{" "}
                <ArrowUpRight className="h-3.5 w-3.5 text-lime" />
              </Link>
              <div className="mt-10 hidden rounded-2xl border border-ink/10 bg-card p-5 lg:block">
                <div className="flex items-center gap-2 text-[13px] font-medium">
                  <LockKeyhole className="h-4 w-4" /> Local by architecture
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Files are read with browser APIs. There is no upload endpoint
                  to send them to.
                </p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {categories.map((category) => (
                <CategoryCard
                  key={category.slug}
                  category={category}
                  count={categoryCount(category.slug)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="relative overflow-hidden rounded-[2rem] border border-ink/15 bg-ink text-paper">
          <div
            className="absolute inset-0 dot-grid opacity-[0.16]"
            aria-hidden="true"
          />
          <div
            className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-lime/20 blur-[80px]"
            aria-hidden="true"
          />
          <div className="relative grid gap-12 p-7 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:p-14">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime text-ink">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <p className="mono-label mt-6 text-paper/40">Private by design</p>
              <h2 className="serif mt-3 text-4xl leading-[0.95] tracking-[-0.03em] sm:text-5xl">
                Your files never
                <br />
                leave the room.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-paper/60">
                No uploads. No accounts. No “processing on our servers”.
                Everything here is built on canvas, Web Audio, Web Crypto and
                local JavaScript. Close the tab and nothing remains.
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                {[
                  [LockKeyhole, "No uploads"],
                  [Zap, "Instant"],
                  [Globe2, "Works offline*"],
                ].map(([Icon, label]) => {
                  const IconComponent = Icon as typeof LockKeyhole;
                  return (
                    <span
                      key={label as string}
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-paper/70"
                    >
                      <IconComponent className="h-3.5 w-3.5 text-lime" />{" "}
                      {label as string}
                    </span>
                  );
                })}
              </div>
              <p className="mt-3 text-[10px] text-paper/30">
                *After the first load.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                [
                  "01",
                  "Open a tool",
                  "Pick from the shelf. No sign-up gate, no onboarding tour.",
                ],
                [
                  "02",
                  "Add your thing",
                  "Drop a file, paste text or type a number. It stays on your device.",
                ],
                [
                  "03",
                  "Do the work",
                  "Runs in your browser using native web APIs.",
                ],
                [
                  "04",
                  "Take the result",
                  "Download, copy, or just close the tab. Nothing is retained.",
                ],
              ].map(([number, title, body]) => (
                <div
                  key={number}
                  className="rounded-2xl border border-white/12 bg-white/[0.045] p-5"
                >
                  <p className="font-mono text-[10px] text-lime">{number}</p>
                  <h3 className="mt-5 text-[15px] font-medium">{title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-paper/50">
                    {body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-lime">
        <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-8 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8 lg:py-20">
          <div>
            <p className="mono-label text-ink/55">
              No account. No upload. No catch.
            </p>
            <h2 className="serif mt-3 max-w-2xl text-4xl leading-[0.95] tracking-[-0.035em] sm:text-6xl">
              Find the tool you need, <span className="italic">right now.</span>
            </h2>
          </div>
          <Link
            href="/tools"
            className="group flex shrink-0 items-center gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-sm font-medium text-paper transition hover:bg-ink-soft"
          >
            Open the toolbox
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lime text-ink transition group-hover:rotate-45">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}

function categoryCount(slug: string) {
  let count = 0;
  for (const tool of toolBySlug.values()) if (tool.category === slug) count++;
  return count;
}

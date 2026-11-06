import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Monitor,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { CategoryIcon } from "@/components/icon";
import { SearchButton } from "@/components/search";
import { ToolCard } from "@/components/tool-card";
import { categoryTheme } from "@/lib/category-theme";
import {
  categories,
  categoryBySlug,
  toolBySlug,
  TOOL_COUNT,
} from "@/lib/registry";

const heroChips = ["image", "video", "pdf", "developer", "utility"];

const featuredCategorySlugs = [
  "image",
  "pdf",
  "video",
  "developer",
  "data",
  "color",
  "calculator",
  "security",
];

const popularSlugs = [
  "image-compressor",
  "merge-pdf",
  "video-trimmer",
  "json-formatter",
  "contrast-checker",
  "qr-code-generator",
  "bmi-calculator",
  "password-generator",
];

const features = [
  {
    icon: Zap,
    title: "Instant & free",
    body: "Every tool opens immediately. No sign-up gate, no paywall, no install.",
    tint: "#ede7ff",
    color: "#6d3df5",
  },
  {
    icon: Monitor,
    title: "Works in your browser",
    body: "Processing happens on your device with native web APIs, not a server.",
    tint: "#e0efff",
    color: "#2563eb",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    body: "No uploads, no accounts, no tracking. Close the tab and it is gone.",
    tint: "#dcfce7",
    color: "#0f9f6e",
  },
  {
    icon: Heart,
    title: "For everyone",
    body: "Developers, designers, students and anyone with a small job to finish.",
    tint: "#ffe4e6",
    color: "#e11d48",
  },
];

const heroCategories = heroChips
  .map((slug) => categoryBySlug.get(slug))
  .filter((category): category is NonNullable<typeof category> =>
    Boolean(category),
  );

const featuredCategories = featuredCategorySlugs
  .map((slug) => categoryBySlug.get(slug))
  .filter((category): category is NonNullable<typeof category> =>
    Boolean(category),
  );



const popular = popularSlugs
  .map((slug) => toolBySlug.get(slug))
  .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-paper">
        <div
          className="absolute inset-0 paper-grid opacity-25"
          aria-hidden="true"
        />

        <div className="fade-up relative mx-auto max-w-3xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-20 lg:pb-24 lg:pt-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand">
            <Sparkles className="h-3.5 w-3.5" />
            {TOOL_COUNT} free tools
            <span className="font-normal text-brand/60">
              across {categories.length} categories
            </span>
          </div>

          <h1 className="mt-6 text-[clamp(3.6rem,7.2vw,6.8rem)] font-bold leading-[0.9] tracking-[-0.065em]">
            Tools for
            <br />
            <span className="text-brand">everything.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
            A single hub for all your online tools — developer utilities, image
            editors, PDF work, video, data and the small jobs in between.
          </p>

          <div className="mx-auto mt-8 max-w-xl">
            <SearchButton variant="hero" />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {heroCategories.map((category) => (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-medium text-muted shadow-sm transition hover:-translate-y-0.5 hover:border-brand/25 hover:text-ink"
              >
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-md"
                  style={{ backgroundColor: `${category.accent}55` }}
                >
                  <CategoryIcon
                    name={category.icon}
                    className="h-3 w-3 text-ink"
                  />
                </span>
                {category.name}
              </Link>
            ))}
            <Link
              href="/categories"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-brand hover:text-brand-deep"
            >
              All categories <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-line/70 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mono-label text-brand">Start anywhere</p>
            <h2 className="mt-3 text-4xl font-bold leading-[0.95] tracking-[-0.045em] sm:text-5xl">
              Explore our tools
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              Browse by category or jump straight to the job in front of you.
              Every shelf works the same way: open it, use it, close the tab.
            </p>
          </div>

          <div className="mt-11 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCategories.map((category) => {
              const style = categoryTheme(category.slug);
              return (
                <Link
                  key={category.slug}
                  href={`/category/${category.slug}`}
                  className="group relative flex flex-col rounded-[1.35rem] border border-ink/[0.035] p-5 transition duration-200 hover:-translate-y-1 hover:shadow-[0_22px_45px_-28px_rgba(28,24,19,0.4)]"
                  style={{ backgroundColor: style.card }}
                >
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-[0.9rem] text-white"
                    style={{
                      background: style.tile,
                      boxShadow: `0 10px 20px -12px ${style.shadow}`,
                    }}
                  >
                    <CategoryIcon name={category.icon} className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 flex items-center gap-1.5 text-[16px] font-semibold tracking-[-0.02em]">
                    {category.name} Tools
                    <ArrowRight className="h-4 w-4 text-brand transition duration-200 group-hover:translate-x-1" />
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-[12.5px] leading-relaxed text-ink/55">
                    {category.description}
                  </p>
                </Link>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/categories"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-ink"
            >
              Explore all {categories.length} categories
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line bg-paper transition group-hover:bg-brand group-hover:text-white">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mono-label text-brand">Popular right now</p>
              <h2 className="mt-3 text-4xl font-bold leading-[0.95] tracking-[-0.045em] sm:text-5xl">
                The top shelf
              </h2>
            </div>
            <Link
              href="/categories"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-ink"
            >
              All {categories.length} categories
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line bg-white transition group-hover:bg-brand group-hover:text-white">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>

          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map(
              (tool) =>
                tool && (
                  <ToolCard
                    key={tool.slug}
                    tool={tool}
                    href={`/category/${tool.category}`}
                  />
                ),
            )}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper-2/45">
        <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mono-label text-brand">Why utils.sbs</p>
            <h2 className="mt-3 text-4xl font-bold leading-[0.95] tracking-[-0.045em] sm:text-5xl">
              Small tools, done properly.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              No account to create, no file to upload, no feature held behind a
              plan. Just the utility you came for.
            </p>
          </div>

          <div className="mt-11 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-[1.5rem] border border-line bg-white p-6 text-center"
                >
                  <span
                    className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
                    style={{ backgroundColor: feature.tint }}
                  >
                    <Icon
                      className="h-5 w-5"
                      style={{ color: feature.color }}
                    />
                  </span>
                  <h3 className="mt-5 text-[15px] font-semibold">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                    {feature.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pb-24 lg:pt-24">
        <div className="mx-auto max-w-[1280px]">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#fbe7d9] px-6 py-12 text-center sm:p-14">
            <p className="mono-label text-brand">No account. No upload.</p>
            <h2 className="mx-auto mt-3 max-w-2xl text-4xl font-bold leading-[0.92] tracking-[-0.05em] sm:text-5xl">
              Ready to make more
              <br />
              out of the web?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted">
              {TOOL_COUNT} tools across {categories.length} categories. Start
              with the task in front of you, then close the tab.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              <Link
                href="/categories"
                className="group inline-flex items-center gap-2 rounded-full bg-brand py-2.5 pl-5 pr-2.5 text-sm font-semibold text-white transition hover:bg-brand-deep"
              >
                Browse categories
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white/60 px-5 py-2.5 text-sm font-semibold text-brand transition hover:bg-white"
              >
                <Sparkles className="h-4 w-4" />
                About utils.sbs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

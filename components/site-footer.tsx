import Link from "next/link";
import Image from "next/image";
import mascot from "@/public/mascot.png";
import {
  ArrowUpRight,
  AtSign,
  Github,
  Linkedin,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import {
  CATEGORY_COUNT,
  TOOL_COUNT,
  categoryBySlug,
  toolBySlug,
  toolsInCategory,
} from "@/lib/registry";
import {
  alternativePages,
  bestPages,
  formatComparisons,
} from "@/lib/seo/seo-pages";
import { FOUNDER, SOCIAL_PROFILES } from "@/lib/site/identity";

const socialIcons: Record<string, LucideIcon> = {
  x: AtSign,
  linkedin: Linkedin,
  youtube: Youtube,
  github: Github,
};

const popularSlugs = [
  "merge-pdf",
  "split-pdf",
  "compress-pdf",
  "image-compressor",
  "image-converter",
  "pdf-to-images",
  "json-formatter",
  "create-zip",
];

const exploreSlugs = [
  "image",
  "pdf",
  "files",
  "video",
  "audio",
  "data",
  "text",
  "developer",
];

export function SiteFooter() {
  const popular = popularSlugs.flatMap((slug) => {
    const tool = toolBySlug.get(slug);
    return tool ? [tool] : [];
  });

  const explore = exploreSlugs.flatMap((slug) => {
    const category = categoryBySlug.get(slug);
    return category ? [category] : [];
  });

  const resources = [
    { href: "/tools", label: "All tools" },
    { href: "/recent", label: "Recently used" },
    ...(formatComparisons.length > 0
      ? [{ href: "/compare", label: "Compare formats" }]
      : []),
    ...(alternativePages.length > 0
      ? [{ href: "/alternatives", label: "Alternatives" }]
      : []),
    ...(bestPages.length > 0 ? [{ href: "/best", label: "Best tools" }] : []),
    { href: "/methodology", label: "Methodology" },
    { href: "/faq", label: "FAQ" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-line bg-paper text-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-14 right-0 hidden select-none justify-end overflow-hidden pr-4 sm:pr-8 lg:flex"
      >
        <span className="whitespace-nowrap font-serif text-[clamp(7rem,19vw,14rem)] italic leading-none tracking-[-0.08em] text-ink [text-shadow:0_18px_36px_rgba(28,24,19,0.16)]">
          utils<span className="text-brand">.sbs</span>
        </span>
      </div>
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-12 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)] lg:gap-16">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg"
            >
              <Image
                src={mascot}
                alt=""
                width={44}
                height={44}
                className="h-10 w-10 object-contain"
              />
              <span className="text-xl font-bold tracking-[-0.045em]">
                utils<span className="text-brand">.sbs</span>
              </span>
            </Link>

            <p className="mono-label mt-8 text-brand">Local-first utilities</p>
            <h2 className="serif mt-2 text-balance text-4xl leading-[0.92] tracking-[-0.04em] text-ink sm:text-5xl">
              Small tools.
              <br />
              Zero uploads.
            </h2>
            <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-muted sm:text-[13px]">
              {TOOL_COUNT} browser-native tools across {CATEGORY_COUNT} shelves.
              Every file is processed on your device — no uploads, no accounts,
              no server round-trip.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href="/tools"
                className="depth-ink inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-[13px] font-semibold text-paper transition-[background-color,transform] duration-150 hover:bg-ink-soft active:scale-[0.97] sm:min-h-0 sm:text-[12px]"
              >
                Browse all {TOOL_COUNT} tools
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/methodology"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-line bg-white px-4 py-2.5 text-[13px] font-medium text-muted transition-[border-color,color,transform] duration-150 hover:border-ink/30 hover:text-ink active:scale-[0.97] sm:min-h-0 sm:text-[12px]"
              >
                How it works
              </Link>
            </div>

            <ul className="mt-5 flex flex-wrap gap-1.5">
              {[
                "0 bytes uploaded",
                "No sign-up",
                "Free forever",
                "Runs in your browser",
                "Open source (MIT)",
              ].map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-line bg-paper/60 px-2.5 py-1 text-[10.5px] text-muted"
                >
                  {item}
                </li>
              ))}
            </ul>

            <section
              aria-labelledby="footer-founder"
              className="depth-card mt-8 max-w-sm rounded-2xl border border-line bg-white/40 p-4 backdrop-blur-[2px]"
            >
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-deep opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-deep" />
                </span>
                <h3 id="footer-founder" className="mono-label text-brand">
                  Built in public
                </h3>
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
                Made by <span className="font-medium text-ink">Gaurav</span> —
                one maker, a growing shelf of small tools, open source under the{" "}
                <a
                  href="https://github.com/itstheanurag/utils/blob/main/LICENSE"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-ink underline decoration-ink/30 underline-offset-2 hover:text-brand"
                >
                  MIT License
                </a>
                .
              </p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {SOCIAL_PROFILES.map((profile) => {
                  const Icon = socialIcons[profile.id] ?? ArrowUpRight;
                  return (
                    <li key={profile.id}>
                      <a
                        href={profile.href}
                        target="_blank"
                        rel="me noreferrer noopener"
                        title={`${profile.label} · ${profile.handle}`}
                        aria-label={`${FOUNDER.name} on ${profile.label} (${profile.handle})`}
                        className="depth-raised inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-medium text-muted transition-[border-color,color,transform] duration-150 hover:border-brand/40 hover:text-brand active:scale-[0.97] sm:min-h-0 sm:px-2.5 sm:text-[10px]"
                      >
                        <Icon className="h-3 w-3" aria-hidden="true" />
                        {profile.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3"
          >
            <section aria-labelledby="footer-popular">
              <h3
                id="footer-popular"
                className="font-mono text-[10px] uppercase tracking-[0.13em] text-muted"
              >
                Popular tools
              </h3>
              <ul className="mt-3 space-y-1.5 sm:space-y-2">
                {popular.map((tool) => (
                  <li key={tool.slug}>
                    <Link
                      href={`/tools/${tool.slug}`}
                      prefetch={false}
                      className="inline-block py-1 text-[13px] text-muted transition-colors hover:text-brand sm:py-0 sm:text-[12.5px]"
                    >
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="footer-explore">
              <h3
                id="footer-explore"
                className="font-mono text-[10px] uppercase tracking-[0.13em] text-muted"
              >
                Explore shelves
              </h3>
              <ul className="mt-3 space-y-1.5 sm:space-y-2">
                {explore.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={`/category/${category.slug}`}
                      prefetch={false}
                      className="group flex items-center justify-between gap-2 py-1 text-[13px] text-muted transition-colors hover:text-brand sm:py-0 sm:text-[12.5px]"
                    >
                      <span>{category.name}</span>
                      <span className="font-mono text-[10px] tabular-nums text-muted/80 group-hover:text-brand">
                        {toolsInCategory(category.slug).length}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="footer-resources"
              className="col-span-2 sm:col-span-1"
            >
              <h3
                id="footer-resources"
                className="font-mono text-[10px] uppercase tracking-[0.13em] text-muted"
              >
                Resources
              </h3>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:block sm:space-y-2">
                {resources.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      prefetch={false}
                      className="inline-block py-1 text-[13px] text-muted transition-colors hover:text-brand sm:py-0 sm:text-[12.5px]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-5 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p>© {new Date().getFullYear()} utils.sbs</p>
            <span
              aria-hidden="true"
              className="hidden h-1 w-1 rounded-full bg-line sm:block"
            />
            <p>Every file stays on your device.</p>
            <span
              aria-hidden="true"
              className="hidden h-1 w-1 rounded-full bg-line sm:block"
            />
            <a
              href="https://github.com/itstheanurag/utils"
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-ink"
            >
              Open source · MIT License
            </a>
          </div>
          <nav
            aria-label="Legal and site links"
            className="flex flex-wrap gap-x-5 gap-y-2"
          >
            <Link
              href="/privacy"
              prefetch={false}
              className="transition hover:text-ink"
            >
              Privacy
            </Link>
            <a href="/sitemap.xml" className="transition hover:text-ink">
              Sitemap
            </a>
            <a href="/llms.txt" className="transition hover:text-ink">
              llms.txt
            </a>
            <a
              href="https://github.com/itstheanurag/utils"
              target="_blank"
              rel="noreferrer noopener"
              className="transition hover:text-ink"
            >
              Source
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

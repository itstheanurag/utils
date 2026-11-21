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
        className="pointer-events-none absolute bottom-14 right-0 flex select-none justify-end overflow-hidden pr-4 sm:pr-8"
      >
        <span className="whitespace-nowrap font-serif text-[clamp(7rem,19vw,14rem)] italic leading-none tracking-[-0.08em] text-ink [text-shadow:0_18px_36px_rgba(28,24,19,0.16)]">
          utils<span className="text-brand">.sbs</span>
        </span>
      </div>
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-6 pt-12 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)] lg:gap-16">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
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
            <h2 className="serif mt-2 text-4xl leading-[0.92] tracking-[-0.04em] text-ink sm:text-5xl">
              Small tools.
              <br />
              Zero uploads.
            </h2>
            <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-muted">
              {TOOL_COUNT} browser-native tools across {CATEGORY_COUNT} shelves.
              Every file is processed on your device — no uploads, no accounts,
              no server round-trip.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href="/tools"
                className="depth-ink inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-[12px] font-semibold text-paper transition hover:bg-ink-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Browse all {TOOL_COUNT} tools
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/methodology"
                className="inline-flex items-center rounded-xl border border-line bg-white px-4 py-2.5 text-[12px] font-medium text-muted transition hover:border-ink/30 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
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
              ].map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-line bg-paper/60 px-2.5 py-1 text-[10px] text-muted"
                >
                  {item}
                </li>
              ))}
            </ul>

            <section
              aria-labelledby="footer-founder"
              className="depth-card mt-8 max-w-sm rounded-2xl border border-line bg-white/30 p-4 backdrop-blur-[2px]"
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
              <p className="mt-3 text-[12px] leading-relaxed text-muted">
                Made by <span className="font-medium text-ink">Gaurav</span> —
                one maker, a growing shelf of small tools, and the process
                shared as it happens.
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
                        className="depth-raised inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1.5 text-[10px] font-medium text-muted transition hover:border-brand/40 hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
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
                className="font-mono text-[10px] uppercase tracking-[0.13em] text-ink/55"
              >
                Popular tools
              </h3>
              <ul className="mt-3 space-y-2">
                {popular.map((tool) => (
                  <li key={tool.slug}>
                    <Link
                      href={`/tools/${tool.slug}`}
                      className="text-[12.5px] text-muted transition hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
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
                className="font-mono text-[10px] uppercase tracking-[0.13em] text-ink/55"
              >
                Explore shelves
              </h3>
              <ul className="mt-3 space-y-2">
                {explore.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={`/category/${category.slug}`}
                      className="group flex items-center justify-between gap-2 text-[12.5px] text-muted transition hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      <span>{category.name}</span>
                      <span className="font-mono text-[9px] text-muted/50 group-hover:text-brand/60">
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
                className="font-mono text-[10px] uppercase tracking-[0.13em] text-ink/55"
              >
                Resources
              </h3>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:block sm:space-y-2">
                {resources.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[12.5px] text-muted transition hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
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
          </div>
          <nav
            aria-label="Legal and site links"
            className="flex flex-wrap gap-x-5 gap-y-2"
          >
            <Link href="/privacy" className="transition hover:text-ink">
              Privacy
            </Link>
            <Link href="/sitemap.xml" className="transition hover:text-ink">
              Sitemap
            </Link>
            <Link href="/llms.txt" className="transition hover:text-ink">
              llms.txt
            </Link>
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

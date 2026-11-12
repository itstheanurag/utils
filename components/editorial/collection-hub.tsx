import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export type HubItem = {
  href: string;
  title: string;
  description: string;
};

export type HubGroup = {
  label: string;
  items: HubItem[];
};

export function CollectionHub({
  eyebrow,
  title,
  intro,
  groups,
  emptyLinks,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  groups: HubGroup[];
  emptyLinks: { href: string; label: string }[];
}) {
  const count = groups.reduce((total, group) => total + group.items.length, 0);

  return (
    <article className="fade-up">
      <header className="relative overflow-hidden border-b border-dashed border-ink/20 px-5 py-8 sm:px-8 lg:px-10">
        <p className="mono-label text-brand">{eyebrow}</p>
        <h1 className="serif mt-2 max-w-3xl text-4xl leading-[0.95] tracking-[-0.03em] sm:text-6xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted">
          {intro}
        </p>
        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted/70">
          {count} {count === 1 ? "page" : "pages"} live
        </p>
      </header>

      {groups.map((group) => (
        <section
          key={group.label}
          className="border-b border-dashed border-ink/20 px-5 py-7 sm:px-8 lg:px-10"
        >
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            {group.label}
          </h2>
          <ul className="collapsed-grid mt-4 list-none grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map((item) => (
              <li key={item.href} className="min-w-0">
                <Link
                  href={item.href}
                  className="group flex h-full flex-col border border-dashed border-ink/20 bg-white p-4 transition hover:border-ink/40"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-[13px] font-medium">
                      {item.title}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                  </span>
                  <span className="mt-1.5 line-clamp-3 text-[11.5px] leading-relaxed text-muted">
                    {item.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {count === 0 && (
        <section className="border-b border-dashed border-ink/20 px-5 py-8 sm:px-8 lg:px-10">
          <div className="max-w-2xl border border-dashed border-ink/20 bg-white p-6">
            <p className="text-[13px] font-medium">
              The first pages are in research.
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Each page is written and fact-checked before it is published
              rather than generated in bulk. In the meantime, the tool
              catalogue is fully available.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {emptyLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-ink/25 bg-paper px-3 py-1.5 text-[11px] font-medium text-muted transition hover:border-ink/40 hover:text-ink"
                >
                  {link.label}
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}

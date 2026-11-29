"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, Wand2 } from "lucide-react";
import type { Tool } from "@/lib/registry";
import { canonicalToolSlug } from "@/lib/seo/seo-canonical";

export function CategoryToolChooser({
  categoryName,
  tools,
}: {
  categoryName: string;
  tools: Tool[];
}) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tools.slice(0, 4);
    const words = q.split(/\s+/).filter(Boolean);

    return tools
      .map((tool) => {
        const name = tool.name.toLowerCase();
        const haystack =
          `${tool.name} ${tool.description} ${tool.keywords.join(" ")}`.toLowerCase();
        let score = 0;
        if (name === q) score += 100;
        if (name.startsWith(q)) score += 50;
        if (name.includes(q)) score += 25;
        for (const word of words) {
          if (haystack.includes(word)) score += 6;
          if (name.includes(word)) score += 10;
        }
        return { tool, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((item) => item.tool);
  }, [query, tools]);

  return (
    <section className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-4xl">
        <p className="mono-label text-brand">Tool finder</p>
        <h2 className="serif mt-1 text-3xl leading-none tracking-[-0.03em]">
          Which {categoryName.toLowerCase()} tool do I need?
        </h2>
        <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted">
          Describe the job in your own words. We will point you at the closest
          tool on this shelf.
        </p>

        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/60" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`e.g. "compress a photo" or "convert to PDF"`}
            className="w-full rounded-xl border border-ink/15 bg-card py-3 pl-10 pr-3 text-[13px] outline-none transition placeholder:text-muted/50 focus:border-ink/40"
            aria-label={`Find a ${categoryName.toLowerCase()} tool`}
          />
        </div>

        <div className="mt-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted/60">
            {query.trim() ? "Best matches" : "Popular picks"}
          </p>
          {results.length > 0 ? (
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {results.map((tool) => (
                <li key={tool.slug} className="min-w-0">
                  <Link
                    href={`/tools/${canonicalToolSlug(tool.slug)}`}
                    prefetch={false}
                    className="depth-card group flex h-full items-start gap-3 rounded-xl border border-ink/10 bg-card p-3 transition hover:border-ink/25"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-lime text-ink">
                      <Wand2 className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] font-medium">
                        {tool.name}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-muted">
                        {tool.description}
                      </span>
                    </span>
                    <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 rounded-xl border border-dashed border-ink/20 bg-paper/50 p-4 text-[11.5px] leading-relaxed text-muted">
              No direct match. Try a shorter phrase, or browse the full shelf
              above.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

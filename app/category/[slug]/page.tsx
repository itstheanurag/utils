import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { categories, categoryBySlug, toolsInCategory } from "@/lib/registry";
import { CategoryIcon } from "@/components/icon";
import { ToolCard } from "@/components/tool-card";

type Params = { slug: string };

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = categoryBySlug.get(slug);
  if (!category) return {};
  return {
    title: `${category.name} tools`,
    description: `${category.description} ${toolsInCategory(slug).length} free browser-based ${category.name.toLowerCase()} tools.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const category = categoryBySlug.get(slug);
  if (!category) notFound();
  const items = toolsInCategory(slug);
  const others = categories.filter((item) => item.slug !== slug).slice(0, 6);

  return (
    <>
      <section className="relative overflow-hidden border-b border-ink/10">
        <div
          className="absolute inset-0 paper-grid opacity-50"
          aria-hidden="true"
        />
        <div
          className="absolute -right-24 -top-28 h-80 w-80 rounded-full opacity-40 blur-[70px]"
          style={{ background: category.accent }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 text-xs text-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All categories
          </Link>
          <div className="mt-7 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-xl border border-ink/15"
                  style={{ background: category.accent }}
                >
                  <CategoryIcon name={category.icon} className="h-5 w-5" />
                </span>
                <p className="mono-label text-muted">{items.length} tools</p>
              </div>
              <h1 className="serif mt-6 text-5xl leading-[0.9] tracking-[-0.04em] sm:text-7xl">
                {category.name}
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
                {category.description}
              </p>
            </div>
            <Link
              href={`/tools?category=${category.slug}`}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-ink/20 bg-card px-4 py-2.5 text-xs font-medium hover:border-ink/40"
            >
              Search within {category.name}{" "}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>

        <div className="mt-16 border-t border-ink/10 pt-8">
          <div className="flex items-center justify-between">
            <h2 className="serif text-3xl">Keep wandering</h2>
            <Link
              href="/categories"
              className="text-xs text-muted hover:text-ink"
            >
              All categories →
            </Link>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {others.map((other) => (
              <Link
                key={other.slug}
                href={`/category/${other.slug}`}
                className="rounded-full border border-line bg-card px-3 py-2 text-xs text-muted transition hover:border-ink/30 hover:text-ink"
              >
                {other.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

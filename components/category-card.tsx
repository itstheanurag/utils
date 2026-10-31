import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryIcon } from "./icon";
import type { ToolCategory } from "@/lib/registry";

export function CategoryCard({
  category,
  count,
}: {
  category: ToolCategory;
  count: number;
}) {
  return (
    <Link
      href={`/category/${category.slug}`}
      className="card-lift group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-ink/10 bg-card p-5"
    >
      <div
        className="absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-30 transition group-hover:scale-125"
        style={{ background: category.accent }}
      />
      <div className="relative flex items-start justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-ink/10 bg-paper">
          <CategoryIcon name={category.icon} className="h-[18px] w-[18px]" />
        </span>
        <span className="rounded-full border border-line bg-paper px-2 py-0.5 font-mono text-[10px] text-muted">
          {String(count).padStart(2, "0")} tools
        </span>
      </div>
      <div className="relative mt-8">
        <h3 className="text-lg font-medium tracking-[-0.02em]">
          {category.name}
        </h3>
        <p className="mt-1 text-[13px] text-muted">{category.tagline}</p>
        <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-medium text-ink/70 transition group-hover:text-ink">
          Explore category{" "}
          <ArrowUpRight className="h-3 w-3 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

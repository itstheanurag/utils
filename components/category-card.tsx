import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CategoryIcon } from "./icon";
import { categoryTheme } from "@/lib/site/category-theme";
import type { ToolCategory } from "@/lib/registry";

export function CategoryCard({
  category,
  count,
}: {
  category: ToolCategory;
  count: number;
}) {
  const theme = categoryTheme(category.slug);
  return (
    <Link
      href={`/category/${category.slug}`}
      prefetch={false}
      aria-label={`${category.name}, ${count} tools`}
      className="depth-card depth-card-hover group relative flex flex-col rounded-[1.35rem] border border-ink/[0.035] p-5 transition duration-200 hover:-translate-y-1"
      style={{ backgroundColor: theme.card }}
    >
      <span
        className="icon-bezel flex h-12 w-12 items-center justify-center rounded-[0.9rem] text-white"
        style={{
          background: theme.tile,
          boxShadow: `0 10px 20px -12px ${theme.shadow}`,
        }}
      >
        <CategoryIcon name={category.icon} className="h-6 w-6" />
      </span>
      <h3 className="mt-4 flex items-center gap-1.5 text-[16px] font-semibold tracking-[-0.02em]">
        {category.name}
        <ArrowRight className="h-4 w-4 text-brand transition duration-200 group-hover:translate-x-1" />
      </h3>
      <p className="mt-1.5 line-clamp-3 text-[12.5px] leading-relaxed text-ink/55">
        {category.description}
      </p>
    </Link>
  );
}

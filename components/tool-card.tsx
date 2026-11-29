import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryIcon } from "./icon";
import { categoryBySlug, type Tool } from "@/lib/registry";
import { cn } from "@/lib/utils";

export function ToolCard({
  tool,
  compact = false,
  href,
}: {
  tool: Tool;
  compact?: boolean;
  href?: string;
}) {
  const category = categoryBySlug.get(tool.category);
  const className = cn(
    "depth-card relative flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card",
    compact ? "p-4" : "p-5",
    href && "card-lift group",
  );

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-ink/10"
          style={{ backgroundColor: category?.accent ?? "#c9f45b" }}
        >
          <CategoryIcon
            name={category?.icon ?? "Sparkles"}
            className="h-[18px] w-[18px] text-ink"
          />
        </span>
        {href && (
          <ArrowUpRight className="h-4 w-4 text-muted/50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
        )}
      </div>
      <div className={compact ? "mt-4" : "mt-6"}>
        <p className="mono-label mb-1.5 text-muted/70">{category?.name}</p>
        <h3
          className={cn(
            "font-medium tracking-[-0.015em]",
            compact ? "text-[15px]" : "text-lg",
          )}
        >
          {tool.name}
        </h3>
        {!compact && (
          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted">
            {tool.description}
          </p>
        )}
      </div>
      {tool.badge === "popular" && (
        <span className="absolute right-4 top-[3.65rem] rounded-full bg-lime px-2 py-0.5 text-[10px] font-medium text-ink">
          Popular
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} prefetch={false} className={className}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}

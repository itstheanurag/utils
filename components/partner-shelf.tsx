import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { Partner } from "@/lib/site/partners";
import { cn } from "@/lib/utils";

function PartnerCard({ partner }: { partner: Partner }) {
  const content = (
    <>
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-paper"
        style={partner.accent ? { backgroundColor: partner.accent } : undefined}
      >
        {partner.logoSrc ? (
          <Image
            src={partner.logoSrc}
            alt=""
            width={30}
            height={30}
            className="h-7 w-7 object-contain"
          />
        ) : (
          <Sparkles className="h-5 w-5 text-ink" />
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-2">
          <span className="truncate text-[13px] font-medium">
            {partner.name}
          </span>
          {partner.placeholder && (
            <span className="rounded-full border border-dashed border-ink/20 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-muted/70">
              Preview
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-[11.5px] leading-relaxed text-muted">
          {partner.tagline}
        </span>
      </span>

      {partner.href ? (
        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
      ) : (
        <span className="shrink-0 rounded-full border border-dashed border-ink/20 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted/60">
          Reserve
        </span>
      )}
    </>
  );

  if (partner.href) {
    return (
      <a
        href={partner.href}
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        className="depth-card depth-card-hover group flex items-center gap-4 rounded-xl border border-dashed border-ink/20 bg-white p-3.5 transition-colors hover:border-ink/40"
      >
        {content}
      </a>
    );
  }

  return (
    <div className="depth-card flex items-center gap-4 rounded-xl border border-dashed border-ink/20 bg-white p-3.5">
      {content}
    </div>
  );
}

export function PartnerShelf({ partners }: { partners: Partner[] }) {
  const visible = partners.filter(
    (partner) => !partner.placeholder || process.env.NODE_ENV !== "production",
  );

  if (!visible.length) return null;

  return (
    <section
      aria-labelledby="partner-shelf-heading"
      className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10"
    >
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-3">
          <p
            id="partner-shelf-heading"
            className="mono-label text-[9px] text-muted/60"
          >
            Partner shelf
          </p>
          <span className="rounded-full border border-dashed border-ink/20 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-muted/60">
            Sponsored
          </span>
        </div>

        <div
          className={cn(
            "mt-3 grid gap-3",
            visible.length > 1 && "sm:grid-cols-2",
          )}
        >
          {visible.map((partner) => (
            <PartnerCard key={partner.name} partner={partner} />
          ))}
        </div>
      </div>
    </section>
  );
}

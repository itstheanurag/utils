"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import {
  MAX_NAV_SPONSORS,
  SPONSOR_CHECKOUT_URL,
  navSponsors,
} from "@/lib/site/sponsors";

export function NavbarSponsors() {
  const visible = navSponsors.slice(0, MAX_NAV_SPONSORS);
  const hasOpenSlot = visible.length < MAX_NAV_SPONSORS;

  return (
    <div
      aria-label="Project sponsors"
      className="hidden items-center gap-1.5 md:flex"
    >
      {visible.length > 0 && (
        <ul className="flex items-center gap-1.5">
          {visible.map((sponsor) => (
            <li key={sponsor.id}>
              <a
                href={sponsor.href}
                target="_blank"
                rel="sponsored nofollow noopener noreferrer"
                title={
                  sponsor.tagline
                    ? `${sponsor.name} — ${sponsor.tagline}`
                    : sponsor.name
                }
                aria-label={`${sponsor.name} (sponsor)`}
                className="depth-raised flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-ink/15 bg-white transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-ink/35 active:scale-[0.96]"
                style={
                  sponsor.accent
                    ? { backgroundColor: sponsor.accent }
                    : undefined
                }
              >
                <Image
                  src={sponsor.logoSrc}
                  alt={sponsor.name}
                  width={20}
                  height={20}
                  className="h-5 w-5 object-contain"
                />
              </a>
            </li>
          ))}
        </ul>
      )}

      {hasOpenSlot &&
        (SPONSOR_CHECKOUT_URL ? (
          <a
            href={SPONSOR_CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Sponsor utils.sbs"
            title="Sponsor utils.sbs — feature your logo in the navbar"
            className="depth-raised flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-dashed border-ink/25 bg-white text-muted transition-[border-color,color,transform] duration-150 hover:border-brand/50 hover:text-brand active:scale-[0.96]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          <button
            type="button"
            aria-label="Sponsor utils.sbs"
            title="Sponsor utils.sbs — feature your logo here (coming soon)"
            className="depth-raised flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-dashed border-ink/25 bg-white text-muted transition-[border-color,color,transform] duration-150 hover:border-ink/40 hover:text-ink active:scale-[0.96]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ))}
    </div>
  );
}

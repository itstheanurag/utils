"use client";

import Link from "next/link";
import Image from "next/image";
import mascot from "@/public/mascot.png";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { cn } from "@/lib/utils";
import { toolBySlug } from "@/lib/registry";
import { studioKindForTool, type StudioKind } from "@/lib/site/studio-router";
import { STUDIOS_ENABLED } from "@/lib/site/studio-access";

const TABS: Array<{ href: string; label: string; kind: StudioKind }> = [
  { href: "/studio/images", label: "Images", kind: "images" },
  { href: "/studio/screenshots", label: "Screenshots", kind: "screenshots" },
  { href: "/studio/audio", label: "Audio", kind: "audio" },
  { href: "/studio/video", label: "Video", kind: "video" },
  { href: "/studio/pdf", label: "PDF", kind: "pdf" },
  {
    href: "/studio/presentations",
    label: "Presentations",
    kind: "presentations",
  },
  { href: "/studio/social", label: "Social", kind: "social" },
  { href: "/studio/data", label: "Data", kind: "data" },
  { href: "/studio/code", label: "Code", kind: "code" },
  { href: "/studio/subtitles", label: "Subtitles", kind: "subtitles" },
  { href: "/studio/mockups", label: "Mockups", kind: "mockups" },
  { href: "/studio/batch", label: "Batch", kind: "batch" },
  { href: "/studio/design", label: "Design", kind: "design" },
  { href: "/studio/api", label: "API", kind: "api" },
  { href: "/studio/seo", label: "SEO", kind: "seo" },
  { href: "/studio/documents", label: "Documents", kind: "documents" },
  { href: "/studio/print", label: "Print", kind: "print" },
  { href: "/studio/ebooks", label: "Ebooks", kind: "ebooks" },
  { href: "/studio/whiteboard", label: "Whiteboard", kind: "whiteboard" },
  { href: "/studio/capture", label: "Capture", kind: "capture" },
];

export function StudioNav() {
  const pathname = usePathname();
  const segments = pathname.split("/");
  const currentTool =
    segments[1] === "tools" && segments[2]
      ? toolBySlug.get(segments[2])
      : undefined;
  const currentKind: StudioKind | null = pathname.startsWith("/studio/")
    ? (segments[2] as StudioKind)
    : currentTool
      ? studioKindForTool(currentTool)
      : null;

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/90 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-3 px-3 sm:px-5">
        <Link href="/" className="group flex shrink-0 items-center gap-2">
          <Image
            src={mascot}
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 object-contain transition duration-200 group-hover:-rotate-3"
          />
          <span className="hidden text-[16px] font-semibold tracking-[-0.03em] sm:block">
            utils<span className="text-lime-deep">.</span>
          </span>
        </Link>

        <span className="hidden h-5 w-px bg-line sm:block" />
        <span className="mono-label hidden text-muted md:block">Studio</span>

        <nav className="flex min-w-0 items-center gap-1 overflow-x-auto">
          {STUDIOS_ENABLED &&
            TABS.map((tab) => {
              const active = currentKind === tab.kind;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition",
                    active
                      ? "bg-ink text-paper"
                      : "text-muted hover:bg-paper-2 hover:text-ink",
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 text-[10px] text-muted sm:inline-flex">
            <LockKeyhole className="h-3 w-3" /> Runs locally
          </span>
          <Link
            href="/tools"
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-ink/15 bg-card px-2.5 py-1.5 text-[10px] font-medium transition hover:border-ink/30"
          >
            All tools
            <ArrowUpRight className="h-3 w-3 text-lime-deep" />
          </Link>
        </div>
      </div>
    </header>
  );
}

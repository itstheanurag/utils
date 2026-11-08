import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { StudioWorkspace } from "@/components/studio/studio-page";
import { categoryBySlug } from "@/lib/registry";
import {
  STUDIO_KINDS,
  type StudioKind,
  studioKindForCategory,
} from "@/lib/studio-router";

type Params = { kind: string };

const STUDIO_CATEGORY: Record<StudioKind, string> = {
  images: "image",
  video: "video",
  pdf: "pdf",
};

const STUDIO_LABEL: Record<StudioKind, string> = {
  images: "Image studio",
  video: "Video studio",
  pdf: "PDF studio",
};

export function generateStaticParams() {
  return STUDIO_KINDS.map((kind) => ({ kind }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { kind } = await params;
  const studio = STUDIO_LABEL[kind as StudioKind];
  if (!studio) return {};
  return {
    title: studio,
    description: `${studio} — a focused browser workspace for editing files locally.`,
    robots: { index: false, follow: true },
  };
}

export default async function StudioPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { kind } = await params;
  if (!STUDIO_KINDS.includes(kind as StudioKind)) notFound();

  const studioKind = kind as StudioKind;
  const categorySlug = STUDIO_CATEGORY[studioKind];
  const category = categoryBySlug.get(categorySlug);
  const validKind = studioKindForCategory(categorySlug);
  if (!category || !validKind) notFound();

  return (
    <article className="px-5 py-6 sm:px-8 lg:px-10">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted"
      >
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span className="text-muted/30">/</span>
        <Link href={`/category/${category.slug}`} className="hover:text-ink">
          {category.name}
        </Link>
        <span className="text-muted/30">/</span>
        <span className="text-ink">{STUDIO_LABEL[studioKind]}</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="mono-label text-brand">{category.name} studio</p>
          <h1 className="serif mt-1 text-4xl leading-none tracking-[-0.03em]">
            {STUDIO_LABEL[studioKind]}
          </h1>
        </div>
        <Link
          href={`/category/${category.slug}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-ink/25 bg-white px-3 py-2 text-[11px] font-medium text-muted transition hover:border-ink/40 hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All {category.name.toLowerCase()} tools
        </Link>
      </div>

      <div className="mt-5">
        <StudioWorkspace kind={studioKind} />
      </div>
    </article>
  );
}

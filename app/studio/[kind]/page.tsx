import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudioWorkspace } from "@/components/studio/studio-page";
import { STUDIO_KINDS, type StudioKind } from "@/lib/studio-router";

type Params = { kind: string };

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

  return <StudioWorkspace kind={kind as StudioKind} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudioWorkspace } from "@/components/studio/studio-page";
import { STUDIO_KINDS, type StudioKind } from "@/lib/site/studio-router";

type Params = { kind: string };

const STUDIO_LABEL: Record<StudioKind, string> = {
  images: "Image studio",
  screenshots: "Screenshot studio",
  audio: "Audio studio",
  video: "Video studio",
  pdf: "PDF studio",
  presentations: "Presentation studio",
  social: "Social studio",
  data: "Data studio",
  code: "Code studio",
  subtitles: "Subtitle studio",
  mockups: "Mockup studio",
  batch: "Batch studio",
  design: "Design studio",
  api: "API studio",
  seo: "SEO studio",
  documents: "Document studio",
  print: "Print studio",
  ebooks: "Ebook studio",
  whiteboard: "Whiteboard studio",
  capture: "Capture studio",
};

export const dynamicParams = false;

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
    description: `${studio} — a focused browser workspace for editing files locally. Work in progress.`,
    openGraph: {
      images: [{ url: `/og/studio/${kind}.png`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      images: [`/og/studio/${kind}.png`],
    },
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

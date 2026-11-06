"use client";

import { ImageStudio } from "@/components/workspace/image-studio";
import { PdfStudio } from "@/components/workspace/pdf-studio";
import { VideoStudio } from "@/components/workspace/video-studio";
import { studioToolFor, type StudioKind } from "@/lib/studio-router";

export function StudioWorkspace({
  kind,
  action,
}: {
  kind: StudioKind;
  action?: string;
}) {
  const tool = studioToolFor(kind, action);

  if (kind === "images") return <ImageStudio tool={tool} variant="page" />;
  if (kind === "video") return <VideoStudio tool={tool} variant="page" />;
  return <PdfStudio tool={tool} variant="page" />;
}

"use client";

import { ImageStudio } from "@/components/workspace/image-studio";
import { AudioStudio } from "@/components/workspace/audio-studio";
import { PresentationStudio } from "@/components/workspace/presentation-studio";
import { SocialStudio } from "@/components/workspace/social-studio";
import { DataStudio } from "@/components/workspace/data-studio";
import { CodeStudio } from "@/components/workspace/code-studio";
import { SubtitleStudio } from "@/components/workspace/subtitle-studio";
import { MockupStudio } from "@/components/workspace/mockup-studio";
import { BatchStudio } from "@/components/workspace/batch-studio";
import { DesignStudio } from "@/components/workspace/design-studio";
import { ApiStudio } from "@/components/workspace/api-studio";
import { SeoStudio } from "@/components/workspace/seo-studio";
import { DocumentStudio } from "@/components/workspace/document-studio";
import { PrintStudio } from "@/components/workspace/print-studio";
import { EbookStudio } from "@/components/workspace/ebook-studio";
import { WhiteboardStudio } from "@/components/workspace/whiteboard-studio";
import { CaptureStudio } from "@/components/workspace/capture-studio";
import { PdfStudio } from "@/components/workspace/pdf-studio";
import { ScreenshotStudio } from "@/components/workspace/screenshot-studio";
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
  if (kind === "screenshots") return <ScreenshotStudio variant="page" />;
  if (kind === "audio") return <AudioStudio variant="page" />;
  if (kind === "presentations") return <PresentationStudio variant="page" />;
  if (kind === "social") return <SocialStudio variant="page" />;
  if (kind === "data") return <DataStudio variant="page" />;
  if (kind === "code") return <CodeStudio variant="page" />;
  if (kind === "subtitles") return <SubtitleStudio variant="page" />;
  if (kind === "mockups") return <MockupStudio variant="page" />;
  if (kind === "batch") return <BatchStudio variant="page" />;
  if (kind === "design") return <DesignStudio variant="page" />;
  if (kind === "api") return <ApiStudio variant="page" />;
  if (kind === "seo") return <SeoStudio variant="page" />;
  if (kind === "documents") return <DocumentStudio variant="page" />;
  if (kind === "print") return <PrintStudio variant="page" />;
  if (kind === "ebooks") return <EbookStudio variant="page" />;
  if (kind === "whiteboard") return <WhiteboardStudio variant="page" />;
  if (kind === "capture") return <CaptureStudio variant="page" />;
  if (kind === "video") return <VideoStudio tool={tool} variant="page" />;
  return <PdfStudio tool={tool} variant="page" />;
}

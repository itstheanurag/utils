"use client";

import { ImageStudio } from "@/components/workspace/studios/media/image-studio";
import { AudioStudio } from "@/components/workspace/studios/media/audio-studio";
import { PresentationStudio } from "@/components/workspace/studios/design/presentation-studio";
import { SocialStudio } from "@/components/workspace/studios/design/social-studio";
import { DataStudio } from "@/components/workspace/studios/data/data-studio";
import { CodeStudio } from "@/components/workspace/studios/design/code-studio";
import { SubtitleStudio } from "@/components/workspace/studios/media/subtitle-studio";
import { MockupStudio } from "@/components/workspace/studios/media/mockup-studio";
import { BatchStudio } from "@/components/workspace/studios/data/batch-studio";
import { DesignStudio } from "@/components/workspace/studios/design/design-studio";
import { ApiStudio } from "@/components/workspace/studios/data/api-studio";
import { SeoStudio } from "@/components/workspace/studios/data/seo-studio";
import { DocumentStudio } from "@/components/workspace/studios/documents/document-studio";
import { PrintStudio } from "@/components/workspace/studios/design/print-studio";
import { EbookStudio } from "@/components/workspace/studios/documents/ebook-studio";
import { WhiteboardStudio } from "@/components/workspace/studios/design/whiteboard-studio";
import { CaptureStudio } from "@/components/workspace/studios/media/capture-studio";
import { PdfStudio } from "@/components/workspace/studios/documents/pdf-studio";
import { ScreenshotStudio } from "@/components/workspace/studios/media/screenshot-studio";
import { VideoStudio } from "@/components/workspace/studios/media/video-studio";
import { studioToolFor, type StudioKind } from "@/lib/site/studio-router";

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

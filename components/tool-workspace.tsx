"use client";

import { developer } from "@/lib/registry/rows/developer";
import { CodingTool } from "./workspace/tools/developer/coding-tool";
import { CodeImageTool } from "./workspace/tools/design/code-image-tool";
import type { Tool } from "@/lib/registry";
import { TextTool } from "./workspace/tools/text/text-tool";
import { SocialFontGenerator } from "./workspace/tools/social/font-generator";
import { ImageTool } from "./workspace/tools/media/image-tool";
import { ImageFileTool } from "./workspace/tools/media/image-file-tool";
import { ImageStudio } from "./workspace/studios/media/image-studio";
import { PdfTool } from "./workspace/tools/documents/pdf-tool";
import { PdfRedactor } from "./workspace/tools/documents/pdf-redactor";
import { PdfStudio } from "./workspace/studios/documents/pdf-studio";
import { DataTool } from "./workspace/tools/data/data-tool";
import { ChartTool } from "./workspace/tools/data/chart-tool";
import { SubtitleTool } from "./workspace/tools/media/subtitle-tool";
import { AudioTool } from "./workspace/tools/media/audio-tool";
import { VideoTool } from "./workspace/tools/media/video-tool";
import { VideoFileTool } from "./workspace/tools/media/video-file-tool";
import { ImagesToVideoTool } from "./workspace/tools/media/images-to-video-tool";
import { ColorTool } from "./workspace/tools/text/color-tool";
import { CalcTool } from "./workspace/tools/data/calc-tool";
import { GeneratorTool } from "./workspace/tools/data/generator-tool";
import { QrTool } from "./workspace/tools/data/qr-tool";
import { MockupTool } from "./workspace/tools/media/mockup-tool";
import { MockupFileTool } from "./workspace/tools/media/mockup-file-tool";
import { SpecialTool } from "./workspace/tools/special/special-tool";
import { FilesTool } from "./workspace/tools/files/files-tool";
import { InvoiceBuilder } from "./workspace/tools/business/invoice-builder";

// Capture tools still use the dedicated recorder UI; slideshows have their own composer.
// Every file-based video operation runs inside the shared video studio.
const CODING_OPS = new Set(developer.map((row) => row[4]));
const CAPTURE_OPS = new Set(["record", "screen-record"]);
// These image tools are not single-asset edits: colour picking needs a live
// sampler, Base64 input starts without a file, and collage composes many files.
const IMAGE_LEGACY_OPS = new Set([
  "color-picker",
  "from-base64",
  "from-heic",
  "collage",
]);
// PDF creation tools start from text, Base64 or images instead of an existing
// PDF, so they keep the dedicated input UI.
const PDF_LEGACY_OPS = new Set(["images-to-pdf", "text-to-pdf", "from-base64"]);

export function SingleToolWorkspace({ tool }: { tool: Tool }) {
  if (tool.op === "code-to-image") return <CodeImageTool />;
  if (
    CODING_OPS.has(tool.op) ||
    (tool.category === "json" && tool.ui === "text")
  )
    return <CodingTool key={tool.slug} tool={tool} />;
  if (tool.op === "invoice") return <InvoiceBuilder />;
  switch (tool.ui) {
    case "image":
      // File-based image tools use the same single-tool flow as video: upload,
      // open a focused editor modal, preview the change, then download.
      if (tool.op === "from-base64" || tool.op === "from-heic")
        return <ImageTool tool={tool} />;
      return <ImageFileTool tool={tool} />;
    case "pdf":
      if (tool.op === "redact") return <PdfRedactor />;
      return <PdfTool tool={tool} />;
    case "video":
      if (tool.op === "slideshow") return <ImagesToVideoTool tool={tool} />;
      if (CAPTURE_OPS.has(tool.op)) return <VideoTool tool={tool} />;
      return <VideoFileTool tool={tool} />;
    case "mockup":
      return <MockupFileTool tool={tool} />;
    default:
      return <ToolWorkspace tool={tool} />;
  }
}

export function ToolWorkspace({ tool }: { tool: Tool }) {
  if (tool.op === "code-to-image") return <CodeImageTool />;
  if (
    CODING_OPS.has(tool.op) ||
    (tool.category === "json" && tool.ui === "text")
  )
    return <CodingTool key={tool.slug} tool={tool} />;
  if (tool.op === "invoice") return <InvoiceBuilder />;
  switch (tool.ui) {
    case "text":
      if (tool.op === "social-fonts") return <SocialFontGenerator />;
      return <TextTool tool={tool} />;
    case "image":
      if (IMAGE_LEGACY_OPS.has(tool.op)) return <ImageTool tool={tool} />;
      return <ImageStudio tool={tool} />;
    case "pdf":
      if (tool.op === "redact") return <PdfRedactor />;
      if (PDF_LEGACY_OPS.has(tool.op)) return <PdfTool tool={tool} />;
      return <PdfStudio tool={tool} />;
    case "data":
      if (tool.op === "chart") return <ChartTool tool={tool} />;
      return <DataTool tool={tool} />;
    case "subtitle":
      return <SubtitleTool tool={tool} />;
    case "audio":
      return <AudioTool tool={tool} />;
    case "video":
      if (tool.op === "slideshow") return <ImagesToVideoTool tool={tool} />;
      if (CAPTURE_OPS.has(tool.op)) return <VideoTool tool={tool} />;
      return <VideoFileTool tool={tool} />;
    case "color":
      return <ColorTool tool={tool} />;
    case "calc":
      return <CalcTool tool={tool} />;
    case "generator":
      return <GeneratorTool tool={tool} />;
    case "qr":
      return <QrTool tool={tool} />;
    case "mockup":
      return <MockupTool tool={tool} />;
    case "files":
      return <FilesTool tool={tool} />;
    case "special":
      return <SpecialTool tool={tool} />;
    default:
      return <TextTool tool={tool} />;
  }
}

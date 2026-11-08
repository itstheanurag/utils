"use client";

import type { Tool } from "@/lib/registry";
import { TextTool } from "./workspace/text-tool";
import { ImageTool } from "./workspace/image-tool";
import { ImageStudio } from "./workspace/image-studio";
import { PdfTool } from "./workspace/pdf-tool";
import { PdfStudio } from "./workspace/pdf-studio";
import { DataTool } from "./workspace/data-tool";
import { SubtitleTool } from "./workspace/subtitle-tool";
import { AudioTool } from "./workspace/audio-tool";
import { VideoTool } from "./workspace/video-tool";
import { VideoStudio } from "./workspace/video-studio";
import { ColorTool } from "./workspace/color-tool";
import { CalcTool } from "./workspace/calc-tool";
import { GeneratorTool } from "./workspace/generator-tool";
import { QrTool } from "./workspace/qr-tool";
import { MockupTool } from "./workspace/mockup-tool";
import { SpecialTool } from "./workspace/special-tool";

// Capture and composition still use the dedicated recorder / slideshow UI.
// Every file-based video operation runs inside the shared video studio.
const CAPTURE_OPS = new Set(["record", "screen-record", "slideshow"]);
// These image tools are not single-asset edits: colour picking needs a live
// sampler, Base64 input starts without a file, and collage composes many files.
const IMAGE_LEGACY_OPS = new Set(["color-picker", "from-base64", "collage"]);
// PDF creation tools start from text, Base64 or images instead of an existing
// PDF, so they keep the dedicated input UI.
const PDF_LEGACY_OPS = new Set(["images-to-pdf", "text-to-pdf", "from-base64"]);

export function SingleToolWorkspace({ tool }: { tool: Tool }) {
  switch (tool.ui) {
    case "image":
      return <ImageTool tool={tool} />;
    case "pdf":
      return <PdfTool tool={tool} />;
    case "video":
      return <VideoTool tool={tool} />;
    default:
      return <ToolWorkspace tool={tool} />;
  }
}

export function ToolWorkspace({ tool }: { tool: Tool }) {
  switch (tool.ui) {
    case "text": return <TextTool tool={tool} />;
    case "image":
      if (IMAGE_LEGACY_OPS.has(tool.op)) return <ImageTool tool={tool} />;
      return <ImageStudio tool={tool} />;
    case "pdf":
      if (PDF_LEGACY_OPS.has(tool.op)) return <PdfTool tool={tool} />;
      return <PdfStudio tool={tool} />;
    case "data": return <DataTool tool={tool} />;
    case "subtitle": return <SubtitleTool tool={tool} />;
    case "audio": return <AudioTool tool={tool} />;
    case "video":
      if (CAPTURE_OPS.has(tool.op)) return <VideoTool tool={tool} />;
      return <VideoStudio tool={tool} />;
    case "color": return <ColorTool tool={tool} />;
    case "calc": return <CalcTool tool={tool} />;
    case "generator": return <GeneratorTool tool={tool} />;
    case "qr": return <QrTool tool={tool} />;
    case "mockup": return <MockupTool tool={tool} />;
    case "special": return <SpecialTool tool={tool} />;
    default: return <TextTool tool={tool} />;
  }
}

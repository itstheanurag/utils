"use client";

import type { Tool } from "@/lib/registry";
import { TextTool } from "./workspace/text-tool";
import { ImageTool } from "./workspace/image-tool";
import { ImageCropTool } from "./workspace/image-crop-tool";
import { ImageResizeTool } from "./workspace/image-resize-tool";
import { PdfTool } from "./workspace/pdf-tool";
import { DataTool } from "./workspace/data-tool";
import { SubtitleTool } from "./workspace/subtitle-tool";
import { AudioTool } from "./workspace/audio-tool";
import { VideoTool } from "./workspace/video-tool";
import {
  VideoFrameTool,
  VideoGifTool,
  VideoResizeTool,
  VideoTrimTool,
} from "./workspace/video-studio";
import { ColorTool } from "./workspace/color-tool";
import { CalcTool } from "./workspace/calc-tool";
import { GeneratorTool } from "./workspace/generator-tool";
import { QrTool } from "./workspace/qr-tool";
import { MockupTool } from "./workspace/mockup-tool";
import { SpecialTool } from "./workspace/special-tool";

export function ToolWorkspace({ tool }: { tool: Tool }) {
  switch (tool.ui) {
    case "text": return <TextTool tool={tool} />;
    case "image":
      if (tool.op === "crop") return <ImageCropTool tool={tool} />;
      if (tool.op === "resize") return <ImageResizeTool tool={tool} />;
      return <ImageTool tool={tool} />;
    case "pdf": return <PdfTool tool={tool} />;
    case "data": return <DataTool tool={tool} />;
    case "subtitle": return <SubtitleTool tool={tool} />;
    case "audio": return <AudioTool tool={tool} />;
    case "video":
      if (tool.op === "trim") return <VideoTrimTool tool={tool} />;
      if (tool.op === "gif") return <VideoGifTool tool={tool} />;
      if (tool.op === "frame" || tool.op === "thumbnail")
        return <VideoFrameTool tool={tool} />;
      if (tool.op === "resize") return <VideoResizeTool tool={tool} />;
      return <VideoTool tool={tool} />;
    case "color": return <ColorTool tool={tool} />;
    case "calc": return <CalcTool tool={tool} />;
    case "generator": return <GeneratorTool tool={tool} />;
    case "qr": return <QrTool tool={tool} />;
    case "mockup": return <MockupTool tool={tool} />;
    case "special": return <SpecialTool tool={tool} />;
    default: return <TextTool tool={tool} />;
  }
}

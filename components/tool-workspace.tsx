"use client";

import dynamic from "next/dynamic";
import { developer } from "@/lib/registry/rows/developer";
import type { Tool } from "@/lib/registry";

function WorkspaceLoading() {
  return (
    <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-line bg-card/60 p-6 text-xs text-muted">
      Loading tool…
    </div>
  );
}

const loading = () => <WorkspaceLoading />;

const CodingTool = dynamic(
  () =>
    import("./workspace/tools/developer/coding-tool").then((m) => m.CodingTool),
  { loading },
);
const CodeImageTool = dynamic(
  () =>
    import("./workspace/tools/design/code-image-tool").then(
      (m) => m.CodeImageTool,
    ),
  { loading },
);
const TextTool = dynamic(
  () => import("./workspace/tools/text/text-tool").then((m) => m.TextTool),
  { loading },
);
const SocialFontGenerator = dynamic(
  () =>
    import("./workspace/tools/social/font-generator").then(
      (m) => m.SocialFontGenerator,
    ),
  { loading },
);
const ImageTool = dynamic(
  () => import("./workspace/tools/media/image-tool").then((m) => m.ImageTool),
  { loading },
);
const ImageFileTool = dynamic(
  () =>
    import("./workspace/tools/media/image-file-tool").then(
      (m) => m.ImageFileTool,
    ),
  { loading },
);
const ImageRedactorTool = dynamic(
  () =>
    import("./workspace/tools/media/image-redactor-tool").then(
      (m) => m.ImageRedactorTool,
    ),
  { loading },
);
const ImageStudio = dynamic(
  () =>
    import("./workspace/studios/media/image-studio").then((m) => m.ImageStudio),
  { loading },
);
const PdfTool = dynamic(
  () => import("./workspace/tools/documents/pdf-tool").then((m) => m.PdfTool),
  { loading },
);
const PdfRedactor = dynamic(
  () =>
    import("./workspace/tools/documents/pdf-redactor").then(
      (m) => m.PdfRedactor,
    ),
  { loading },
);
const PdfStudio = dynamic(
  () =>
    import("./workspace/studios/documents/pdf-studio").then((m) => m.PdfStudio),
  { loading },
);
const DataTool = dynamic(
  () => import("./workspace/tools/data/data-tool").then((m) => m.DataTool),
  { loading },
);
const ChartTool = dynamic(
  () => import("./workspace/tools/data/chart-tool").then((m) => m.ChartTool),
  { loading },
);
const SubtitleTool = dynamic(
  () =>
    import("./workspace/tools/media/subtitle-tool").then((m) => m.SubtitleTool),
  { loading },
);
const AudioTool = dynamic(
  () => import("./workspace/tools/media/audio-tool").then((m) => m.AudioTool),
  { loading },
);
const VideoTool = dynamic(
  () => import("./workspace/tools/media/video-tool").then((m) => m.VideoTool),
  { loading },
);
const VideoFileTool = dynamic(
  () =>
    import("./workspace/tools/media/video-file-tool").then(
      (m) => m.VideoFileTool,
    ),
  { loading },
);
const ImagesToVideoTool = dynamic(
  () =>
    import("./workspace/tools/media/images-to-video-tool").then(
      (m) => m.ImagesToVideoTool,
    ),
  { loading },
);
const ColorTool = dynamic(
  () => import("./workspace/tools/text/color-tool").then((m) => m.ColorTool),
  { loading },
);
const CalcTool = dynamic(
  () => import("./workspace/tools/data/calc-tool").then((m) => m.CalcTool),
  { loading },
);
const GeneratorTool = dynamic(
  () =>
    import("./workspace/tools/data/generator-tool").then(
      (m) => m.GeneratorTool,
    ),
  { loading },
);
const QrTool = dynamic(
  () => import("./workspace/tools/data/qr-tool").then((m) => m.QrTool),
  { loading },
);
const MockupTool = dynamic(
  () => import("./workspace/tools/media/mockup-tool").then((m) => m.MockupTool),
  { loading },
);
const MockupFileTool = dynamic(
  () =>
    import("./workspace/tools/media/mockup-file-tool").then(
      (m) => m.MockupFileTool,
    ),
  { loading },
);
const SpecialTool = dynamic(
  () =>
    import("./workspace/tools/special/special-tool").then((m) => m.SpecialTool),
  { loading },
);
const FilesTool = dynamic(
  () => import("./workspace/tools/files/files-tool").then((m) => m.FilesTool),
  { loading },
);
const InvoiceBuilder = dynamic(
  () =>
    import("./workspace/tools/business/invoice-builder").then(
      (m) => m.InvoiceBuilder,
    ),
  { loading },
);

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
      if (tool.op === "redact") return <ImageRedactorTool />;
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

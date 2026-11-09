"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Circle,
  Code2,
  Contrast,
  Crop,
  Droplets,
  Expand,
  FileImage,
  FileText,
  FlipHorizontal,
  Frame,
  Globe,
  Grid2x2,
  Grid3x3,
  Image as ImageIcon,
  ImagePlus,
  IdCard,
  Minimize2,
  Palette,
  PenTool,
  Repeat,
  RotateCcw,
  RotateCw,
  Share2,
  Sparkles,
  Square,
  Stamp,
  Sun,
  Type,
  UserRound,
  Wand2,
  Zap,
  ZoomIn,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import { imageFields, processImage } from "@/lib/image-ops";
import { defaultValues } from "@/lib/forms";
import { FileDrop, FieldInput, RunButton, StatusLine } from "@/components/workspace/shared/ui";
import { ActionRail, type StudioAction } from "@/components/studio/action-rail";
import {
  CropStage,
  CROP_RATIOS,
  fitRatio,
  type Rect,
} from "@/components/studio/crop-stage";
import {
  StudioHint,
  StudioPanel,
  StudioShell,
} from "@/components/studio/studio-shell";
import { StudioOutputCard } from "@/components/studio/studio-output";
import {
  canvasExtension,
  loadBlobImage,
  reencodeImageBlob,
  type CanvasExportFormat,
} from "@/lib/export-canvas";
import {
  EXPORT_QUALITIES,
  IMAGE_EXPORT_FORMATS,
  IMAGE_EXPORT_SIZES,
  type StudioExportSelection,
} from "@/lib/export-options";
import type { StudioOutput } from "@/lib/studio";
import { clamp, cn, downloadBlob, formatBytes, loadImage } from "@/lib/utils";

type Values = Record<string, string | number | boolean>;

const ACTIONS: StudioAction[] = [
  { id: "crop", label: "Crop", group: "Edit", icon: Crop, hint: "Choose an area" },
  { id: "resize", label: "Resize", group: "Edit", icon: Expand, hint: "Width and height" },
  { id: "rotate", label: "Rotate", group: "Edit", icon: RotateCw, hint: "90, 180 or 270°" },
  { id: "flip", label: "Flip", group: "Edit", icon: FlipHorizontal, hint: "Mirror the image" },
  { id: "border", label: "Border", group: "Edit", icon: Frame, hint: "Add a solid frame" },
  { id: "rounded", label: "Rounded", group: "Edit", icon: Square, hint: "Round the corners" },
  { id: "circle", label: "Circle", group: "Edit", icon: Circle, hint: "Circular avatar crop" },
  { id: "upscale", label: "Upscale", group: "Edit", icon: ZoomIn, hint: "2×, 3× or 4×" },
  { id: "filter", label: "Filter", group: "Enhance", icon: Palette, hint: "Warm, cool, noir…" },
  { id: "filter-vintage", label: "Vintage", group: "Enhance", icon: Sun, hint: "Faded film look" },
  { id: "grayscale", label: "B&W", group: "Enhance", icon: Contrast, hint: "Rich monochrome" },
  { id: "sepia", label: "Sepia", group: "Enhance", icon: Sun, hint: "Classic warm tone" },
  { id: "enhance", label: "Enhance", group: "Enhance", icon: Sparkles, hint: "Lift colour and contrast" },
  { id: "sharpen", label: "Sharpen", group: "Enhance", icon: Wand2, hint: "Crisp up soft detail" },
  { id: "blur", label: "Blur", group: "Enhance", icon: Droplets, hint: "Soften the image" },
  { id: "pixelate", label: "Pixelate", group: "Enhance", icon: Grid2x2, hint: "Retro pixel look" },
  { id: "vignette", label: "Vignette", group: "Enhance", icon: Circle, hint: "Darken the edges" },
  { id: "sketch", label: "Sketch", group: "Enhance", icon: PenTool, hint: "Pencil-style edges" },
  { id: "watermark", label: "Watermark", group: "Add", icon: Stamp, hint: "Stamp text" },
  { id: "text", label: "Text", group: "Add", icon: Type, hint: "Overlay a headline" },
  { id: "watermark-image", label: "Logo", group: "Add", icon: ImagePlus, hint: "Place a logo" },
  { id: "profile", label: "Profile", group: "Add", icon: UserRound, hint: "Avatar shapes" },
  { id: "passport", label: "Passport", group: "Add", icon: IdCard, hint: "Print-ready photo" },
  { id: "polaroid", label: "Polaroid", group: "Add", icon: Camera, hint: "Instant-film frame" },
  { id: "compress", label: "Compress", group: "Convert", icon: Zap, hint: "Smaller file" },
  { id: "convert", label: "Convert", group: "Convert", icon: Repeat, hint: "PNG, JPEG or WebP" },
  { id: "webp", label: "WebP", group: "Convert", icon: FileImage, hint: "Modern WebP" },
  { id: "social-resize", label: "Social", group: "Convert", icon: Share2, hint: "Platform presets" },
  { id: "compress-size", label: "Target size", group: "Convert", icon: Minimize2, hint: "Hit a KB target" },
  { id: "metadata", label: "Inspect", group: "Export", icon: FileText, hint: "Read image details" },
  { id: "to-base64", label: "Base64", group: "Export", icon: Code2, hint: "Data URI" },
  { id: "split", label: "Split", group: "Export", icon: Grid3x3, hint: "Tile grid ZIP" },
  { id: "favicon", label: "Favicon", group: "Export", icon: Globe, hint: "Icon kit ZIP" },
  { id: "to-pdf", label: "PDF", group: "Export", icon: FileText, hint: "Image → PDF" },
  { id: "ascii", label: "ASCII", group: "Export", icon: Type, hint: "Text-art export" },
];

const ACTION_DETAILS: Record<
  string,
  { title: string; description: string; run: string; tip: string }
> = {
  crop: {
    title: "Crop the frame",
    description: "Drag a box or pick a ratio, then export the selected area at full resolution.",
    run: "Crop image",
    tip: "Drag inside the selection to move it. Drag the lime handles to resize.",
  },
  resize: {
    title: "Set the output size",
    description: "Choose exact pixels or a scale preset. The original ratio stays locked.",
    run: "Resize image",
    tip: "Upscaling here uses smooth canvas resampling, not AI generation.",
  },
  rotate: {
    title: "Rotate the image",
    description: "Turn the photo by 90, 180 or 270 degrees.",
    run: "Rotate image",
    tip: "Rotation is lossless for the source pixels; export is PNG.",
  },
  flip: {
    title: "Mirror the image",
    description: "Flip horizontally, vertically or both.",
    run: "Flip image",
    tip: "Useful for fixing mirrored selfies or building symmetrical art.",
  },
  border: {
    title: "Add a border",
    description: "Wrap the image in a solid colour frame with a custom width.",
    run: "Add border",
    tip: "The border is added outside the image, so nothing is cropped.",
  },
  rounded: {
    title: "Round the corners",
    description: "Soften the image corners and export with transparency.",
    run: "Round corners",
    tip: "Corner radius is a percentage of the image's shortest side.",
  },
  circle: {
    title: "Make a circular crop",
    description: "Crop the centre square into a transparent circle.",
    run: "Circle crop",
    tip: "Great for avatars and icons. The output is a square PNG.",
  },
  upscale: {
    title: "Enlarge the image",
    description: "Resample the image at 2×, 3× or 4× its original size.",
    run: "Upscale image",
    tip: "Larger outputs can be memory-heavy. Very large files may take a moment.",
  },
  filter: {
    title: "Apply a look",
    description: "Choose a grade. The preview updates before you export.",
    run: "Apply filter",
    tip: "Filters are applied with the Canvas API, then baked into the output.",
  },
  "filter-vintage": {
    title: "Faded film look",
    description: "Warm shadows, soft contrast and a vintage tint.",
    run: "Apply vintage",
    tip: "Combine with Vignette for a more photographic finish.",
  },
  grayscale: {
    title: "Convert to black & white",
    description: "A rich monochrome conversion with contrast preserved.",
    run: "Convert to B&W",
    tip: "Use Enhance afterwards if the result feels flat.",
  },
  sepia: {
    title: "Add sepia toning",
    description: "A warm, classic brown wash for portraits and landscapes.",
    run: "Apply sepia",
    tip: "Sepia works best on images with plenty of midtone detail.",
  },
  enhance: {
    title: "Lift the photo",
    description: "A gentle contrast, brightness and saturation lift.",
    run: "Enhance photo",
    tip: "This is a light touch, not a generative upscale.",
  },
  sharpen: {
    title: "Sharpen soft detail",
    description: "A lightweight convolution pass for crisper edges.",
    run: "Sharpen image",
    tip: "Over-sharpening can add noise. Use it on slightly soft sources.",
  },
  blur: {
    title: "Soften the image",
    description: "A Gaussian-style blur for backgrounds, privacy or mood.",
    run: "Blur image",
    tip: "Higher radius values can be slow on very large images.",
  },
  pixelate: {
    title: "Pixelate the photo",
    description: "Sample the image down and scale it back up with hard pixels.",
    run: "Pixelate image",
    tip: "Use a larger pixel size to obscure faces or text.",
  },
  vignette: {
    title: "Darken the edges",
    description: "A radial gradient that draws the eye toward the centre.",
    run: "Add vignette",
    tip: "Lower strength keeps it subtle; higher strength feels dramatic.",
  },
  sketch: {
    title: "Turn the photo into a sketch",
    description: "An edge-based pencil drawing from the image luminance.",
    run: "Make sketch",
    tip: "Portraits with clear lighting produce the best sketch lines.",
  },
  watermark: {
    title: "Stamp a watermark",
    description: "Add text with a custom size, colour, opacity and corner.",
    run: "Add watermark",
    tip: "The watermark is baked into the exported pixels.",
  },
  text: {
    title: "Overlay text",
    description: "Place a headline or caption on the image.",
    run: "Add text",
    tip: "Long lines wrap automatically to fit the image width.",
  },
  "watermark-image": {
    title: "Place a logo",
    description: "Overlay a second image with opacity, scale and corner controls.",
    run: "Place logo",
    tip: "A transparent PNG logo gives the cleanest result.",
  },
  profile: {
    title: "Build a profile picture",
    description: "Square, circle or ringed avatar with a transparent background.",
    run: "Make profile picture",
    tip: "The output is a square 800 px PNG centred on the source.",
  },
  passport: {
    title: "Crop a passport photo",
    description: "Standard document proportions at 300 DPI.",
    run: "Make passport photo",
    tip: "Check your country's exact requirements before printing.",
  },
  polaroid: {
    title: "Drop into a Polaroid frame",
    description: "A classic instant-film border with an optional caption.",
    run: "Make Polaroid",
    tip: "The frame colour and caption are editable before export.",
  },
  compress: {
    title: "Shrink the file",
    description: "Choose a format, quality and optional max width.",
    run: "Compress image",
    tip: "WebP usually gives the smallest file at the same visual quality.",
  },
  convert: {
    title: "Convert the format",
    description: "Export as PNG, JPEG or WebP with a quality control.",
    run: "Convert image",
    tip: "JPEG has no transparency. Transparent areas become white.",
  },
  webp: {
    title: "Export as WebP",
    description: "A modern format with strong compression and alpha support.",
    run: "Make WebP",
    tip: "WebP is supported by all current browsers.",
  },
  "social-resize": {
    title: "Fit a social size",
    description: "Crop or pad to Instagram, X, LinkedIn, YouTube or Facebook.",
    run: "Resize for social",
    tip: "Cover crops to fill; Contain pads with your chosen background colour.",
  },
  "compress-size": {
    title: "Hit a target file size",
    description: "Search quality automatically to land under a KB target.",
    run: "Compress to size",
    tip: "Extremely small targets may need a lower resolution or format change.",
  },
  metadata: {
    title: "Inspect the source",
    description: "Read dimensions, aspect ratio, type and file size.",
    run: "Inspect image",
    tip: "This is a read-only report. The image is not modified.",
  },
  "to-base64": {
    title: "Encode as Base64",
    description: "Turn the image into a data URI for HTML, CSS or JSON.",
    run: "Encode to Base64",
    tip: "Base64 is about a third larger than the binary file.",
  },
  split: {
    title: "Slice into tiles",
    description: "Cut the image into a rows × columns grid and download a ZIP.",
    run: "Split image",
    tip: "Useful for social grids, puzzles and sprite sheets.",
  },
  favicon: {
    title: "Generate a favicon kit",
    description: "Create eight PNG sizes plus a manifest and HTML snippet.",
    run: "Generate favicons",
    tip: "The source is centre-cropped to a square first.",
  },
  "to-pdf": {
    title: "Wrap the image in a PDF",
    description: "Make a one-page PDF, or add more images as extra pages.",
    run: "Create PDF",
    tip: "Each added image becomes one A4 page, centred and scaled to fit.",
  },
  ascii: {
    title: "Turn the image into ASCII",
    description: "Sample luminance into a monochrome text-art grid.",
    run: "Make ASCII",
    tip: "Use a wider character count for more detail. Copy the result as text.",
  },
};

function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-[10px] font-medium transition",
        active
          ? "border-ink bg-ink text-paper"
          : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

function NumberBox({
  label,
  value,
  onChange,
  suffix = "px",
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-medium text-ink/75">
        {label}
      </span>
      <span className="relative block">
        <input
          type="number"
          min={1}
          max={8192}
          value={Number.isFinite(value) ? value : ""}
          onChange={(event) => onChange(Number(event.target.value))}
          className="h-10 w-full rounded-lg border border-line bg-card px-3 pr-9 font-mono text-sm outline-none transition focus:border-ink/40"
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-muted">
          {suffix}
        </span>
      </span>
    </label>
  );
}

export function ImageStudio({
  tool,
  variant = "embedded",
}: {
  tool: Tool;
  variant?: "embedded" | "page";
}) {
  const initialAction = ACTIONS.some((item) => item.id === tool.op)
    ? tool.op
    : "crop";
  const [action, setAction] = useState(initialAction);
  const [file, setFile] = useState<File | null>(null);
  const [src, setSrc] = useState("");
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [extras, setExtras] = useState<File[]>([]);
  const [crop, setCrop] = useState<Rect | null>(null);
  const [ratio, setRatio] = useState<number | null>(null);
  const [values, setValues] = useState<Record<string, Values>>({});
  const [result, setResult] = useState<StudioOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setImage(null);
    setCrop(null);
    setRatio(null);
    setExtras([]);
    setValues({});
    setResult(null);
    setError("");
    if (!file) {
      setSrc("");
      return;
    }
    const url = URL.createObjectURL(file);
    setSrc(url);
    let cancelled = false;
    loadImage(file)
      .then((loaded) => {
        if (cancelled) return;
        setImage(loaded);
        setCrop({
          x: 0,
          y: 0,
          w: loaded.naturalWidth,
          h: loaded.naturalHeight,
        });
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(
    () => () => {
      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
    },
    [result],
  );

  const naturalW = image?.naturalWidth ?? 0;
  const naturalH = image?.naturalHeight ?? 0;
  const fields = imageFields[action] ?? [];
  const activeValues: Values = {
    ...defaultValues(fields),
    ...(values[action] ?? {}),
  };
  const details = ACTION_DETAILS[action] ?? ACTION_DETAILS.crop;
  const supportsExtras = action === "watermark-image" || action === "to-pdf";
  const resizeW = clamp(
    Math.round(Number(activeValues.width ?? naturalW) || 0),
    1,
    8192,
  );
  const resizeH = clamp(
    Math.round(Number(activeValues.height ?? naturalH) || 0),
    1,
    8192,
  );
  const resizeFree = activeValues.resizeFree === true;
  const cropReady = Boolean(crop && image);
  const canRun =
    Boolean(file) &&
    (action === "crop" ? cropReady : true) &&
    (action === "watermark-image" ? extras.length > 0 : true);

  function setValue(key: string, value: string | number | boolean) {
    setValues((current) => ({
      ...current,
      [action]: { ...(current[action] ?? {}), [key]: value },
    }));
  }

  function chooseRatio(next: number | null) {
    const effective = next === 0 ? naturalW / naturalH : next;
    setRatio(effective);
    if (!crop || !effective || !naturalW || !naturalH) return;
    setCrop(fitRatio(crop, effective, naturalW, naturalH));
  }

  function setResize(dimension: "width" | "height", raw: number) {
    const value = clamp(Math.round(raw || 0), 1, 8192);
    if (dimension === "width") {
      setValue("width", value);
      if (!resizeFree && naturalW > 0)
        setValue(
          "height",
          Math.max(1, Math.round(value * (naturalH / naturalW))),
        );
    } else {
      setValue("height", value);
      if (!resizeFree && naturalH > 0)
        setValue(
          "width",
          Math.max(1, Math.round(value * (naturalW / naturalH))),
        );
    }
  }

  function applyScale(percent: number) {
    if (!naturalW || !naturalH) return;
    setValue("width", Math.max(1, Math.round((naturalW * percent) / 100)));
    setValue("height", Math.max(1, Math.round((naturalH * percent) / 100)));
  }

  function previewFilter(): string {
    const preset = String(activeValues.preset ?? "warm");
    const presets: Record<string, string> = {
      warm: "saturate(1.08) sepia(0.16) contrast(1.03)",
      cool: "saturate(1.05) hue-rotate(8deg) brightness(1.03)",
      cinematic: "contrast(1.12) saturate(0.88) sepia(0.12)",
      fade: "contrast(0.9) brightness(1.1) saturate(0.82) sepia(0.12)",
      noir: "grayscale(1) contrast(1.25) brightness(0.95)",
      vivid: "saturate(1.35) contrast(1.08)",
    };
    if (action === "filter") return presets[preset] ?? "none";
    if (action === "filter-vintage")
      return "sepia(0.45) contrast(0.92) brightness(1.08) saturate(0.85)";
    if (action === "grayscale") return "grayscale(1)";
    if (action === "sepia") return "sepia(1)";
    if (action === "enhance")
      return "contrast(1.08) saturate(1.12) brightness(1.04)";
    if (action === "blur") return `blur(${Number(activeValues.radius ?? 4)}px)`;
    return "none";
  }

  function previewTransform(): string | undefined {
    if (action === "rotate")
      return `rotate(${Number(activeValues.angle ?? 90)}deg)`;
    if (action === "flip") {
      const direction = String(activeValues.direction ?? "horizontal");
      if (direction === "vertical") return "scaleY(-1)";
      if (direction === "both") return "scale(-1, -1)";
      return "scaleX(-1)";
    }
    return undefined;
  }

  function previewRadius(): string | undefined {
    if (action === "rounded")
      return `${clamp(Number(activeValues.radius ?? 20), 0, 50)}%`;
    if (action === "circle") return "9999px";
    return undefined;
  }

  function previewShadow(): string | undefined {
    if (action === "border") {
      const width = Math.max(0, Number(activeValues.borderWidth ?? 24));
      return `0 0 0 ${width}px ${String(activeValues.color ?? "#ffffff")}`;
    }
    return undefined;
  }

  async function run() {
    if (!file) return;
    setError("");
    setLoading(true);
    try {
      const options: Record<string, string | number | boolean | undefined> = {
        ...activeValues,
      };
      if (action === "crop") {
        if (!crop) throw new Error("Choose a crop area first.");
        options.x = Math.round(crop.x);
        options.y = Math.round(crop.y);
        options.width = Math.round(crop.w);
        options.height = Math.round(crop.h);
        options.aspect = "free";
      }
      if (action === "resize") {
        options.width = resizeW;
        options.height = resizeH;
        options.percent = 0;
      }
      const files = supportsExtras ? [file, ...extras] : [file];
      const output = await processImage(action, files, options);
      setResult(output);
    } catch (err) {
      setResult(null);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    if (!file) throw new Error("Load an image first.");
    const options: Record<string, string | number | boolean | undefined> = {
      ...activeValues,
    };
    if (action === "crop") {
      if (!crop) throw new Error("Choose a crop area first.");
      options.x = Math.round(crop.x);
      options.y = Math.round(crop.y);
      options.width = Math.round(crop.w);
      options.height = Math.round(crop.h);
      options.aspect = "free";
    }
    if (action === "resize") {
      options.width = resizeW;
      options.height = resizeH;
      options.percent = 0;
    }
    const files = supportsExtras ? [file, ...extras] : [file];
    const output = await processImage(action, files, options);
    const source = output.blob ?? output.files?.[0]?.blob;
    if (!source) {
      throw new Error(
        output.text
          ? "This action returns text, not a file. Use the output panel to copy it."
          : "This action did not produce an exportable file.",
      );
    }
    if (source.type === "application/pdf") {
      downloadBlob(source, output.filename ?? "image.pdf");
      setResult(output);
      return;
    }
    const image = await loadBlobImage(source);
    const width = image.naturalWidth;
    const targetWidth =
      selection.size === "4k"
        ? 3840
        : selection.size === "3"
          ? width * 3
          : selection.size === "2"
            ? width * 2
            : width;
    const format = selection.format as CanvasExportFormat;
    const blob = await reencodeImageBlob(
      source,
      format,
      Number(selection.quality) || 0.92,
      targetWidth,
    );
    const base = (output.filename ?? file.name).replace(/\.[^.]+$/, "");
    downloadBlob(blob, `${base}.${canvasExtension(format)}`);
    setResult(output);
    setError("");
  }

  function useAsSource(blob: Blob, filename: string) {
    setFile(
      new File([blob], filename, {
        type: blob.type || "image/png",
        lastModified: Date.now(),
      }),
    );
  }

  function chooseFile(next: File | undefined) {
    if (!next) return;
    if (!next.type.startsWith("image/")) {
      setError("Choose an image file (PNG, JPEG, WebP or GIF).");
      return;
    }
    setError("");
    setFile(next);
  }

  const detail = file
    ? `${naturalW ? `${naturalW}×${naturalH} · ` : ""}${formatBytes(file.size)}`
    : undefined;

  const stage = !file ? (
    <div
      className={cn(
        "rounded-2xl border border-ink/10 bg-card p-4 sm:p-5",
        variant === "page" && "flex h-full min-h-[520px] flex-col justify-center",
      )}
    >
      <FileDrop
        files={[]}
        onFiles={(next) => chooseFile(next[0])}
        accept="image/*"
        label="Drop an image to open the studio"
        hint="PNG, JPG, WebP or GIF · nothing is uploaded"
      />
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {[
          { icon: Crop, title: "Edit", copy: "Crop, resize, rotate or flip on the stage." },
          { icon: Palette, title: "Enhance", copy: "Filters, blur, sharpen, sketch and more." },
          { icon: Repeat, title: "Export", copy: "Convert, compress, favicon, PDF, Base64." },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-line bg-paper/50 p-3">
            <item.icon className="h-3.5 w-3.5 text-muted" />
            <p className="mt-2 text-[11px] font-medium">{item.title}</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-muted">{item.copy}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
        Load once · apply any action · export
      </p>
    </div>
  ) : (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-ink/10 bg-card",
        variant === "page" && "flex h-full min-h-[520px] flex-col",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <span className="mono-label text-muted">
          {action === "crop" ? "Crop canvas" : "Preview"}
        </span>
        <span className="font-mono text-[10px] text-muted">
          {naturalW > 0 ? `${naturalW} × ${naturalH}` : "Reading image…"}
          {action === "resize" && naturalW > 0
            ? ` → ${resizeW} × ${resizeH}`
            : ""}
          {action === "crop" && crop
            ? ` · ${Math.round(crop.w)} × ${Math.round(crop.h)} selected`
            : ""}
        </span>
      </div>

      {src &&
        (action === "crop" ? (
          <div className="flex flex-1 flex-col">
            <CropStage
              src={src}
              image={image}
              crop={crop}
              ratio={ratio}
              onChange={setCrop}
            />
          </div>
        ) : (
          <div className="checkerboard relative flex min-h-[340px] flex-1 items-center justify-center overflow-hidden p-4 sm:p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt="Image being edited"
              draggable={false}
              className="max-h-[440px] max-w-full select-none object-contain transition-[filter,transform,border-radius] duration-200"
              style={{
                filter: previewFilter(),
                transform: previewTransform(),
                borderRadius: previewRadius(),
                boxShadow: previewShadow(),
              }}
            />
          </div>
        ))}

      <div className="border-t border-line px-3 py-2.5">
        <p className="text-[10px] leading-relaxed text-muted">
          {action === "crop"
            ? "Drag inside the selection to move it, drag the handles to resize, or pick a ratio below."
            : "The stage previews the action where possible. Export bakes the edit into a new file."}
        </p>
      </div>
    </div>
  );

  const cropSummary =
    action === "crop" && crop && image ? (
      <div className="rounded-xl border border-line bg-paper/50 p-3">
        <div className="flex items-end gap-1.5">
          <span className="serif text-4xl leading-none tracking-[-0.03em]">
            {Math.round(crop.w)}
          </span>
          <span className="pb-1 text-muted">×</span>
          <span className="serif text-4xl leading-none tracking-[-0.03em]">
            {Math.round(crop.h)}
          </span>
          <span className="pb-1 font-mono text-[10px] text-muted">px</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line/60">
          <div
            className="h-full rounded-full bg-lime-deep transition-[width]"
            style={{
              width: `${Math.round(
                ((crop.w * crop.h) / (naturalW * naturalH)) * 100,
              )}%`,
            }}
          />
        </div>
        <p className="mt-1.5 text-[10px] text-muted">
          {Math.round(((crop.w * crop.h) / (naturalW * naturalH)) * 100)}% of
          the original · x {Math.round(crop.x)} · y {Math.round(crop.y)}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {CROP_RATIOS.map((item) => {
            const value =
              item.ratio === null
                ? null
                : item.ratio === 0
                  ? naturalW / naturalH
                  : item.ratio;
            const active =
              value === null
                ? ratio === null
                : ratio !== null && Math.abs(ratio - value) < 0.0001;
            return (
              <Chip
                key={item.label}
                active={active}
                onClick={() => chooseRatio(item.ratio)}
              >
                {item.label}
              </Chip>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => {
            setRatio(null);
            setCrop({ x: 0, y: 0, w: naturalW, h: naturalH });
          }}
          className="mt-3 inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-1 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink"
        >
          <RotateCcw className="h-3 w-3" /> Reset selection
        </button>
      </div>
    ) : null;

  const resizeControls =
    action === "resize" && image ? (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <NumberBox label="Width" value={resizeW} onChange={(v) => setResize("width", v)} />
          <NumberBox label="Height" value={resizeH} onChange={(v) => setResize("height", v)} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[25, 50, 75, 100, 150, 200].map((percent) => (
            <Chip
              key={percent}
              active={
                Math.round((resizeW / Math.max(1, naturalW)) * 100) === percent
              }
              onClick={() => applyScale(percent)}
            >
              {percent}%
            </Chip>
          ))}
          <Chip
            active={!resizeFree}
            onClick={() => setValue("resizeFree", resizeFree)}
          >
            {resizeFree ? "Free ratio" : "Ratio locked"}
          </Chip>
        </div>
      </div>
    ) : null;

  const metadataInfo =
    action === "metadata" && file && image ? (
      <div className="grid grid-cols-2 gap-2 font-mono text-[10px] text-muted">
        {[
          ["Dimensions", `${naturalW} × ${naturalH}`],
          ["Aspect", `${naturalW / gcd(naturalW, naturalH)}:${naturalH / gcd(naturalW, naturalH)}`],
          ["Format", file.type || "unknown"],
          ["File size", formatBytes(file.size)],
          ["Megapixels", `${((naturalW * naturalH) / 1_000_000).toFixed(2)} MP`],
          ["Orientation", naturalW > naturalH ? "Landscape" : naturalW < naturalH ? "Portrait" : "Square"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-line bg-paper/50 p-2.5">
            <p className="text-[9px] uppercase tracking-[0.12em]">{label}</p>
            <p className="mt-1 truncate text-xs text-ink">{value}</p>
          </div>
        ))}
      </div>
    ) : null;

  const extrasPicker = supportsExtras ? (
    <div className="mt-3">
      <FileDrop
        files={extras}
        onFiles={setExtras}
        accept="image/*"
        multiple={action === "to-pdf"}
        compact
        label={
          action === "watermark-image"
            ? "Drop the logo image"
            : "Add more images as extra PDF pages"
        }
        hint={
          action === "watermark-image"
            ? "transparent PNG works best"
            : "optional · page 1 is the main image"
        }
      />
      {action === "watermark-image" && extras.length === 0 && (
        <p className="mt-2 text-[10px] leading-relaxed text-muted">
          Add a second image for the logo before exporting.
        </p>
      )}
    </div>
  ) : null;

  const inspector = (
    <StudioPanel
      eyebrow={ACTIONS.find((item) => item.id === action)?.group ?? "Edit"}
      title={details.title}
      description={details.description}
    >
      {!file ? (
        <div className="flex min-h-[140px] flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-4 text-center">
          <ImageIcon className="h-5 w-5 text-muted/60" />
          <p className="mt-2 text-[11px] text-muted">
            Load an image to unlock this action.
          </p>
        </div>
      ) : (
        <>
          {cropSummary}
          {resizeControls}
          {metadataInfo}

          {fields.length > 0 && (
            <div className="mt-3 grid gap-3">
              {fields.map((field) => (
                <FieldInput
                  key={field.key}
                  field={field}
                  value={activeValues[field.key]}
                  onChange={(value) => setValue(field.key, value)}
                />
              ))}
            </div>
          )}

          {extrasPicker}

          <div className="mt-4">
            <RunButton onClick={() => void run()} loading={loading} disabled={!canRun}>
              {details.run}
            </RunButton>
          </div>
          <div className="mt-2">
            <StatusLine
              loading={loading}
              error={error}
              success={result ? "Finished locally in this tab." : undefined}
            />
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-muted">
            {details.tip}
          </p>
        </>
      )}
    </StudioPanel>
  );

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => {
          chooseFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <StudioShell
        label="Image studio"
        actionLabel={ACTIONS.find((item) => item.id === action)?.label}
        hint="Load an image once — every action works on the same source."
        variant={variant}
        asset={file ? { name: file.name, detail } : null}
        onReplace={() => inputRef.current?.click()}
        exportConfig={{
          title: "Export image",
          description: "Choose a file format, size and quality.",
          formats: IMAGE_EXPORT_FORMATS,
          sizes: IMAGE_EXPORT_SIZES,
          qualities: EXPORT_QUALITIES,
          defaultFormat: "png",
          defaultSize: "1",
          defaultQuality: "0.92",
        }}
        onExport={exportWithOptions}
        onClear={() => {
          setFile(null);
          setResult(null);
        }}
        rail={
          <ActionRail
            actions={ACTIONS}
            active={action}
            onSelect={(id) => {
              setAction(id);
              setError("");
            }}
          />
        }
        stage={stage}
        inspector={inspector}
        output={
          <StudioOutputCard
            output={result}
            onUseAsSource={(blob, filename) => useAsSource(blob, filename)}
          />
        }
      />
    </>
  );
}

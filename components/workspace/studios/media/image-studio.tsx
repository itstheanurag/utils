"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Columns2,
  Redo2,
  SlidersHorizontal,
  Circle,
  Contrast,
  Crop,
  Droplets,
  Eraser,
  Expand,
  FlipHorizontal,
  Frame,
  Grid2x2,
  Image as ImageIcon,
  ImagePlus,
  IdCard,
  Layers,
  Palette,
  PenTool,
  Repeat,
  RotateCcw,
  RotateCw,
  Sparkles,
  Square,
  Stamp,
  Sun,
  Type,
  Undo2,
  UserRound,
  Wand2,
  Zap,
  ZoomIn,
} from "lucide-react";
import { ImageComparison } from "@/components/studio/image-comparison";
import {
  PolaroidPresets,
  PolaroidPreview,
} from "@/components/studio/polaroid-presets";
import type { Tool } from "@/lib/registry";
import { imageFields, processImage } from "@/lib/ops/image-ops";
import { imageAdjustmentCss, imageFilterCss } from "@/lib/ops/image/filters";
import { defaultValues } from "@/lib/ops/forms";
import {
  FileDrop,
  FieldInput,
  RunButton,
  StatusLine,
} from "@/components/workspace/shared/ui";
import type { StudioAction } from "@/components/studio/action-rail";
import {
  ImageWorkspace,
  ImageWelcome,
  ImageFilterGallery,
  ImageBorderPreview,
  ImageBorderStyles,
} from "@/components/studio/image-workspace";
import {
  CropStage,
  CROP_RATIOS,
  fitRatio,
  type Rect,
} from "@/components/studio/crop-stage";
import { StudioPanel } from "@/components/studio/studio-shell";
import { StudioOutputCard } from "@/components/studio/studio-output";
import {
  canvasExtension,
  loadBlobImage,
  reencodeImageBlob,
  type CanvasExportFormat,
} from "@/lib/ops/export-canvas";
import {
  EXPORT_QUALITIES,
  IMAGE_EXPORT_FORMATS,
  IMAGE_EXPORT_SIZES,
  type StudioExportSelection,
} from "@/lib/ops/export-options";
import type { StudioOutput } from "@/lib/ops/studio";
import { clamp, cn, downloadBlob, formatBytes, loadImage } from "@/lib/utils";

type Values = Record<string, string | number | boolean>;

const ACTIONS: StudioAction[] = [
  {
    id: "crop",
    label: "Crop",
    group: "Edit",
    icon: Crop,
    hint: "Choose an area",
  },
  {
    id: "straighten",
    label: "Straighten",
    group: "Edit",
    icon: RotateCcw,
    hint: "Fix a tilted horizon",
  },
  {
    id: "resize",
    label: "Resize",
    group: "Edit",
    icon: Expand,
    hint: "Width and height",
  },
  {
    id: "rotate",
    label: "Rotate",
    group: "Edit",
    icon: RotateCw,
    hint: "90, 180 or 270°",
  },
  {
    id: "flip",
    label: "Flip",
    group: "Edit",
    icon: FlipHorizontal,
    hint: "Mirror the image",
  },
  {
    id: "border",
    label: "Border",
    group: "Edit",
    icon: Frame,
    hint: "Frame styles and rounded corners",
  },
  {
    id: "rounded",
    label: "Rounded",
    group: "Edit",
    icon: Square,
    hint: "Round the corners",
  },
  {
    id: "circle",
    label: "Circle",
    group: "Edit",
    icon: Circle,
    hint: "Circular avatar crop",
  },
  {
    id: "upscale",
    label: "Upscale",
    group: "Edit",
    icon: ZoomIn,
    hint: "2×, 3× or 4×",
  },
  {
    id: "adjust",
    label: "Adjust",
    group: "Enhance",
    icon: SlidersHorizontal,
    hint: "Light, contrast and colour",
  },
  {
    id: "filter",
    label: "Filter",
    group: "Enhance",
    icon: Palette,
    hint: "Warm, cool, noir…",
  },
  {
    id: "filter-vintage",
    label: "Vintage",
    group: "Enhance",
    icon: Sun,
    hint: "Faded film look",
  },
  {
    id: "grayscale",
    label: "B&W",
    group: "Enhance",
    icon: Contrast,
    hint: "Rich monochrome",
  },
  {
    id: "sepia",
    label: "Sepia",
    group: "Enhance",
    icon: Sun,
    hint: "Classic warm tone",
  },
  {
    id: "enhance",
    label: "Enhance",
    group: "Enhance",
    icon: Sparkles,
    hint: "Lift colour and contrast",
  },
  {
    id: "sharpen",
    label: "Sharpen",
    group: "Enhance",
    icon: Wand2,
    hint: "Crisp up soft detail",
  },
  {
    id: "blur",
    label: "Blur",
    group: "Enhance",
    icon: Droplets,
    hint: "Soften the image",
  },
  {
    id: "pixelate",
    label: "Pixelate",
    group: "Enhance",
    icon: Grid2x2,
    hint: "Retro pixel look",
  },
  {
    id: "vignette",
    label: "Vignette",
    group: "Enhance",
    icon: Circle,
    hint: "Darken the edges",
  },
  {
    id: "sketch",
    label: "Sketch",
    group: "Enhance",
    icon: PenTool,
    hint: "Pencil-style edges",
  },
  {
    id: "backdrop",
    label: "Backdrop",
    group: "Add",
    icon: Layers,
    hint: "Place the image on a colour",
  },
  {
    id: "remove-bg",
    label: "Remove BG",
    group: "Add",
    icon: Eraser,
    hint: "Isolate people, products and pets",
  },
  {
    id: "watermark",
    label: "Watermark",
    group: "Add",
    icon: Stamp,
    hint: "Stamp text",
  },
  {
    id: "text",
    label: "Text",
    group: "Add",
    icon: Type,
    hint: "Overlay a headline",
  },
  {
    id: "watermark-image",
    label: "Logo",
    group: "Add",
    icon: ImagePlus,
    hint: "Place a logo",
  },
  {
    id: "profile",
    label: "Profile",
    group: "Add",
    icon: UserRound,
    hint: "Avatar shapes",
  },
  {
    id: "passport",
    label: "Passport",
    group: "Add",
    icon: IdCard,
    hint: "Print-ready photo",
  },
  {
    id: "polaroid",
    label: "Polaroid",
    group: "Add",
    icon: Camera,
    hint: "Instant-film frame",
  },
  {
    id: "convert",
    label: "Convert",
    group: "Export",
    icon: Repeat,
    hint: "PNG, JPEG or WebP",
  },
  {
    id: "compress",
    label: "Compress",
    group: "Export",
    icon: Zap,
    hint: "Smaller file",
  },
];

const ACTION_DETAILS: Record<
  string,
  { title: string; description: string; run: string; tip: string }
> = {
  adjust: {
    title: "Light & colour",
    description: "Fine-tune brightness, contrast and saturation together.",
    run: "Apply adjustments",
    tip: "Your adjustments carry over when you switch tools.",
  },
  crop: {
    title: "Crop the frame",
    description:
      "Drag a free-style box or pick a ratio, then export the selected area at full resolution.",
    run: "Crop image",
    tip: "Choose Free for a custom box or a preset ratio. Export as PNG, JPEG or WebP from the header.",
  },
  straighten: {
    title: "Straighten the horizon",
    description:
      "Nudge the image by a fraction of a degree to level tilted shots.",
    run: "Straighten image",
    tip: "The canvas grows to fit the rotation, so keep angles small.",
  },
  backdrop: {
    title: "Place on a backdrop",
    description:
      "Add breathing room around the image with a flat colour and rounded corners.",
    run: "Apply backdrop",
    tip: "Backdrops are useful for product shots and social posts that need margins.",
  },
  "remove-bg": {
    title: "Remove the background",
    description:
      "Keep the subject and make the background transparent. Choose People for portraits, or Any subject for products, pets and more.",
    run: "Remove background",
    tip: "The first use downloads a model: about 5 MB on CPU or a larger model with GPU acceleration. People uses about 25 MB. Your image stays on your device.",
  },
  resize: {
    title: "Set the output size",
    description:
      "Choose exact pixels or a scale preset. The original ratio stays locked.",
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
    description:
      "Choose a frame style, adjust its width and soften the corners.",
    run: "Add border",
    tip: "The frame sits outside your image. Rounded corners and gaps export with transparency.",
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
    description:
      "Overlay a second image with opacity, scale and corner controls.",
    run: "Place logo",
    tip: "A transparent PNG logo gives the cleanest result.",
  },
  profile: {
    title: "Build a profile picture",
    description:
      "Square, circle or ringed avatar with a transparent background.",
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
    description: "Pick a finished look, then add your own caption.",
    run: "Make Polaroid",
    tip: "Each preview uses your photo. Choose a style to preview it on the canvas.",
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
    title: "Slice into strips",
    description:
      "Cut the image into 2–20 equal vertical or horizontal pieces and download a ZIP.",
    run: "Split image",
    tip: "Useful for social grids, puzzles, sprite sheets and carousels.",
  },
  favicon: {
    title: "Generate a favicon kit",
    description: "Create eight PNG sizes plus a manifest and HTML snippet.",
    run: "Generate favicons",
    tip: "The source is centre-cropped to a square first.",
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
      aria-pressed={active}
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
  const [notice, setNotice] = useState("");
  const [comparing, setComparing] = useState(false);
  const [previewLive, setPreviewLive] = useState(false);
  const [progress, setProgress] = useState("");
  const [controlsChanged, setControlsChanged] = useState(false);
  const [redoEdits, setRedoEdits] = useState<
    { id: string; label: string; file: File }[]
  >([]);
  const [stageDragging, setStageDragging] = useState(false);
  const [applied, setApplied] = useState<
    { id: string; label: string; file: File }[]
  >([]);
  const originalFileRef = useRef<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setImage(null);
    setCrop(null);
    setRatio(null);
    setExtras([]);
    setValues({});
    setControlsChanged(false);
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
  const supportsExtras = action === "watermark-image";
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
    setPreviewLive(true);
    setControlsChanged(true);
    setValues((current) => ({
      ...current,
      [action]: { ...(current[action] ?? {}), [key]: value },
    }));
  }

  function chooseRatio(next: number | null) {
    setPreviewLive(true);
    const effective = next === 0 ? naturalW / naturalH : next;
    setRatio(effective);
    if (!crop || !effective || !naturalW || !naturalH) return;
    setCrop(fitRatio(crop, effective, naturalW, naturalH));
  }

  function setResize(dimension: "width" | "height", raw: number) {
    setPreviewLive(true);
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
    setPreviewLive(true);
    if (!naturalW || !naturalH) return;
    setValue("width", Math.max(1, Math.round((naturalW * percent) / 100)));
    setValue("height", Math.max(1, Math.round((naturalH * percent) / 100)));
  }

  function previewFilter(): string {
    if (!previewLive) return "none";
    if (action === "adjust") return imageAdjustmentCss(activeValues);
    if (action === "filter")
      return imageFilterCss(String(activeValues.preset ?? "original"));
    if (action === "filter-vintage") return imageFilterCss("vintage");
    if (action === "grayscale") return "grayscale(1)";
    if (action === "sepia") return "sepia(1)";
    if (action === "enhance")
      return "contrast(1.08) saturate(1.12) brightness(1.04)";
    if (action === "blur") return `blur(${Number(activeValues.radius ?? 4)}px)`;
    return "none";
  }

  function previewTransform(): string | undefined {
    if (!previewLive) return undefined;
    if (action === "straighten")
      return `rotate(${Number(activeValues.angle ?? 0)}deg)`;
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
    if (!previewLive) return undefined;
    if (action === "rounded")
      return `${clamp(Number(activeValues.radius ?? 20), 0, 50)}%`;
    if (action === "circle") return "9999px";
    return undefined;
  }

  const hasPendingEdit = Boolean(
    file &&
    image &&
    previewLive &&
    ((controlsChanged && canRun) ||
      (action === "crop"
        ? crop &&
          (crop.x !== 0 ||
            crop.y !== 0 ||
            Math.round(crop.w) !== naturalW ||
            Math.round(crop.h) !== naturalH)
        : action === "resize"
          ? resizeW !== naturalW || resizeH !== naturalH
          : action === "filter"
            ? activeValues.preset !== "original"
            : action === "adjust"
              ? ["brightness", "contrast", "saturation"].some(
                  (key) => Number(activeValues[key] ?? 100) !== 100,
                )
              : [
                  "filter",
                  "filter-vintage",
                  "grayscale",
                  "sepia",
                  "enhance",
                  "blur",
                  "rounded",
                  "circle",
                  "rotate",
                  "flip",
                  "straighten",
                  "border",
                  "polaroid",
                ].includes(action))),
  );

  async function run(): Promise<boolean> {
    if (!file || !canRun || loading) return false;
    setError("");
    setLoading(true);
    setProgress("");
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
      const output = await processImage(
        action,
        files,
        options,
        "",
        setProgress,
      );
      if (!applyOutput(output)) setResult(output);
      return true;
    } catch (err) {
      setResult(null);
      setError((err as Error).message);
      return false;
    } finally {
      setLoading(false);
      setProgress("");
    }
  }

  async function selectAction(id: string) {
    if (loading || id === action) return;
    if (hasPendingEdit && !(await run())) return;
    setAction(id);
    setControlsChanged(false);
    setError("");
    setNotice("");
    setPreviewLive(true);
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
    // Export the committed canvas unless there is a new visual preview to include.
    const output = hasPendingEdit
      ? await processImage(action, files, options)
      : null;
    const source = output ? (output.blob ?? output.files?.[0]?.blob) : file;
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    if (!source) {
      throw new Error(
        output?.text
          ? "This action returns text, not a file. Use the output panel to copy it."
          : "This action did not produce an exportable file.",
      );
    }
    if (source.type === "application/pdf") {
      downloadBlob(source, output?.filename ?? "image.pdf");
      setNotice("PDF exported.");
      setError("");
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
    const base = (output?.filename ?? file.name).replace(/\.[^.]+$/, "");
    downloadBlob(blob, `${base}.${canvasExtension(format)}`);
    setNotice(`Exported as ${format.toUpperCase()}.`);
    setError("");
  }

  function useAsSource(blob: Blob, filename: string) {
    const next = new File([blob], filename, {
      type: blob.type || "image/png",
      lastModified: Date.now(),
    });
    originalFileRef.current = next;
    setApplied([]);
    setRedoEdits([]);
    setPreviewLive(false);
    setFile(next);
  }

  const chooseFile = useCallback((next: File | undefined) => {
    if (!next) return;
    if (!next.type.startsWith("image/")) {
      setError("Choose an image file (PNG, JPEG, WebP or GIF).");
      return;
    }
    setComparing(false);
    setError("");
    setNotice("");
    setPreviewLive(false);
    originalFileRef.current = next;
    setApplied([]);
    setRedoEdits([]);
    setFile(next);
  }, []);

  useEffect(() => {
    function handlePaste(event: ClipboardEvent) {
      if (loading) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.closest("input, textarea, select"))
      )
        return;
      const pasted = Array.from(event.clipboardData?.files ?? []).find((item) =>
        item.type.startsWith("image/"),
      );
      if (!pasted) return;
      event.preventDefault();
      chooseFile(pasted);
    }
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [chooseFile, loading]);

  function labelFor(id: string) {
    return ACTIONS.find((item) => item.id === id)?.label ?? id;
  }

  function applyOutput(output: StudioOutput) {
    const blob = output.blob;
    if (!blob || !blob.type.startsWith("image/")) return false;
    const next = new File(
      [blob],
      output.filename ?? file?.name ?? "image.png",
      {
        type: blob.type,
        lastModified: Date.now(),
      },
    );
    setRedoEdits([]);
    setControlsChanged(false);
    if (output.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setApplied((current) => [
      ...current,
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        label: labelFor(action),
        file: next,
      },
    ]);
    setFile(next);
    setPreviewLive(false);
    setError("");
    setNotice(`${labelFor(action)} applied to the image.`);
    return true;
  }

  function revertTo(index: number) {
    const target =
      index >= 0 && applied[index]
        ? applied[index].file
        : originalFileRef.current;
    if (!target) return;
    setRedoEdits((current) => [...applied.slice(index + 1), ...current]);
    setApplied((current) => current.slice(0, index + 1));
    setFile(target);
    setPreviewLive(false);
    setError("");
    setNotice(
      index >= 0
        ? `Reverted to ${applied[index].label}.`
        : "Reverted to the original image.",
    );
  }

  function undoEdit() {
    if (!applied.length) return;
    revertTo(applied.length - 2);
  }

  function redoEdit() {
    const next = redoEdits[0];
    if (!next) return;
    setApplied((current) => [...current, next]);
    setRedoEdits((current) => current.slice(1));
    setFile(next.file);
    setPreviewLive(false);
    setError("");
    setNotice(`${next.label} restored.`);
  }

  function resetEdits() {
    revertTo(-1);
  }

  const detail = file
    ? `${naturalW ? `${naturalW}×${naturalH} · ` : ""}${formatBytes(file.size)}`
    : undefined;

  const comparisonFile = hasPendingEdit
    ? ["crop", "resize"].includes(action)
      ? null
      : file
    : applied.length > 0
      ? applied.length > 1
        ? applied[applied.length - 2].file
        : originalFileRef.current
      : null;

  const editedPreview =
    action === "border" && image && previewLive ? (
      <ImageBorderPreview image={image} values={activeValues} />
    ) : action === "polaroid" && image && previewLive ? (
      <PolaroidPreview
        image={image}
        preset={String(activeValues.preset ?? "classic")}
        caption={String(activeValues.caption ?? "")}
      />
    ) : (
      // Local image URLs preserve the full-resolution source.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt="Image being edited"
        draggable={false}
        className="max-h-[440px] max-w-full select-none object-contain motion-safe:transition-[filter,transform,border-radius] motion-safe:duration-200"
        style={{
          filter: previewFilter(),
          transform: previewTransform(),
          borderRadius: previewRadius(),
        }}
      />
    );

  const stage = !file ? (
    <ImageWelcome
      onChoose={() => inputRef.current?.click()}
      onDrop={(files) => chooseFile(files[0])}
      dragging={stageDragging}
      onDraggingChange={setStageDragging}
    />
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
        <button
          type="button"
          aria-pressed={comparing && Boolean(comparisonFile)}
          disabled={!comparisonFile}
          onClick={() => setComparing((value) => !value)}
          title={
            comparisonFile
              ? "Compare this edit with its source"
              : "Make an edit to compare the result"
          }
          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium text-muted hover:text-ink aria-pressed:border-brand/30 aria-pressed:bg-brand-soft aria-pressed:text-brand disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Columns2 className="size-3.5" />
          {comparing && comparisonFile
            ? "Back to editor"
            : "Compare before / after"}
        </button>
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
        (comparing && comparisonFile ? (
          <ImageComparison before={comparisonFile} after={editedPreview} />
        ) : action === "crop" ? (
          <div className="flex flex-1 flex-col">
            <CropStage
              src={src}
              image={image}
              crop={crop}
              ratio={ratio}
              onChange={(next) => {
                setPreviewLive(true);
                setCrop(next);
              }}
            />
          </div>
        ) : (
          <div className="checkerboard relative flex min-h-[340px] flex-1 items-center justify-center overflow-hidden p-4 sm:p-6">
            {editedPreview}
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
          <NumberBox
            label="Width"
            value={resizeW}
            onChange={(v) => setResize("width", v)}
          />
          <NumberBox
            label="Height"
            value={resizeH}
            onChange={(v) => setResize("height", v)}
          />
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
            onClick={() => setValue("resizeFree", !resizeFree)}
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
          [
            "Aspect",
            `${naturalW / gcd(naturalW, naturalH)}:${naturalH / gcd(naturalW, naturalH)}`,
          ],
          ["Format", file.type || "unknown"],
          ["File size", formatBytes(file.size)],
          [
            "Megapixels",
            `${((naturalW * naturalH) / 1_000_000).toFixed(2)} MP`,
          ],
          [
            "Orientation",
            naturalW > naturalH
              ? "Landscape"
              : naturalW < naturalH
                ? "Portrait"
                : "Square",
          ],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-line bg-paper/50 p-2.5"
          >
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
        compact
        label="Drop the logo image"
        hint="transparent PNG works best"
      />
      {extras.length === 0 && (
        <p className="mt-2 text-[10px] leading-relaxed text-muted">
          Add a second image for the logo before exporting.
        </p>
      )}
    </div>
  ) : null;

  const inspector = (
    <StudioPanel
      eyebrow={
        !file
          ? "Get started"
          : (ACTIONS.find((item) => item.id === action)?.group ?? "Edit")
      }
      title={!file ? "One canvas, every tool" : details.title}
      description={
        !file
          ? "Load an image once, then apply any action to it. Effects stay on the canvas and can be undone at any time."
          : details.description
      }
    >
      {!file ? (
        <div className="space-y-3">
          <ol className="space-y-3">
            {[
              {
                title: "Load once",
                copy: "Drop, browse or paste an image onto the canvas.",
              },
              {
                title: "Edit in place",
                copy: "Every tool works on the same image. Applied effects stick until you revert them.",
              },
              {
                title: "Export when ready",
                copy: "Pick a format, size and quality from the header.",
              },
            ].map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line bg-paper/70 font-mono text-[9px] text-muted">
                  0{index + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium">{step.title}</p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                    {step.copy}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-line bg-card py-2 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
          >
            <ImagePlus className="h-3.5 w-3.5" /> Choose image
          </button>
        </div>
      ) : (
        <>
          {(applied.length > 0 || redoEdits.length > 0) && (
            <div className="mb-3 rounded-xl border border-line bg-paper/50 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-medium text-ink/70">
                  Applied edits · {applied.length}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={undoEdit}
                    disabled={loading || !applied.length}
                    className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-1.5 py-1 text-[9px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
                  >
                    <Undo2 className="h-2.5 w-2.5" /> Undo
                  </button>
                  <button
                    type="button"
                    onClick={redoEdit}
                    disabled={loading || !redoEdits.length}
                    className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-1.5 py-1 text-[9px] font-medium text-muted disabled:opacity-40"
                  >
                    <Redo2 className="h-2.5 w-2.5" /> Redo
                  </button>
                  <button
                    type="button"
                    disabled={loading || !applied.length}
                    onClick={resetEdits}
                    className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-1.5 py-1 text-[9px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
                  >
                    <RotateCcw className="h-2.5 w-2.5" /> Reset
                  </button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {applied.map((edit, index) => (
                  <button
                    key={edit.id}
                    type="button"
                    disabled={loading}
                    onClick={() => revertTo(index)}
                    title={`Revert to after ${edit.label}`}
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[9px] font-medium transition",
                      index === applied.length - 1
                        ? "border-ink/25 bg-card text-ink"
                        : "border-line bg-card/70 text-muted hover:border-ink/30 hover:text-ink",
                    )}
                  >
                    {edit.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <fieldset disabled={loading} className="min-w-0 disabled:opacity-60">
            {action === "filter" && src ? (
              <ImageFilterGallery
                src={src}
                active={String(activeValues.preset ?? "original")}
                onSelect={(preset) => setValue("preset", preset)}
              />
            ) : null}
            {action === "border" ? (
              <ImageBorderStyles
                active={String(activeValues.borderStyle ?? "solid")}
                onSelect={(style) => setValue("borderStyle", style)}
              />
            ) : null}
            {action === "polaroid" && image ? (
              <PolaroidPresets
                image={image}
                active={String(activeValues.preset ?? "classic")}
                caption={String(activeValues.caption ?? "")}
                onSelect={(preset) => setValue("preset", preset)}
              />
            ) : null}
            {cropSummary}
            {resizeControls}
            {metadataInfo}

            {fields.length > 0 && (
              <div className="mt-3 grid gap-3">
                {fields
                  .filter(
                    (field) =>
                      !(
                        action === "border" &&
                        (field.key === "borderStyle" ||
                          (field.key === "color2" &&
                            activeValues.borderStyle !== "gradient"))
                      ) &&
                      !(action === "filter" && field.key === "preset") &&
                      !(
                        action === "polaroid" &&
                        ["preset", "color"].includes(field.key)
                      ) &&
                      !(
                        action === "remove-bg" &&
                        activeValues.mode !== "flat" &&
                        ["tolerance", "softness"].includes(field.key)
                      ),
                  )
                  .map((field) => (
                    <FieldInput
                      key={field.key}
                      field={
                        field.type === "number" &&
                        field.min !== undefined &&
                        field.max !== undefined
                          ? { ...field, type: "range" }
                          : field
                      }
                      value={activeValues[field.key]}
                      onChange={(value) => setValue(field.key, value)}
                    />
                  ))}
              </div>
            )}

            {extrasPicker}
          </fieldset>

          <div className="mt-4">
            <RunButton
              onClick={() => void run()}
              loading={loading}
              disabled={!canRun}
            >
              {details.run}
            </RunButton>
          </div>
          {progress ? (
            <p
              role="status"
              className="mt-3 text-xs leading-relaxed text-muted"
            >
              {progress}
            </p>
          ) : null}
          <div className="mt-2">
            <StatusLine
              loading={loading}
              error={error}
              success={
                notice || (result ? "Finished locally in this tab." : undefined)
              }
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
      <ImageWorkspace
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
          setApplied([]);
          setRedoEdits([]);
          setNotice("");
          setPreviewLive(true);
          originalFileRef.current = null;
        }}
        actions={ACTIONS}
        active={action}
        busy={loading}
        onChoose={() => inputRef.current?.click()}
        onSelect={(id) => void selectAction(id)}
        stage={stage}
        inspector={inspector}
        output={
          result ? (
            <StudioOutputCard
              output={result}
              onUseAsSource={(blob, filename) => useAsSource(blob, filename)}
            />
          ) : undefined
        }
      />
    </>
  );
}

"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { ImagePlus, Upload } from "lucide-react";
import { VisualStudioWorkspace } from "./visual-studio-workspace";
import type { StudioShell } from "./studio-shell";
import type { StudioAction } from "./action-rail";
import { IMAGE_BORDER_STYLES, renderImageBorder } from "@/lib/ops/image/border";
import { IMAGE_FILTERS } from "@/lib/ops/image/filters";

type Props = Omit<ComponentProps<typeof StudioShell>, "rail"> & {
  actions: StudioAction[];
  active: string;
  onSelect: (id: string) => void;
  onChoose: () => void;
  busy?: boolean;
  previewSrc?: string;
};

export function ImageWorkspace({
  actions,
  active,
  onSelect,
  onChoose,
  busy,
  previewSrc,
  ...props
}: Props) {
  return (
    <VisualStudioWorkspace
      {...props}
      medium="image"
      actions={actions}
      active={active}
      onSelect={onSelect}
      busy={busy}
      previewSrc={previewSrc}
      onReplace={props.onReplace ?? onChoose}
    />
  );
}

export function ImageWelcome({
  onChoose,
  onDrop,
  dragging,
  onDraggingChange,
}: {
  onChoose: () => void;
  onDrop: (files: FileList) => void;
  dragging: boolean;
  onDraggingChange: (value: boolean) => void;
}) {
  return (
    <div
      className="relative flex min-h-[510px] flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper-2/30 px-5 py-10 text-center data-[dragging=true]:border-brand data-[dragging=true]:bg-brand-soft [&>h2]:mt-3 [&>h2]:font-serif [&>h2]:text-4xl [&>h2]:leading-tight [&>h2]:tracking-tight [&>p]:mt-4 [&>p]:mb-6 [&>p]:text-xs [&>p]:leading-loose [&>p]:text-muted"
      data-dragging={dragging}
      onDragOver={(event) => {
        event.preventDefault();
        onDraggingChange(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          onDraggingChange(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDraggingChange(false);
        onDrop(event.dataTransfer.files);
      }}
    >
      <div
        className="relative my-2 h-32 w-48 [&>div]:absolute [&>div]:h-28 [&>div]:w-28 [&>div]:rounded-sm [&>div]:border-[6px] [&>div]:border-b-[20px] [&>div]:border-card [&>div]:shadow-lg [&>div:nth-child(1)]:top-3 [&>div:nth-child(1)]:left-0 [&>div:nth-child(1)]:-rotate-12 [&>div:nth-child(1)]:bg-mint [&>div:nth-child(2)]:top-3 [&>div:nth-child(2)]:right-0 [&>div:nth-child(2)]:rotate-12 [&>div:nth-child(2)]:bg-lilac [&>div:nth-child(3)]:top-0 [&>div:nth-child(3)]:left-10 [&>div:nth-child(3)]:-rotate-2 [&>div:nth-child(3)]:bg-sand [&>span]:absolute [&>span]:right-3 [&>span]:-bottom-1 [&>span]:rotate-6 [&>span]:rounded-lg [&>span]:border-4 [&>span]:border-paper [&>span]:bg-ink [&>span]:p-2.5 [&>span]:text-lime"
        aria-hidden="true"
      >
        <div />
        <div />
        <div />
        <span>
          <ImagePlus size={23} />
        </span>
      </div>
      <span className="mono-label mt-8 text-brand">MAKE IT YOURS</span>
      <h2>{dragging ? "Drop it. Let’s create." : "Good images start here."}</h2>
      <p>
        Crop a little. Change the mood. Make it fit.
        <br />
        All your image tools, together on one canvas.
      </p>
      <button
        type="button"
        className="depth-ink inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-xs font-medium text-paper transition-colors hover:bg-ink-soft [&_svg]:text-lime"
        onClick={onChoose}
      >
        <Upload size={16} /> Open an image
      </button>
      <span className="mt-4 text-[10px] leading-relaxed text-muted">
        or drop an image anywhere here · paste with Ctrl / ⌘ + V
      </span>
      <div className="mt-10 flex flex-wrap justify-center gap-5 text-[10px] text-muted">
        <span>Full-resolution exports</span>
        <span>Undo your edits</span>
        <span>No account needed</span>
      </div>
    </div>
  );
}

export function ImageFilterGallery({
  src,
  active,
  onSelect,
}: {
  src: string;
  active: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div
      className="grid grid-cols-2 gap-3 [&_button]:min-w-0 [&_button]:rounded-lg [&_button]:border [&_button]:border-line [&_button]:bg-card [&_button]:p-1 [&_button]:text-left [&_button]:text-muted [&_button]:transition-[border-color,transform] [&_button]:duration-150 [&_button]:active:scale-[0.97] [&_button[aria-pressed=true]]:border-brand [&_button[aria-pressed=true]]:bg-brand-soft [&_button[aria-pressed=true]]:text-brand [&_img]:h-[72px] [&_img]:w-full [&_img]:rounded [&_img]:bg-paper-2 [&_img]:object-cover [&_span]:block [&_span]:px-1 [&_span]:pt-2 [&_span]:pb-1 [&_span]:text-[11px]"
      aria-label="Photo filters"
    >
      {IMAGE_FILTERS.map((filter) => (
        <button
          key={filter.id}
          type="button"
          aria-pressed={filter.id === active}
          onClick={() => onSelect(filter.id)}
        >
          {/* Local object URL: each preview uses the current edited image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" style={{ filter: filter.css }} />
          <span>{filter.label}</span>
        </button>
      ))}
    </div>
  );
}

export function ImageBorderPreview({
  image,
  values,
}: {
  image: HTMLImageElement;
  values: Record<string, string | number | boolean>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { borderWidth, borderRadius, borderStyle, color, color2 } = values;
  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    const frame = requestAnimationFrame(() => {
      const rendered = renderImageBorder(
        image,
        { borderWidth, borderRadius, borderStyle, color, color2 },
        1200,
      );
      target.width = rendered.width;
      target.height = rendered.height;
      target.getContext("2d")?.drawImage(rendered, 0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [image, borderWidth, borderRadius, borderStyle, color, color2]);
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Image with border preview"
      className="max-h-[60dvh] max-w-full h-auto w-auto object-contain"
    />
  );
}

export function ImageBorderStyles({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div
      className="mb-5 grid grid-cols-3 gap-2 [&_button]:flex [&_button]:flex-col [&_button]:items-center [&_button]:gap-2 [&_button]:rounded-lg [&_button]:border [&_button]:border-line [&_button]:px-1 [&_button]:py-3 [&_button]:text-[10px] [&_button]:text-muted [&_button[aria-pressed=true]]:border-brand [&_button[aria-pressed=true]]:bg-brand-soft [&_button[aria-pressed=true]]:text-brand"
      aria-label="Border styles"
    >
      {IMAGE_BORDER_STYLES.map((style) => (
        <button
          key={style.id}
          type="button"
          aria-pressed={active === style.id}
          onClick={() => onSelect(style.id)}
        >
          <span
            className="block h-6 w-8 rounded border-[3px] border-muted data-[style=dashed]:border-dashed data-[style=dotted]:border-dotted data-[style=double]:border-double data-[style=double]:border-4 data-[style=gradient]:border-brand data-[style=gradient]:border-t-lime data-[style=gradient]:border-l-lime"
            data-style={style.id}
            aria-hidden="true"
          />
          <span>{style.label}</span>
        </button>
      ))}
    </div>
  );
}

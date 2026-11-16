"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import {
  Download,
  ImagePlus,
  Image as ImageIcon,
  LockKeyhole,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";
import { StudioExportDialog } from "./export-dialog";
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
};

export function ImageWorkspace({
  actions,
  active,
  onSelect,
  onChoose,
  asset,
  onReplace,
  onClear,
  stage,
  inspector,
  output,
  exportConfig,
  onExport,
  variant = "embedded",
  busy = false,
}: Props) {
  const [exportOpen, setExportOpen] = useState(false);
  const groups = [...new Set(actions.map((item) => item.group))];
  const selected = actions.find((item) => item.id === active);

  return (
    <div
      className="flex min-h-[680px] flex-col border border-line bg-paper text-[13px] text-ink data-[layout=page]:min-h-dvh lg:data-[layout=page]:h-dvh lg:data-[layout=page]:min-h-0 [&_button]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-brand [&_:focus-visible]:outline-offset-2 [&_input[type=range]]:accent-brand"
      data-image-workspace
      data-layout={variant}
    >
      <header className="flex min-h-20 flex-wrap items-center justify-between gap-3 border-b border-dashed border-line bg-paper px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 [&_h1]:font-serif [&_h1]:text-2xl [&_h1]:tracking-tight [&_p]:mt-0.5 [&_p]:max-w-[38vw] [&_p]:truncate [&_p]:text-[11px] [&_p]:text-muted">
          <span className="depth-raised flex size-10 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-mint text-emerald-700">
            <ImageIcon size={20} />
          </span>
          <div>
            <h1>Image studio</h1>
            <p>
              {asset ? asset.name : "A little room for your next big idea."}
            </p>
          </div>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <span className="mr-3 hidden items-center gap-1.5 text-[10px] text-muted xl:flex">
            <LockKeyhole size={13} /> On your device
          </span>
          {asset ? (
            <>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-md p-2 text-[11px] text-muted hover:bg-paper-2 hover:text-ink [&_span]:hidden sm:[&_span]:inline"
                disabled={busy}
                onClick={onReplace}
              >
                <RefreshCw size={14} />
                <span>Replace</span>
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-md p-2 text-[11px] text-muted hover:bg-paper-2 hover:text-ink [&_span]:hidden sm:[&_span]:inline"
                disabled={busy}
                onClick={onClear}
                aria-label="Close image"
              >
                <X size={16} />
              </button>
            </>
          ) : null}
          <button
            type="button"
            className="depth-ink inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-xs font-medium text-paper transition-colors hover:bg-ink-soft [&_svg]:text-lime"
            disabled={!asset || busy}
            onClick={() => setExportOpen(true)}
          >
            <Download size={15} /> Export image
          </button>
        </div>
      </header>
      <div className="grid min-h-0 flex-1 grid-cols-1 sm:grid-cols-[164px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)_280px] 2xl:grid-cols-[220px_minmax(0,1fr)_320px]">
        <aside className="flex min-h-0 flex-col border-b border-dashed border-line bg-card/60 p-3 sm:row-span-2 sm:border-r sm:border-b-0 lg:row-span-1">
          <nav
            className="flex gap-4 overflow-x-auto pb-2 sm:max-h-[950px] sm:flex-1 sm:flex-col sm:gap-0 sm:overflow-y-auto sm:pb-3 lg:max-h-none"
            aria-label="Image tools"
          >
            {groups.map((group) => (
              <div
                key={group}
                className="shrink-0 sm:mt-4 sm:first:mt-0 [&_h3]:mb-2 [&_h3]:px-1 [&_h3]:font-mono [&_h3]:text-[9px] [&_h3]:uppercase [&_h3]:tracking-widest [&_h3]:text-muted"
              >
                <h3>{group}</h3>
                <div className="flex gap-1 sm:grid sm:grid-cols-2 [&_button]:flex [&_button]:min-h-[60px] [&_button]:min-w-[65px] [&_button]:flex-col [&_button]:items-center [&_button]:justify-center [&_button]:gap-2 [&_button]:rounded-lg [&_button]:border [&_button]:border-transparent [&_button]:p-1.5 [&_button]:text-[10px] [&_button]:text-muted [&_button:hover]:bg-paper-2 [&_button:hover]:text-ink [&_button[aria-pressed=true]]:border-brand/20 [&_button[aria-pressed=true]]:bg-brand-soft [&_button[aria-pressed=true]]:text-brand [&_button[aria-pressed=true]]:font-medium">
                  {actions
                    .filter((item) => item.group === group)
                    .map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={item.disabled || busy}
                        title={item.hint}
                        aria-pressed={active === item.id}
                        onClick={() => onSelect(item.id)}
                      >
                        <item.icon size={17} />
                        <span>{item.label}</span>
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </nav>
          <button
            type="button"
            className="mt-3 hidden items-center justify-center gap-2 rounded-lg border border-line bg-paper py-2.5 text-[11px] hover:border-ink/30 sm:flex"
            disabled={busy}
            onClick={onChoose}
          >
            <ImagePlus size={16} /> Open an image
          </button>
        </aside>
        <section
          className="flex min-h-[570px] min-w-0 flex-col bg-paper lg:min-h-0"
          aria-label="Image canvas"
        >
          <div className="flex items-center justify-between gap-3 px-4 py-4 text-[11px] text-muted sm:px-5 [&>span:first-child]:font-medium [&>span:first-child]:text-ink [&>span:last-child]:font-mono [&>span:last-child]:text-[9px]">
            <span>{asset ? selected?.label : "Your canvas"}</span>
            <span>{asset?.detail ?? "PNG · JPEG · WebP · GIF"}</span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-auto px-3 sm:px-5 [&>div]:flex-1">
            {stage}
          </div>
          {output ? (
            <div className="max-h-[250px] overflow-auto px-5 py-4">
              {output}
            </div>
          ) : null}
          <div className="mt-auto flex items-center justify-between gap-3 px-5 py-4 font-mono text-[9px] text-muted [&>span:first-child]:flex [&>span:first-child]:items-center [&>span:first-child]:gap-1.5 [&>span:last-child]:hidden xl:[&>span:last-child]:inline">
            <span>
              <span className="size-1.5 rounded-full bg-emerald-600" />
              {asset ? "Image loaded" : "Ready when you are"}
            </span>
            <span>Private by design. Nothing uploaded.</span>
          </div>
        </section>
        <aside
          className="overflow-y-auto border-t border-dashed border-line bg-card/60 p-2 lg:border-t-0 lg:border-l [&>section]:mx-auto [&>section]:max-w-[600px] [&>section]:border-0 [&>section]:bg-transparent [&>section]:px-3 [&>section]:py-5 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:leading-tight"
          aria-label="Tool settings"
        >
          {inspector}
        </aside>
      </div>
      {exportConfig && onExport ? (
        <StudioExportDialog
          open={exportOpen}
          config={exportConfig}
          onClose={() => setExportOpen(false)}
          onExport={onExport}
        />
      ) : null}
    </div>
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
      className="grid grid-cols-2 gap-3 [&_button]:min-w-0 [&_button]:rounded-lg [&_button]:border [&_button]:border-line [&_button]:bg-card [&_button]:p-1 [&_button]:text-left [&_button]:text-muted [&_button[aria-pressed=true]]:border-brand [&_button[aria-pressed=true]]:bg-brand-soft [&_button[aria-pressed=true]]:text-brand [&_img]:h-[72px] [&_img]:w-full [&_img]:rounded [&_img]:bg-paper-2 [&_img]:object-cover [&_span]:block [&_span]:px-1 [&_span]:pt-2 [&_span]:pb-1 [&_span]:text-[11px]"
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
    const rendered = renderImageBorder(
      image,
      { borderWidth, borderRadius, borderStyle, color, color2 },
      1400,
    );
    target.width = rendered.width;
    target.height = rendered.height;
    target.getContext("2d")?.drawImage(rendered, 0, 0);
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

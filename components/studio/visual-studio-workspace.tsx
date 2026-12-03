"use client";

import { type ComponentProps, type ReactNode } from "react";
import { Check } from "lucide-react";
import { StudioShell } from "./studio-shell";
import type { StudioAction } from "./action-rail";
import { cn } from "@/lib/utils";

type Medium = "image" | "video" | "audio" | "pdf";
type Props = Omit<ComponentProps<typeof StudioShell>, "rail"> & {
  medium: Medium;
  actions: StudioAction[];
  active: string;
  onSelect: (id: string) => void;
  busy?: boolean;
  previewSrc?: string;
  overview?: ReactNode;
};

// These diagrams describe the operation; the central workspace shows the actual
// source and processed result. Keep diagrams deterministic during hydration.
function OperationPreview({
  medium,
  action,
  src,
}: {
  medium: Medium;
  action: string;
  src?: string;
}) {
  const trim = /trim|cut|extract|split|crop/.test(action);
  const reverse = /reverse|flip|rotate/.test(action);
  const quiet = /noise|hum|silence|mute/.test(action);
  if (medium === "audio") {
    return (
      <svg aria-hidden="true" viewBox="0 0 200 96" className="h-full w-full">
        <path d="M12 48H188" stroke="currentColor" opacity=".15" />
        {Array.from({ length: 44 }, (_, i) => {
          const envelope = /fade/.test(action)
            ? Math.min(1, i / 12, (44 - i) / 12)
            : 1;
          const gain = /volume|normalize|compressor/.test(action) ? 1.35 : 1;
          const height =
            (8 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.37)) * 44) *
            envelope *
            gain;
          const muted = quiet && (i < 8 || i > 35);
          return (
            <rect
              key={i}
              x={reverse ? 184 - i * 4 : 12 + i * 4}
              y={48 - (muted ? 2 : height) / 2}
              width="2"
              height={muted ? 2 : height}
              rx="1"
              fill="currentColor"
              opacity={trim && (i < 9 || i > 34) ? 0.15 : 0.7}
            />
          );
        })}
        {trim && (
          <rect
            x="46"
            y="14"
            width="108"
            height="68"
            rx="4"
            fill="currentColor"
            fillOpacity=".08"
            stroke="currentColor"
            strokeOpacity=".5"
          />
        )}
        {/join/.test(action) && (
          <path d="M100 12V84" stroke="currentColor" strokeDasharray="3 3" />
        )}
        {/pitch|equalizer/.test(action) && (
          <path
            d="M14 70Q55 10 100 48T186 25"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        )}
      </svg>
    );
  }
  if (medium === "pdf") {
    const isAnnotate =
      /select|text|draw|highlight|arrow|rect|ellipse|stamp|sign|whiteout|redact/.test(
        action,
      );
    if (isAnnotate) {
      return (
        <svg aria-hidden="true" viewBox="0 0 200 110" className="h-full w-full">
          <rect
            x="54"
            y="10"
            width="92"
            height="90"
            rx="4"
            fill="var(--color-card, white)"
            stroke="currentColor"
            strokeOpacity=".25"
          />
          {[24, 34, 44, 54, 64, 74].map((y) => (
            <path
              key={y}
              d={`M68 ${y}H132`}
              stroke="currentColor"
              strokeOpacity=".18"
              strokeWidth="2"
            />
          ))}
          {action === "highlight" && (
            <rect
              x="66"
              y="30"
              width="68"
              height="10"
              rx="2"
              fill="#facc15"
              opacity=".65"
            />
          )}
          {action === "redact" && (
            <rect x="66" y="40" width="66" height="12" rx="1" fill="#111827" />
          )}
          {action === "whiteout" && (
            <rect
              x="66"
              y="40"
              width="66"
              height="12"
              rx="1"
              fill="#ffffff"
              stroke="currentColor"
              strokeDasharray="2 2"
              strokeOpacity=".4"
            />
          )}
          {action === "rect" && (
            <rect
              x="68"
              y="28"
              width="64"
              height="38"
              rx="2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            />
          )}
          {action === "ellipse" && (
            <ellipse
              cx="100"
              cy="48"
              rx="32"
              ry="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            />
          )}
          {action === "arrow" && (
            <path
              d="M70 68L128 30M116 28L128 30L125 42"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {action === "draw" && (
            <path
              d="M68 62Q84 26 100 50T132 36"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}
          {(action === "text" || action === "edit-text") && (
            <>
              {action === "edit-text" && (
                <rect
                  x="64"
                  y="38"
                  width="72"
                  height="24"
                  rx="2"
                  fill="var(--color-card, white)"
                  stroke="currentColor"
                  strokeDasharray="3 2"
                  strokeWidth="1.5"
                />
              )}
              <text
                x="100"
                y="56"
                textAnchor="middle"
                fontSize={action === "edit-text" ? "15" : "20"}
                fontWeight="700"
                fill="currentColor"
              >
                {action === "edit-text" ? "Edit|" : "Aa"}
              </text>
            </>
          )}
          {action === "sign" && (
            <path
              d="M70 74C78 52 88 52 92 70C96 60 106 58 112 70C118 64 126 66 132 68"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
          {action === "stamp" && (
            <g transform="rotate(-10 100 52)">
              <rect
                x="68"
                y="40"
                width="64"
                height="24"
                rx="4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              <text
                x="100"
                y="56"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="currentColor"
              >
                STAMP
              </text>
            </g>
          )}
          {action === "select" && (
            <path
              d="M90 34L90 66L99 58L105 70L110 67L104 56L114 55Z"
              fill="currentColor"
            />
          )}
        </svg>
      );
    }
    return (
      <svg aria-hidden="true" viewBox="0 0 200 110" className="h-full w-full">
        {[0, 1, 2].map((i) => (
          <g
            key={i}
            transform={`translate(${30 + i * 48},${18 + (i === 1 ? -3 : 3)}) rotate(${reverse && i === 1 ? 12 : 0},20,35)`}
            opacity={/delete/.test(action) && i === 1 ? 0.25 : 1}
          >
            <rect
              width="40"
              height="64"
              rx="3"
              fill="var(--color-card, white)"
              stroke="currentColor"
              strokeOpacity=".25"
            />
            <rect
              x="7"
              y="10"
              width="24"
              height="12"
              rx="2"
              fill="currentColor"
              opacity=".15"
            />
            {[30, 36, 42, 48].map((y) => (
              <path
                key={y}
                d={`M7 ${y}H32`}
                stroke="currentColor"
                strokeOpacity=".25"
              />
            ))}
            <text
              x="20"
              y="58"
              textAnchor="middle"
              fontSize="7"
              fill="currentColor"
            >
              {i + 1}
            </text>
            {trim && i === 1 && (
              <rect
                x="-3"
                y="-3"
                width="46"
                height="70"
                rx="5"
                fill="none"
                stroke="currentColor"
                strokeDasharray="3 2"
              />
            )}
          </g>
        ))}
        {/merge|reorder|organize|join/.test(action) && (
          <path d="M46 98H154m-5-4 5 4-5 4" fill="none" stroke="currentColor" />
        )}
        {/watermark|number|header/.test(action) && (
          <text
            x="100"
            y="58"
            textAnchor="middle"
            fontSize="11"
            fill="currentColor"
            fontStyle="italic"
          >
            {/watermark/.test(action) ? "DRAFT" : "1 / 3"}
          </text>
        )}
      </svg>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden p-4"
    >
      <span
        className="relative block aspect-video w-full overflow-hidden rounded-md bg-card shadow-md"
        style={{
          aspectRatio: /circle|profile|passport/.test(action)
            ? "1"
            : /resize/.test(action)
              ? "4 / 3"
              : undefined,
          width: /circle|profile|passport/.test(action)
            ? "44px"
            : /compress/.test(action)
              ? "75%"
              : undefined,
          borderRadius: /circle|profile/.test(action)
            ? "50%"
            : /rounded/.test(action)
              ? "14px"
              : undefined,
          border: /border|polaroid/.test(action)
            ? "4px solid white"
            : undefined,
          borderBottomWidth: /polaroid/.test(action) ? "12px" : undefined,
          transform: /flip/.test(action)
            ? "scaleX(-1)"
            : reverse
              ? "rotate(-8deg) scale(.9)"
              : /zoom/.test(action)
                ? "scale(1.2)"
                : undefined,
          filter: /grayscale|mono|bw|black-white/.test(action)
            ? "grayscale(1)"
            : /blur/.test(action)
              ? "blur(2px)"
              : /sepia|vintage/.test(action)
                ? "sepia(.8)"
                : /filter/.test(action)
                  ? "hue-rotate(55deg)"
                  : /enhance|adjust|sharpen/.test(action)
                    ? "saturate(1.6) contrast(1.15)"
                    : /brightness/.test(action)
                      ? "brightness(1.3)"
                      : undefined,
        }}
      >
        {src && medium === "image" ? (
          <span
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${JSON.stringify(src)})` }}
          />
        ) : (
          <svg
            viewBox="0 0 160 90"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 h-full w-full"
          >
            <rect width="160" height="90" fill="#d5e7df" />
            <circle cx="121" cy="24" r="12" fill="#f6d994" />
            <path d="M0 70 48 24 110 90H0Z" fill="#8fae9e" />
            <path d="m44 90 59-53 57 34v19Z" fill="#5d8374" />
          </svg>
        )}
        {medium === "video" && (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-6 items-center justify-center rounded-full bg-black/40 text-[10px] text-white">
              ▶
            </span>
          </span>
        )}
        {/text|caption|watermark/.test(action) && (
          <span className="absolute inset-x-2 bottom-2 rounded bg-black/60 p-1 text-center text-[9px] text-white">
            Your story here
          </span>
        )}
        {trim && (
          <span className="absolute inset-2 rounded-sm border border-dashed border-white ring-8 ring-black/15" />
        )}
      </span>
      {/speed|frame|trim|cut/.test(action) && medium === "video" && (
        <span className="absolute inset-x-4 bottom-2 flex gap-0.5">
          {Array.from({ length: 8 }, (_, i) => (
            <span
              key={i}
              className={cn(
                "h-1.5 flex-1 rounded-sm",
                trim && (i === 0 || i === 7) ? "bg-ink/10" : "bg-ink/35",
              )}
            />
          ))}
        </span>
      )}
    </span>
  );
}

export function VisualToolGallery({
  actions,
  active,
  onSelect,
  medium,
  busy,
  previewSrc,
}: Pick<
  Props,
  "actions" | "active" | "onSelect" | "medium" | "busy" | "previewSrc"
>) {
  const groups = [...new Set(actions.map((item) => item.group))];
  return (
    <div className="bg-card p-3">
      {groups.map((group) => (
        <details key={group} open className="mb-4">
          <summary className="mb-2 cursor-pointer font-mono text-[9px] uppercase tracking-wider text-muted">
            {group}
          </summary>
          <div className="grid grid-cols-2 gap-2">
            {actions
              .filter((item) => item.group === group)
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={busy || item.disabled}
                  aria-pressed={active === item.id}
                  title={item.hint}
                  onClick={() => onSelect(item.id)}
                  className={cn(
                    "overflow-hidden rounded-lg border text-left transition hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-40",
                    active === item.id
                      ? "border-ink ring-1 ring-ink"
                      : "border-line",
                  )}
                >
                  <span
                    className={cn(
                      "block h-[76px]",
                      medium === "audio"
                        ? "bg-mint/50 text-emerald-800"
                        : medium === "pdf"
                          ? "bg-sand/40 text-amber-900"
                          : "bg-lilac/40 text-violet-900",
                    )}
                  >
                    <OperationPreview
                      medium={medium}
                      action={item.id}
                      src={previewSrc}
                    />
                  </span>
                  <span className="flex min-h-9 items-center justify-between gap-1 px-2 py-1.5 text-[10px] font-medium">
                    <span>{item.label}</span>
                    {active === item.id && (
                      <Check className="size-3 shrink-0" />
                    )}
                  </span>
                </button>
              ))}
          </div>
        </details>
      ))}
    </div>
  );
}

export function VisualStudioWorkspace({
  medium,
  actions,
  active,
  onSelect,
  busy,
  previewSrc,
  inspector,
  overview,
  stage,
  output,
  ...shell
}: Props) {
  return (
    <StudioShell
      {...shell}
      visualRail
      stage={
        <div className="flex h-full min-h-[480px] min-w-0 flex-col @5xl:min-h-0">
          <div className="flex min-h-0 flex-1 flex-col overflow-auto [&>div]:flex-1">
            {stage}
          </div>
          {output && (
            <div className="max-h-[250px] shrink-0 overflow-y-auto border-t border-line">
              {output}
            </div>
          )}
        </div>
      }
      rail={
        <div className="min-h-full bg-card">
          <VisualToolGallery
            actions={actions}
            active={active}
            onSelect={onSelect}
            medium={medium}
            busy={busy}
            previewSrc={previewSrc}
          />
        </div>
      }
      inspector={
        <div className="min-h-full bg-card">
          {inspector}
          {overview}
        </div>
      }
    />
  );
}

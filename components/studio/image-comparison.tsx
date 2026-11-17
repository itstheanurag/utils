"use client";

import { useEffect, useState, type ReactNode } from "react";

export function ImageComparison({
  before,
  after,
}: {
  before: File;
  after: ReactNode;
}) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    const url = URL.createObjectURL(before);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [before]);
  return (
    <div
      className="checkerboard grid min-h-[340px] flex-1 grid-cols-1 divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0"
      aria-label="Before and after comparison"
    >
      <figure className="flex min-w-0 flex-col p-3 sm:p-4">
        <figcaption className="mb-3 flex items-center gap-2 text-[11px] font-medium text-ink">
          <span className="size-1.5 rounded-full bg-muted" />
          Before this edit
        </figcaption>
        <div className="flex min-h-48 flex-1 items-center justify-center overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {src ? (
            <img
              src={src}
              alt="Image before the current edit"
              className="max-h-[440px] max-w-full object-contain"
            />
          ) : null}
        </div>
      </figure>
      <figure className="flex min-w-0 flex-col p-3 sm:p-4">
        <figcaption className="mb-3 flex items-center gap-2 text-[11px] font-medium text-ink">
          <span className="size-1.5 rounded-full bg-brand" />
          After
        </figcaption>
        <div className="flex min-h-48 flex-1 items-center justify-center overflow-hidden">
          {after}
        </div>
      </figure>
    </div>
  );
}

"use client";
import { useEffect, useRef } from "react";
import { renderImageBackdrop } from "@/lib/ops/image/background";
export function ImageBackdropPreview({
  image,
  values,
}: {
  image: HTMLImageElement;
  values: Record<string, string | number | boolean | undefined>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    const source = renderImageBackdrop(image, values);
    target.width = source.width;
    target.height = source.height;
    target.getContext("2d")?.drawImage(source, 0, 0);
  }, [image, values]);
  return (
    <canvas
      ref={ref}
      aria-label="Image backdrop preview"
      className="max-h-[440px] max-w-full object-contain"
    />
  );
}

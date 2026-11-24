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
    const frame = requestAnimationFrame(() => {
      const source = renderImageBackdrop(image, values, 1200);
      target.width = source.width;
      target.height = source.height;
      target.getContext("2d")?.drawImage(source, 0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [image, values]);

  return (
    <canvas
      ref={ref}
      aria-label="Image backdrop preview"
      className="max-h-[440px] max-w-full object-contain"
    />
  );
}

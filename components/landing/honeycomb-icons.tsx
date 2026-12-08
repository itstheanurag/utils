"use client";

import { useEffect, useState } from "react";
import { categories, TOOL_COUNT } from "@/lib/registry";
import { categoryTheme } from "@/lib/site/category-theme";
import { CategoryIcon } from "@/components/icon";

const TILE = 50;
const GAP = 6;
const STEP = TILE + GAP;
const RING_COUNTS = [1, 6, 12, 19, 25, 31];
const RADIUS = STEP * (RING_COUNTS.length - 1);
const SIZE = 2 * (RADIUS + TILE / 2);

type Position = { x: number; y: number; radius: number; angle: number };

function buildPositions() {
  const positions: Position[] = [];
  RING_COUNTS.forEach((count, ring) => {
    if (ring === 0) {
      positions.push({ x: 0, y: 0, radius: 0, angle: 0 });
      return;
    }
    const radius = STEP * ring;
    for (let slot = 0; slot < count; slot++) {
      const angle = (360 / count) * slot;
      const radians = (angle * Math.PI) / 180;
      positions.push({
        x: Math.cos(radians) * radius,
        y: Math.sin(radians) * radius,
        radius,
        angle,
      });
    }
  });
  return positions;
}

const POSITIONS = buildPositions();

const COUNT_INDEX = (() => {
  let best = 0;
  let bestScore = Infinity;
  POSITIONS.forEach((position, index) => {
    if (position.radius < STEP * 3.5) return;
    const angleDelta = Math.abs(position.angle - 135);
    const score = angleDelta + Math.abs(position.radius - STEP * 4) * 0.35;
    if (score < bestScore) {
      bestScore = score;
      best = index;
    }
  });
  return best;
})();

export function HoneycombIcons({ className = "" }: { className?: string }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const center = SIZE / 2;

  return (
    <div
      aria-hidden="true"
      className={"pointer-events-none " + className}
      style={{ width: SIZE, height: SIZE }}
    >
      {POSITIONS.map((position, index) => {
        const category = categories[index % categories.length];
        const theme = categoryTheme(category.slug);
        const left = center + position.x;
        const top = center + position.y;

        if (index === COUNT_INDEX) {
          return (
            <div
              key="count"
              className="absolute flex items-center justify-center rounded-full bg-ink text-paper shadow-[inset_0_2px_0_rgba(255,255,255,0.18),inset_0_-3px_7px_rgba(0,0,0,0.3),0_10px_20px_-14px_rgba(28,24,19,0.5)]"
              style={{
                left,
                top,
                width: TILE,
                height: TILE,
                transform: "translate(-50%, -50%)",
              }}
            >
              <span className="flex flex-col items-center leading-none">
                <span className="text-[17px] font-semibold text-lime">
                  {TOOL_COUNT}
                </span>
                <span className="mt-0.5 text-[7px] uppercase tracking-[0.12em] text-paper/60">
                  tools
                </span>
              </span>
            </div>
          );
        }

        return (
          <span
            key={`${category.slug}-${index}`}
            className="absolute flex items-center justify-center rounded-full text-white"
            style={{
              left,
              top,
              width: TILE,
              height: TILE,
              transform: "translate(-50%, -50%)",
              background: `linear-gradient(145deg, color-mix(in srgb, white 34%, ${theme.tile}) 0%, ${theme.tile} 55%, color-mix(in srgb, black 18%, ${theme.tile}) 100%)`,
              boxShadow: `inset 0 2px 0 rgba(255,255,255,0.36), inset 0 -3px 7px rgba(0,0,0,0.16), 0 10px 20px -14px ${theme.shadow}`,
            }}
          >
            <CategoryIcon name={category.icon} className="h-5 w-5" />
          </span>
        );
      })}
    </div>
  );
}

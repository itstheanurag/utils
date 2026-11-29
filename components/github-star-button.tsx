"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const REPO = "itstheanurag/utils";
const REPO_URL = `https://github.com/${REPO}`;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

let cachedStars: number | null = null;

function formatStars(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(count >= 10_000 ? 0 : 1)}k`;
  }
  return String(count);
}

function GithubMark() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="h-3.5 w-3.5 shrink-0 fill-current"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

export function GithubStarButton() {
  const [stars, setStars] = useState<number | null>(() => cachedStars);
  const [hovered, setHovered] = useState(false);
  const [canHover, setCanHover] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setCanHover(
      window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    );
  }, []);

  useEffect(() => {
    if (cachedStars !== null) return;
    let cancelled = false;
    fetch(`https://api.github.com/repos/${REPO}`, {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { stargazers_count?: number } | null) => {
        if (cancelled || typeof data?.stargazers_count !== "number") return;
        cachedStars = data.stargazers_count;
        setStars(data.stargazers_count);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const showHover = canHover && hovered && !reduceMotion;

  return (
    <motion.a
      href={REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={
        stars !== null
          ? `Star ${REPO} on GitHub (${stars} stars)`
          : `Star ${REPO} on GitHub`
      }
      onHoverStart={() => canHover && setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.14, ease: EASE_OUT }}
      className="depth-raised inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-ink/15 bg-white px-2.5 text-[12px] font-medium text-ink transition-colors duration-150 hover:border-ink/30 sm:h-8"
    >
      <GithubMark />
      <motion.span
        animate={
          showHover ? { rotate: -12, scale: 1.12 } : { rotate: 0, scale: 1 }
        }
        transition={{ type: "spring", duration: 0.35, bounce: 0.25 }}
        className="inline-flex items-center"
      >
        <Star
          className={
            "h-3.5 w-3.5 transition-colors duration-150 " +
            (showHover
              ? "fill-amber-400 text-amber-500"
              : "fill-amber-300/70 text-amber-500/80")
          }
          aria-hidden="true"
        />
      </motion.span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={stars !== null ? `count-${stars}` : "label"}
          initial={
            reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.95 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          className="font-mono text-[11px] tabular-nums text-ink/85"
        >
          {stars !== null ? formatStars(stars) : "Star"}
        </motion.span>
      </AnimatePresence>
    </motion.a>
  );
}

"use client";

import { useEffect, useState } from "react";

export const RECENT_TOOLS_KEY = "utils:recent-tools";
const RECENT_TOOLS_EVENT = "utils:recent-tools-change";
const MAX_RECENT_TOOLS = 50;

export type RecentToolEntry = {
  slug: string;
  usedAt: number;
};

function readRecentTools(): RecentToolEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(RECENT_TOOLS_KEY) ?? "[]",
    );
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is RecentToolEntry =>
          Boolean(entry) &&
          typeof entry.slug === "string" &&
          typeof entry.usedAt === "number",
      )
      .sort((a, b) => b.usedAt - a.usedAt)
      .slice(0, MAX_RECENT_TOOLS);
  } catch {
    return [];
  }
}

export function recordRecentTool(slug: string) {
  if (typeof window === "undefined") return;
  const next = [
    { slug, usedAt: Date.now() },
    ...readRecentTools().filter((entry) => entry.slug !== slug),
  ].slice(0, MAX_RECENT_TOOLS);
  window.localStorage.setItem(RECENT_TOOLS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(RECENT_TOOLS_EVENT));
}

export function clearRecentTools() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(RECENT_TOOLS_KEY);
  window.dispatchEvent(new Event(RECENT_TOOLS_EVENT));
}

export function formatRecentTime(timestamp: number) {
  const minutes = Math.floor((Date.now() - timestamp) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function useRecentTools(limit?: number) {
  const [items, setItems] = useState<RecentToolEntry[]>([]);

  useEffect(() => {
    const update = () => {
      const next = readRecentTools();
      setItems(limit ? next.slice(0, limit) : next);
    };
    update();
    window.addEventListener(RECENT_TOOLS_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(RECENT_TOOLS_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, [limit]);

  return items;
}

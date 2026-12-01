import { createSocialImage, ogContentType, ogSize } from "@/lib/og";
import { TOOL_COUNT } from "@/lib/registry";

export const alt = "utils.sbs — tools for the small jobs in between";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";
export const dynamic = "force-static";

export default async function Image() {
  return createSocialImage({
    eyebrow: "utils.sbs",
    title: "Tools for the small jobs in between.",
    description: `${TOOL_COUNT} free browser-based tools, plus studios and players in progress. No uploads, no accounts, no install.`,
    accent: "#d8f36b",
    meta: `${TOOL_COUNT} tools · studios + players in progress`,
    variant: "landing",
  });
}

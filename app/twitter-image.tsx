import { createSocialImage, ogContentType, ogSize } from "@/lib/og";

export const alt = "utils.sbs — tools for the small jobs in between";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";

export default async function Image() {
  return createSocialImage({
    eyebrow: "utils.sbs",
    title: "Tools for the small jobs in between.",
    description:
      "584 free browser-based tools, plus studios and players in progress. No uploads, no accounts, no install.",
    accent: "#d8f36b",
    meta: "584 tools · studios + players in progress",
    variant: "landing",
  });
}

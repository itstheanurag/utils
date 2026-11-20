"use client";

import { CodeImageTool } from "@/components/workspace/tools/design/code-image-tool";

/** Compatibility entry point for existing studio references. */
export function CodeStudio(_props: { variant?: "embedded" | "page" }) {
  return <CodeImageTool />;
}

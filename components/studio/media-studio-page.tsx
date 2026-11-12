"use client";

import type { Tool } from "@/lib/registry";
import { studioKindForTool } from "@/lib/site/studio-router";
import { StudioChrome } from "./studio-chrome";
import { StudioWorkspace } from "./studio-page";

export function MediaStudioPage({ tool }: { tool: Tool }) {
  const kind = studioKindForTool(tool);
  if (!kind) return null;

  return (
    <StudioChrome>
      <h1 className="sr-only">{tool.name}</h1>
      <StudioWorkspace kind={kind} action={tool.op} />
    </StudioChrome>
  );
}

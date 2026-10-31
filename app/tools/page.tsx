import type { Metadata } from "next";
import { ToolsExplorer } from "@/components/tools-explorer";
import { tools, TOOL_COUNT } from "@/lib/registry";

export const metadata: Metadata = {
  title: `All ${TOOL_COUNT} tools`,
  description: `Browse all ${TOOL_COUNT} free browser-based tools on Toolhaus. Search by task or filter by category.`,
};

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  return (
    <ToolsExplorer
      tools={tools}
      initialQuery={params.q ?? ""}
      initialCategory={params.category ?? ""}
    />
  );
}

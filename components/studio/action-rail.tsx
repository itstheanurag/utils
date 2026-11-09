"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type StudioAction = {
  id: string;
  label: string;
  group: string;
  icon: LucideIcon;
  hint?: string;
  disabled?: boolean;
};

const GROUP_ORDER = [
  "Organize",
  "Edit",
  "Enhance",
  "Add",
  "Convert",
  "Inspect",
  "Export",
  "Capture",
  "Create",
];

function groupActions(actions: StudioAction[]) {
  const groups = new Map<string, StudioAction[]>();
  for (const action of actions) {
    const list = groups.get(action.group) ?? [];
    list.push(action);
    groups.set(action.group, list);
  }
  return [...groups.entries()].sort(([a], [b]) => {
    const ai = GROUP_ORDER.indexOf(a);
    const bi = GROUP_ORDER.indexOf(b);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });
}

export function ActionRail({
  actions,
  active,
  onSelect,
}: {
  actions: StudioAction[];
  active: string;
  onSelect: (id: string) => void;
}) {
  const groups = groupActions(actions);

  return (
    <nav
      aria-label="Studio actions"
      className="depth-card min-w-0 rounded-2xl border border-ink/10 bg-card p-1.5 @7xl:sticky @7xl:top-4 @7xl:max-h-[calc(100vh-2rem)] @7xl:self-start @7xl:overflow-y-auto"
    >
      <div className="flex min-w-0 gap-2 overflow-x-auto pb-1 @7xl:flex-col @7xl:overflow-visible @7xl:pb-0">
        {groups.map(([group, items]) => (
          <div key={group} className="flex shrink-0 gap-1 @7xl:flex-col @7xl:shrink">
            <p className="mono-label hidden px-2 pb-1 pt-2 text-muted/70 @7xl:block">
              {group}
            </p>
            <div className="flex gap-1 @7xl:flex-col">
              {items.map((action) => {
                const Icon = action.icon;
                const isActive = action.id === active;
                return (
                  <button
                    key={action.id}
                    type="button"
                    title={action.hint ?? action.label}
                    disabled={action.disabled}
                    onClick={() => onSelect(action.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "group flex shrink-0 items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[11px] font-medium transition @7xl:w-full",
                      isActive
                        ? "depth-ink bg-ink text-paper"
                        : "text-muted hover:bg-paper-2 hover:text-ink",
                      action.disabled && "cursor-not-allowed opacity-40",
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-3.5 w-3.5 shrink-0",
                        isActive ? "text-lime" : "text-muted/80",
                      )}
                    />
                    <span className="whitespace-nowrap @7xl:whitespace-normal">
                      {action.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </nav>
  );
}

"use client";

import { Handle, Position } from "@xyflow/react";

import { cn } from "@/lib/utils";

const progressStyles = {
  mastered: "border-emerald-500/40 bg-emerald-500/15 text-emerald-100",
  "in-progress": "border-amber-500/40 bg-amber-500/15 text-amber-100",
  "not-started": "border-slate-500/40 bg-slate-500/15 text-slate-100",
} as const;

interface MindmapNodeProps {
  data: {
    label: string;
    progress: keyof typeof progressStyles;
  };
}

export function MindmapNode({ data }: MindmapNodeProps) {
  return (
    <div className={cn("min-w-40 rounded-2xl border px-4 py-3 shadow-sm", progressStyles[data.progress])}>
      <Handle position={Position.Top} type="target" />
      <div className="space-y-1">
        <p className="text-sm font-semibold">{data.label}</p>
        <p className="text-xs capitalize text-current/80">{data.progress.replace("-", " ")}</p>
      </div>
      <Handle position={Position.Bottom} type="source" />
    </div>
  );
}

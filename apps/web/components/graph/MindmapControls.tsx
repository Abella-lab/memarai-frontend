"use client";

import { Card, CardContent } from "@/components/ui/card";

const legend = [
  { label: "Mastered", color: "bg-emerald-400" },
  { label: "In progress", color: "bg-amber-400" },
  { label: "Not started", color: "bg-slate-400" },
];

export function MindmapControls() {
  return (
    <Card className="border-white/10 bg-card/90">
      <CardContent className="space-y-3 p-4">
        <p className="text-sm font-medium text-foreground">Map legend</p>
        <div className="space-y-2">
          {legend.map((item) => (
            <div className="flex items-center gap-3 text-sm text-muted-foreground" key={item.label}>
              <span className={`h-3 w-3 rounded-full ${item.color}`} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

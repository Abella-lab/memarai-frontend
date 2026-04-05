"use client";

import { CheckCircle2 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ConceptCardProps {
  checked: boolean;
  summary: string;
  title: string;
  onToggle: () => void;
}

export function ConceptCard({ checked, summary, title, onToggle }: ConceptCardProps) {
  return (
    <Card className={cn("border-white/10 bg-card/80 transition-colors", checked && "border-emerald-500/30")}>
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <CardTitle className="text-xl">{title}</CardTitle>
          <button
            aria-label={`Mark ${title} as mastered`}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border border-white/10 transition-colors",
              checked
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-background/60 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
            onClick={onToggle}
            type="button"
          >
            <CheckCircle2 className="h-4 w-4" />
          </button>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-6 text-muted-foreground">{summary}</p>
      </CardContent>
    </Card>
  );
}

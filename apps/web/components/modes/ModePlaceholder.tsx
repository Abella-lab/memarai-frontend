"use client";

import { ModeProgressCard } from "@/components/modes/ModeProgressCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ModePlaceholderProps {
  bullets: string[];
  conceptName: string;
  description: string;
  title: string;
}

export function ModePlaceholder({
  bullets,
  conceptName,
  description,
  title,
}: ModePlaceholderProps) {
  return (
    <Card className="border-white/10 bg-card/80">
      <CardHeader className="space-y-2">
        <p className="text-sm text-muted-foreground">Selected concept: {conceptName}</p>
        <CardTitle className="text-2xl tracking-tight">{title}</CardTitle>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <ModeProgressCard />
        {bullets.map((bullet) => (
          <div
            className="rounded-2xl border border-white/10 bg-background/50 p-4 text-sm text-muted-foreground"
            key={bullet}
          >
            {bullet}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

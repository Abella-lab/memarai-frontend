"use client";

import { useMicroLessons } from "@/hooks/useMicroLessons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function MicroLessonsMode() {
  const { data, loading, error, mastered, toggleMastered, masteryRate } = useMicroLessons();

  if (loading) return <p className="text-sm text-muted-foreground">Generating micro-lessons…</p>;
  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <Card className="border-white/10 bg-card/80">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">Micro-lesson path</p>
            <p className="text-sm text-muted-foreground">Mark lessons as mastered when they feel solid.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-background/50 px-4 py-3 text-right">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Progress</p>
            <p className="text-lg font-semibold text-foreground">{mastered.size}/{data.lessons.length}</p>
            <p className="text-sm text-muted-foreground">{Math.round(masteryRate)}% mastered</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {data.lessons.map((lesson) => (
          <Card key={lesson.id} className={`border-white/10 bg-card/80 transition-colors ${mastered.has(lesson.id) ? "border-emerald-500/40" : ""}`}>
            <CardHeader>
              <CardTitle className="text-lg">{lesson.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm leading-6 text-muted-foreground">{lesson.content}</p>
              <ul className="space-y-1">
                {lesson.key_points.map((pt, i) => (
                  <li key={i} className="text-xs text-muted-foreground">• {pt}</li>
                ))}
              </ul>
              <Button
                size="sm"
                variant={mastered.has(lesson.id) ? "default" : "outline"}
                onClick={() => toggleMastered(lesson.id)}
                type="button"
              >
                {mastered.has(lesson.id) ? "✓ Mastered" : "Mark as mastered"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {data.flashcards.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">Flashcards</p>
          <div className="grid gap-3 md:grid-cols-2">
            {data.flashcards.map((fc, i) => (
              <Card key={i} className="border-white/10 bg-card/80">
                <CardContent className="p-4 space-y-2">
                  <p className="text-sm font-medium text-foreground">{fc.front}</p>
                  <p className="text-sm text-muted-foreground">{fc.back}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

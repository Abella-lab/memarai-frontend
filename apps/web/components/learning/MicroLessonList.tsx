"use client";

import { Card, CardContent } from "@/components/ui/card";
import type { ConceptLearningContent } from "@/lib/mock-data";
import { useMicroLessons } from "@/hooks/useMicroLessons";
import { ConceptCard } from "@/components/learning/ConceptCard";

interface MicroLessonListProps {
  conceptId: string;
  learningContent: ConceptLearningContent;
}

export function MicroLessonList({ conceptId, learningContent }: MicroLessonListProps) {
  const { masteredCount, masteryRate, masteredSet, toggleMastered } = useMicroLessons(
    conceptId,
    learningContent.microLessons
  );

  return (
    <div className="space-y-6">
      <Card className="border-white/10 bg-card/80">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">Micro-lesson path</p>
            <p className="text-sm text-muted-foreground">
              Move through the short concept summaries and mark lessons as mastered when they feel solid.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-background/50 px-4 py-3 text-right">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Progress</p>
            <p className="text-lg font-semibold text-foreground">
              {masteredCount}/{learningContent.microLessons.length}
            </p>
            <p className="text-sm text-muted-foreground">{Math.round(masteryRate)}% mastered</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid max-h-[68vh] gap-4 overflow-y-auto pr-1 md:grid-cols-2">
        {learningContent.microLessons.map((lesson) => (
          <ConceptCard
            checked={masteredSet.has(lesson.conceptId)}
            key={lesson.conceptId}
            onToggle={() => toggleMastered(lesson.conceptId)}
            summary={lesson.summary}
            title={lesson.title}
          />
        ))}
      </div>
    </div>
  );
}

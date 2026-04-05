"use client";

import type { ConceptProgress } from "@/lib/mockGraphService";
import { useProgress } from "@/hooks/useProgress";

const progressOptions: ConceptProgress[] = ["not-started", "in-progress", "mastered"];

const progressClasses: Record<ConceptProgress, string> = {
  mastered: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  "in-progress": "bg-amber-500/15 text-amber-300 border-amber-500/30",
  "not-started": "bg-slate-500/15 text-slate-300 border-slate-500/30",
};

export function ModeProgressCard() {
  const { currentProgress, cycleSelectedConceptProgress, selectedConceptId, setConceptProgress } =
    useProgress();

  if (!selectedConceptId) {
    return null;
  }

  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-background/50 p-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-foreground">Progress tracking</p>
        <button
          className={`rounded-full border px-3 py-1 text-xs capitalize ${progressClasses[currentProgress]}`}
          onClick={cycleSelectedConceptProgress}
          type="button"
        >
          {currentProgress.replace("-", " ")}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {progressOptions.map((progress) => (
          <button
            className={`rounded-full border px-3 py-1 text-xs capitalize transition-colors ${
              currentProgress === progress
                ? progressClasses[progress]
                : "border-white/10 bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            }`}
            key={progress}
            onClick={() => setConceptProgress(selectedConceptId, progress)}
            type="button"
          >
            {progress.replace("-", " ")}
          </button>
        ))}
      </div>
    </div>
  );
}

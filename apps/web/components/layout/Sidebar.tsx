"use client";

import { BookMarked } from "lucide-react";
import { useRouter } from "next/navigation";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useWorkspaceStore } from "@/store/workspaceStore";
import { cn } from "@/lib/utils";

const progressClasses = {
  mastered: "bg-emerald-400",
  "in-progress": "bg-amber-400",
  "not-started": "bg-slate-500",
} as const;

export function Sidebar() {
  const router = useRouter();
  const { workspace, concepts, selectedConceptId, selectedMode, selectConcept, progress } = useWorkspaceStore();

  // Group concepts by chapter
  const chapters = concepts.reduce<Record<string, typeof concepts>>((acc, c) => {
    const ch = c.chapter || "General";
    acc[ch] = acc[ch] ? [...acc[ch], c] : [c];
    return acc;
  }, {});

  const firstChapter = Object.keys(chapters)[0];

  return (
    <aside className="flex h-full w-full flex-col overflow-hidden">
      <div className="border-b border-white/10 px-3 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <BookMarked className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Concept Map</p>
            <p className="text-xs text-muted-foreground">{workspace?.name ?? "Loading…"}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2">
        {concepts.length === 0 && (
          <p className="px-2 py-4 text-xs text-muted-foreground">Upload a document to generate concepts.</p>
        )}
        <Accordion className="w-full" collapsible defaultValue={firstChapter} type="single">
          {Object.entries(chapters).map(([chapter, chapterConcepts]) => (
            <AccordionItem key={chapter} value={chapter}>
              <AccordionTrigger className="px-2 py-2.5 text-sm text-foreground">{chapter}</AccordionTrigger>
              <AccordionContent className="space-y-0.5 pb-2">
                {chapterConcepts.map((concept) => {
                  const isActive = selectedConceptId === concept.id;
                  const status = progress?.concepts[concept.id]?.status ?? concept.status ?? "not-started";

                  return (
                    <button
                      key={concept.id}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
                        isActive && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                      )}
                      onClick={() => {
                        selectConcept(concept.id);
                        router.push(
                          selectedMode
                            ? `/workspace/${workspace?.id}`
                            : `/workspace/${workspace?.id}/concept/${concept.id}/modes`
                        );
                      }}
                      type="button"
                    >
                      <span className={cn("h-2 w-2 shrink-0 rounded-full", progressClasses[status])} />
                      <span className="truncate">{concept.name}</span>
                    </button>
                  );
                })}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </aside>
  );
}

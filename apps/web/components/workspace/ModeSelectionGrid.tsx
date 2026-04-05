"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Brain,
  GitBranch,
  MessagesSquare,
  Rocket,
  ScrollText,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useWorkspaceStore, type LearningMode } from "@/store/workspaceStore";

interface ModeSelectionGridProps {
  conceptId: string;
  conceptName: string;
  workspaceId: string;
}

const learningModes: Array<{
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  id: LearningMode;
  title: string;
}> = [
  {
    id: "story",
    title: "Scenario Learning",
    description: "Learn through a realistic situation that makes the concept easier to remember.",
    icon: ScrollText,
  },
  {
    id: "tutor",
    title: "Tutor Mode",
    description: "Ask questions, get guided explanations, and move at your own pace.",
    icon: MessagesSquare,
  },
  {
    id: "quiz",
    title: "Quiz Mode",
    description: "Test recall and understanding with focused concept checks.",
    icon: Brain,
  },
  {
    id: "micro-lessons",
    title: "Micro-Lessons",
    description: "Break the concept into short, digestible learning steps.",
    icon: Rocket,
  },
  {
    id: "mindmap",
    title: "Interactive Mindmap",
    description: "Explore how this concept connects to related ideas visually.",
    icon: GitBranch,
  },
];

export function ModeSelectionGrid({
  conceptId,
  conceptName,
  workspaceId,
}: ModeSelectionGridProps) {
  const router = useRouter();
  const selectConcept = useWorkspaceStore((state) => state.selectConcept);
  const setMode = useWorkspaceStore((state) => state.setMode);

  useEffect(() => {
    selectConcept(conceptId);
    setMode(null);
  }, [conceptId, selectConcept, setMode]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">Selected concept</p>
        <h2 className="text-3xl font-semibold tracking-tight text-foreground">
          Choose how you want to learn {conceptName}
        </h2>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Pick a mode, update the shared workspace state, and continue inside the main workspace
          container.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {learningModes.map((mode) => {
          const Icon = mode.icon;

          return (
            <button
              className="text-left"
              key={mode.id}
              onClick={() => {
                selectConcept(conceptId);
                setMode(mode.id);
                router.push(`/workspace/${workspaceId}`);
              }}
              type="button"
            >
              <Card className="h-full border-white/10 bg-card/80 transition-all duration-200 hover:-translate-y-1 hover:border-white/20 hover:bg-card">
                <CardHeader className="space-y-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-2">
                    <CardTitle className="text-xl">{mode.title}</CardTitle>
                    <CardDescription className="leading-6">{mode.description}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm font-medium text-foreground">Select mode</p>
                </CardContent>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}

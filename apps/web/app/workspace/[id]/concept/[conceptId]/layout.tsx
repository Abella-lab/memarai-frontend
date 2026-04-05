"use client";

import { useEffect } from "react";
import { useParams, notFound } from "next/navigation";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { Card, CardContent } from "@/components/ui/card";
import { useWorkspaceStore } from "@/store/workspaceStore";

interface ConceptLayoutProps {
  children: React.ReactNode;
}

export default function ConceptLayout({ children }: ConceptLayoutProps) {
  const { conceptId } = useParams<{ id: string; conceptId: string }>();
  const { concepts, selectConcept, workspace } = useWorkspaceStore();

  useEffect(() => {
    if (conceptId) selectConcept(conceptId);
  }, [conceptId, selectConcept]);

  const concept = concepts.find((c) => c.id === conceptId);

  return (
    <WorkspaceLayout>
      <div className="min-w-0 space-y-4">
        <Card className="border-white/10 bg-card/80">
          <CardContent className="space-y-2 p-4">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <span>{workspace?.name}</span>
              <span>/</span>
              <span>{concept?.chapter}</span>
              <span>/</span>
              <span>{concept?.name}</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{concept?.name}</h1>
            <p className="text-sm leading-6 text-muted-foreground">{concept?.description}</p>
          </CardContent>
        </Card>
        {children}
      </div>
    </WorkspaceLayout>
  );
}

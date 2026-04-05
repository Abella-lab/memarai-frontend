"use client";

import { useWorkspaceStore } from "@/store/workspaceStore";

export function useConcept() {
  const { concepts, selectedConceptId, progress } = useWorkspaceStore();
  const concept = concepts.find((c) => c.id === selectedConceptId) ?? null;

  return {
    concept,
    conceptId: concept?.id ?? null,
    conceptName: concept?.name ?? "No concept selected",
    status: selectedConceptId ? (progress?.concepts[selectedConceptId]?.status ?? "not-started") : "not-started",
  };
}

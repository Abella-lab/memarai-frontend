"use client";

import { progressApi } from "@/lib/api";
import { useWorkspaceStore } from "@/store/workspaceStore";

export function useProgress() {
  const { workspace, selectedConceptId, progress, setConceptStatus } = useWorkspaceStore();

  const currentStatus = selectedConceptId
    ? (progress?.concepts[selectedConceptId]?.status ?? "not-started")
    : "not-started";

  const updateProgress = async (status: "not-started" | "in-progress" | "mastered", mode?: string) => {
    if (!workspace?.id || !selectedConceptId) return;
    setConceptStatus(selectedConceptId, status);
    progressApi.update(workspace.id, selectedConceptId, status, mode).catch(() => {});
  };

  return { currentStatus, updateProgress, selectedConceptId, progress };
}

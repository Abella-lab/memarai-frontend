"use client";

import { useEffect, useState } from "react";
import { learningApi, progressApi } from "@/lib/api";
import { useWorkspaceStore } from "@/store/workspaceStore";
import type { MicroLessonsResponse } from "@/types/api";

export function useMicroLessons() {
  const { workspace, selectedConceptId, setConceptStatus } = useWorkspaceStore();
  const [data, setData] = useState<MicroLessonsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mastered, setMastered] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!workspace?.id || !selectedConceptId) return;
    setLoading(true);
    setMastered(new Set());
    learningApi
      .microLessons(workspace.id, selectedConceptId)
      .then((d) => {
        setData(d);
        if (workspace?.id && selectedConceptId) {
          setConceptStatus(selectedConceptId, "in-progress");
          progressApi.update(workspace.id, selectedConceptId, "in-progress", "micro-lessons").catch(() => {});
        }
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [workspace?.id, selectedConceptId]);

  const toggleMastered = (id: string) =>
    setMastered((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const lessons = data?.lessons ?? [];
  const masteryRate = lessons.length ? (mastered.size / lessons.length) * 100 : 0;

  return { data, loading, error, mastered, toggleMastered, masteryRate };
}

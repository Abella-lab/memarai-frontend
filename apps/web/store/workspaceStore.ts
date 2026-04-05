"use client";

import { create } from "zustand";
import type { Concept, Graph, ProgressMap, WorkspaceSummary } from "@/types/api";

export type LearningMode = "story" | "tutor" | "quiz" | "micro-lessons" | "mindmap";

interface WorkspaceStore {
  workspace: WorkspaceSummary | null;
  concepts: Concept[];
  graph: Graph;
  progress: ProgressMap | null;
  selectedConceptId: string | null;
  selectedMode: LearningMode | null;
  loading: boolean;
  error: string | null;

  setWorkspaceData: (ws: WorkspaceSummary, concepts: Concept[], graph: Graph, progress: ProgressMap) => void;
  selectConcept: (id: string) => void;
  setMode: (mode: LearningMode | null) => void;
  setConceptStatus: (conceptId: string, status: "not-started" | "in-progress" | "mastered") => void;
  setLoading: (v: boolean) => void;
  setError: (e: string | null) => void;
  reset: () => void;
}

export const useWorkspaceStore = create<WorkspaceStore>((set) => ({
  workspace: null,
  concepts: [],
  graph: { nodes: [], edges: [] },
  progress: null,
  selectedConceptId: null,
  selectedMode: null,
  loading: false,
  error: null,

  setWorkspaceData: (workspace, concepts, graph, progress) =>
    set({
      workspace,
      concepts,
      graph,
      progress,
      selectedConceptId: concepts[0]?.id ?? null,
      loading: false,
      error: null,
    }),

  selectConcept: (id) => set({ selectedConceptId: id }),
  setMode: (mode) => set({ selectedMode: mode }),

  setConceptStatus: (conceptId, status) =>
    set((state) => ({
      concepts: state.concepts.map((c) => c.id === conceptId ? { ...c, status } : c),
      progress: state.progress
        ? {
            ...state.progress,
            concepts: {
              ...state.progress.concepts,
              [conceptId]: {
                ...state.progress.concepts[conceptId],
                status,
              },
            },
          }
        : state.progress,
    })),

  setLoading: (v) => set({ loading: v }),
  setError: (e) => set({ error: e, loading: false }),
  reset: () => set({ workspace: null, concepts: [], graph: { nodes: [], edges: [] }, progress: null, selectedConceptId: null, selectedMode: null }),
}));

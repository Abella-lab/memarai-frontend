"use client";

import { create } from "zustand";

// Story UI state is managed locally in useStory hook.
// This store is kept for any future shared learning UI state.
interface LearningStore {
  activeTab: string | null;
  setActiveTab: (tab: string | null) => void;
}

export const useLearningStore = create<LearningStore>((set) => ({
  activeTab: null,
  setActiveTab: (tab) => set({ activeTab: tab }),
}));

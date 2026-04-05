"use client";

import { useEffect, useMemo, useState } from "react";

import type { WorkspaceSummary } from "@/lib/mock-data";
import { workspaces as defaultWorkspaces } from "@/lib/mock-data";

const STORAGE_KEY = "memarai.custom.workspaces";

export function useWorkspaceCatalog() {
  const [customWorkspaces, setCustomWorkspaces] = useState<WorkspaceSummary[]>([]);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return;
    }

    try {
      const parsed = JSON.parse(raw) as WorkspaceSummary[];
      setCustomWorkspaces(parsed);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const workspaces = useMemo(
    () => [...defaultWorkspaces, ...customWorkspaces],
    [customWorkspaces]
  );

  const addWorkspace = (payload: { description: string; name: string }) => {
    const id = `workspace-${payload.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || Date.now().toString()}`;

    const existing = [...defaultWorkspaces, ...customWorkspaces].find((workspace) => workspace.id === id);

    if (existing) {
      return existing.id;
    }

    const nextWorkspace: WorkspaceSummary = {
      id,
      name: payload.name.trim(),
      description: payload.description.trim() || "A new custom learning workspace.",
      progress: 0,
    };

    const nextCustomWorkspaces = [...customWorkspaces, nextWorkspace];
    setCustomWorkspaces(nextCustomWorkspaces);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCustomWorkspaces));

    return id;
  };

  return {
    addWorkspace,
    workspaces,
  };
}

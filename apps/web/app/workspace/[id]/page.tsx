"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";

import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { workspaceApi } from "@/lib/api";
import { useWorkspaceStore } from "@/store/workspaceStore";

export default function WorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const { setWorkspaceData, setLoading, setError, loading, error, workspace } = useWorkspaceStore();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    workspaceApi
      .getFull(id)
      .then((data) => setWorkspaceData(data.workspace, data.concepts, data.graph, data.progress))
      .catch((e: Error) => setError(e.message));
  }, [id, setWorkspaceData, setLoading, setError]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading workspace…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  if (!workspace) return null;

  return <WorkspaceLayout />;
}

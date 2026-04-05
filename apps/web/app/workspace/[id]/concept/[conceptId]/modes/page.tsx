"use client";

import { useParams } from "next/navigation";
import { ModeSelectionGrid } from "@/components/workspace/ModeSelectionGrid";
import { useWorkspaceStore } from "@/store/workspaceStore";

export default function ModeSelectionPage() {
  const { id, conceptId } = useParams<{ id: string; conceptId: string }>();
  const concept = useWorkspaceStore((s) => s.concepts.find((c) => c.id === conceptId));

  return (
    <ModeSelectionGrid
      conceptId={conceptId}
      conceptName={concept?.name ?? ""}
      workspaceId={id}
    />
  );
}

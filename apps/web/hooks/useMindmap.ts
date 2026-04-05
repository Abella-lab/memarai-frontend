"use client";

import { useCallback, useMemo } from "react";
import type { NodeChange } from "@xyflow/react";
import { useWorkspaceStore } from "@/store/workspaceStore";

export function useMindmap() {
  const { graph, progress, selectedConceptId, selectConcept } = useWorkspaceStore();

  const nodes = useMemo(
    () =>
      graph.nodes.map((n) => ({
        id: n.id,
        data: { label: n.label },
        position: n.position,
        style: {
          background: "rgba(15, 23, 42, 0.95)",
          border: `1px solid ${
            (progress?.concepts[n.id]?.status ?? n.progress) === "mastered"
              ? "#34d399"
              : (progress?.concepts[n.id]?.status ?? n.progress) === "in-progress"
              ? "#fbbf24"
              : "#64748b"
          }`,
          borderRadius: 16,
          color: "#e2e8f0",
          padding: 12,
          width: 170,
        },
      })),
    [graph.nodes, progress]
  );

  const edges = useMemo(
    () =>
      graph.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        animated: e.source === selectedConceptId || e.target === selectedConceptId,
        style: { stroke: "#475569", strokeWidth: 1.5 },
      })),
    [graph.edges, selectedConceptId]
  );

  const onNodesChange = useCallback((_changes: NodeChange[]) => {}, []);

  return { nodes, edges, onNodesChange, selectConcept };
}

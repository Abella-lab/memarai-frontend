"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import { MindmapControls } from "@/components/graph/MindmapControls";
import { MindmapNode } from "@/components/graph/MindmapNode";
import type { ConceptLearningContent } from "@/lib/mock-data";
import { useMindmap } from "@/hooks/useMindmap";

interface MindMapProps {
  conceptId: string;
  learningContent: ConceptLearningContent;
  workspaceId: string;
}

const nodeTypes = {
  concept: MindmapNode,
};

export function MindMap({ conceptId, learningContent, workspaceId }: MindMapProps) {
  const router = useRouter();
  const { edges, nodes, onEdgesChange, onNodesChange } = useMindmap(conceptId, learningContent.mindmap);

  const reactFlowNodes = useMemo<Node[]>(
    () =>
      nodes.map((node) => ({
        id: node.id,
        position: { x: node.x, y: node.y },
        data: { label: node.label, progress: node.progress },
        type: "concept",
      })),
    [nodes]
  );

  const reactFlowEdges = useMemo<Edge[]>(
    () =>
      edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: edge.label,
        animated: false,
        style: { stroke: "#64748b", strokeWidth: 1.5 },
        labelStyle: { fill: "#94a3b8", fontSize: 12 },
      })),
    [edges]
  );

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_260px]">
      <div className="h-[72vh] overflow-hidden rounded-3xl border border-white/10 bg-[#0b1120]">
        <ReactFlow
          edges={reactFlowEdges}
          fitView
          minZoom={0.4}
          nodeTypes={nodeTypes}
          nodes={reactFlowNodes}
          onEdgesChange={onEdgesChange}
          onNodeClick={(_, node) => {
            router.push(`/workspace/${workspaceId}/concept/${node.id}/modes`);
          }}
          onNodesChange={onNodesChange}
        >
          <MiniMap pannable zoomable />
          <Controls />
          <Background color="#1e293b" gap={24} />
        </ReactFlow>
      </div>

      <div className="space-y-4">
        <MindmapControls />
        <div className="rounded-3xl border border-white/10 bg-card/80 p-4 text-sm leading-6 text-muted-foreground">
          Drag nodes to reorganize the graph. Click any concept node to jump back to its learning modes.
        </div>
      </div>
    </div>
  );
}

"use client";

import { Background, Controls, MiniMap, ReactFlow, ReactFlowProvider } from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useMindmap } from "@/hooks/useMindmap";
import { useConcept } from "@/hooks/useConcept";
import { useWorkspaceStore } from "@/store/workspaceStore";
import { progressApi } from "@/lib/api";

export function MindmapMode() {
  const { conceptName } = useConcept();
  const { nodes, edges, onNodesChange, selectConcept } = useMindmap();
  const { workspace, graph } = useWorkspaceStore();

  if (graph.nodes.length === 0) {
    return <p className="text-sm text-muted-foreground">No graph data available. Upload a document first.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="text-sm text-muted-foreground">Selected: {conceptName}</p>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Interactive Mindmap</h2>
      </div>

      <div className="h-[68vh] overflow-hidden rounded-3xl border border-white/10 bg-[#0b1120]">
        <ReactFlowProvider>
          <ReactFlow
            defaultEdgeOptions={{ type: "smoothstep" }}
            edges={edges}
            fitView
            nodes={nodes}
            onNodesChange={onNodesChange}
            onNodeClick={(_, node) => {
              selectConcept(node.id);
              if (workspace?.id) {
                progressApi.update(workspace.id, node.id, "in-progress", "mindmap").catch(() => {});
              }
            }}
          >
            <MiniMap pannable zoomable />
            <Controls />
            <Background color="#1e293b" gap={24} />
          </ReactFlow>
        </ReactFlowProvider>
      </div>
    </div>
  );
}

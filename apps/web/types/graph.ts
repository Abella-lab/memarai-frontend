export type GraphNode = { id: string; label: string; mastery_level: number };
export type GraphEdge = { source: string; target: string; relation: string };
export type WorkspaceGraph = { nodes: GraphNode[]; links: GraphEdge[] };


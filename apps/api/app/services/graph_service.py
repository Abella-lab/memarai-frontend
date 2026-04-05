from __future__ import annotations

import math
from pathlib import Path

import networkx as nx

from app.utils.json_utils import read_json, write_json

_STATUS_MAP = {
    "mastered": "mastered",
    "in-progress": "in-progress",
    "not-started": "not-started",
}


def _status_from_score(score: float | None) -> str:
    if score is None:
        return "not-started"
    if score >= 0.8:
        return "mastered"
    if score > 0:
        return "in-progress"
    return "not-started"


def _layout_positions(nodes: list) -> dict[str, dict]:
    """Simple circular layout for stable React Flow rendering."""
    n = len(nodes)
    if n == 0:
        return {}
    positions = {}
    for i, node in enumerate(nodes):
        angle = (2 * math.pi * i) / n
        positions[node["id"]] = {
            "x": round(400 + 300 * math.cos(angle)),
            "y": round(300 + 250 * math.sin(angle)),
        }
    return positions


def build_and_save(workspace_root: Path, concepts: list[dict]) -> dict:
    G = nx.DiGraph()
    title_to_id = {c["title"].lower().strip(): c["id"] for c in concepts if c.get("title") and c.get("id")}

    for c in concepts:
        G.add_node(c["id"], label=c["title"], chapter=c.get("chapter", ""), description=c.get("description", ""))

    for c in concepts:
        for prereq_title in c.get("prerequisites", []):
            target_id = title_to_id.get(prereq_title.lower().strip())
            if target_id and target_id != c["id"]:
                G.add_edge(c["id"], target_id, type="prerequisite", label="requires")

    if G.number_of_edges() == 0 and len(concepts) > 1:
        ids = [c["id"] for c in concepts]
        for i in range(len(ids) - 1):
            G.add_edge(ids[i], ids[i + 1], type="related", label="leads to")

    nodes = [
        {
            "id": n,
            "label": G.nodes[n].get("label", n),
            "chapter": G.nodes[n].get("chapter", ""),
            "description": G.nodes[n].get("description", ""),
            "progress": "not-started",
            "position": {"x": 0, "y": 0},
        }
        for n in G.nodes
    ]

    positions = _layout_positions(nodes)
    for node in nodes:
        node["position"] = positions.get(node["id"], {"x": 0, "y": 0})

    edges = [
        {
            "id": f"edge_{u}_{v}",
            "source": u,
            "target": v,
            "type": G.edges[u, v].get("type", "related"),
            "label": G.edges[u, v].get("label", ""),
        }
        for u, v in G.edges
    ]

    graph_data = {"nodes": nodes, "edges": edges}
    write_json(workspace_root / "graph.json", graph_data)
    return graph_data


def get_graph(workspace_root: Path, progress_map: dict | None = None) -> dict:
    graph = read_json(workspace_root / "graph.json", {"nodes": [], "edges": []})
    if not progress_map:
        return graph

    for node in graph.get("nodes", []):
        cid = node["id"]
        p = progress_map.get(cid, {})
        node["progress"] = p.get("status", "not-started")

    return graph

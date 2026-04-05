from __future__ import annotations

from pathlib import Path

from app.db.chroma_client import search_concepts
from app.utils.json_utils import read_json


def get_context_for_concept(workspace_root: Path, workspace_id: str, concept_title: str, top_k: int = 4) -> str:
    """
    Retrieve relevant text chunks from context.json via Chroma similarity search.
    Falls back to first N chunks if Chroma fails.
    """
    try:
        results = search_concepts(workspace_id, concept_title, limit=top_k)
        if results:
            return "\n\n".join(r["document"] for r in results if r.get("document"))
    except Exception:
        pass

    # Fallback: first chunks from context.json
    chunks: list[str] = read_json(workspace_root / "context.json", [])
    return "\n\n".join(chunks[:top_k]) if chunks else ""

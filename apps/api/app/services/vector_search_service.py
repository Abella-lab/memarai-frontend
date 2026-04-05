from __future__ import annotations

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.db.chroma_client import search_concepts
from app.repositories import workspace_repo


def search_workspace(db: Session, workspace_id: str, query: str, limit: int = 5) -> dict:
    ws = workspace_repo.get_by_id(db, workspace_id)
    if not ws:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workspace not found")
    try:
        results = search_concepts(workspace_id, query, limit)
    except RuntimeError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc
    return {"query": query, "workspace_id": workspace_id, "count": len(results), "results": results}

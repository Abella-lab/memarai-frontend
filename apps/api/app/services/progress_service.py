from __future__ import annotations

from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import concept_repo, progress_repo, workspace_repo


def get_progress(db: Session, workspace_id: str, user_id: int) -> dict:
    ws = workspace_repo.get_by_id(db, workspace_id)
    if not ws or ws.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workspace not found")

    records = progress_repo.list_by_workspace(db, workspace_id, str(user_id))
    concepts_map = {
        r.concept_id: {
            "status": r.status,
            "last_mode": r.last_mode,
            "score": r.score,
            "updated_at": r.updated_at.isoformat(),
        }
        for r in records
    }
    return {
        "workspace_id": workspace_id,
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "concepts": concepts_map,
    }


def upsert_progress(
    db: Session,
    workspace_id: str,
    concept_id: str,
    status_val: str,
    last_mode: str | None = None,
    score: float | None = None,
    user_id: int = 0,
) -> dict:
    ws = workspace_repo.get_by_id(db, workspace_id)
    if not ws or ws.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workspace not found")
    concept = concept_repo.get_by_id(db, concept_id)
    if not concept or concept.workspace_id != workspace_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Concept not found in workspace")

    record = progress_repo.upsert(db, concept_id=concept_id, status=status_val, last_mode=last_mode, score=score, user_id=str(user_id))
    return {
        "workspace_id": workspace_id,
        "concept_id": concept_id,
        "status": record.status,
        "last_mode": record.last_mode,
        "score": record.score,
        "updated_at": record.updated_at.isoformat(),
    }

from __future__ import annotations

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.dependencies import current_user, db_session
from app.core.orm_models import User
from app.services import progress_service

router = APIRouter()


@router.get("/{workspace_id}/progress")
def get_progress(workspace_id: str, db: Session = Depends(db_session), user: User = Depends(current_user)) -> dict:
    return progress_service.get_progress(db, workspace_id, user.id)


class ProgressUpdateRequest(BaseModel):
    concept_id: str
    status: str  # not-started | in-progress | mastered
    last_mode: str | None = None
    score: float | None = Field(default=None, ge=0.0, le=1.0)


@router.post("/{workspace_id}/progress")
def update_progress(
    workspace_id: str,
    payload: ProgressUpdateRequest,
    db: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> dict:
    return progress_service.upsert_progress(
        db,
        workspace_id=workspace_id,
        concept_id=payload.concept_id,
        status_val=payload.status,
        last_mode=payload.last_mode,
        score=payload.score,
        user_id=user.id,
    )

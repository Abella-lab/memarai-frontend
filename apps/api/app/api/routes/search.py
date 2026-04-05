from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.dependencies import db_session
from app.services.vector_search_service import search_workspace

router = APIRouter()


@router.get("")
def search(
    q: str = Query(..., min_length=1),
    workspace_id: str = Query(..., min_length=1),
    limit: int = Query(default=5, ge=1, le=50),
    db: Session = Depends(db_session),
) -> dict:
    return search_workspace(db, workspace_id, q, limit)

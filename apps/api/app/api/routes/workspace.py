from __future__ import annotations

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.dependencies import current_user, db_session
from app.core.orm_models import User
from app.services import workspace_service

router = APIRouter()


class CreateWorkspaceRequest(BaseModel):
    name: str
    subject: str


@router.post("", status_code=201)
def create_workspace(
    payload: CreateWorkspaceRequest,
    db: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> dict:
    from uuid import uuid4
    workspace_id = str(uuid4())
    ws = workspace_service.create_workspace(db, workspace_id, payload.name, payload.subject, user.id)
    return {"workspace": ws}


@router.get("")
def list_workspaces(
    db: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> dict:
    return workspace_service.list_workspaces(db, user.id)


@router.get("/{workspace_id}/status")
def get_status(
    workspace_id: str,
    db: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> dict:
    return workspace_service.get_workspace_status(db, workspace_id, user.id)


@router.get("/{workspace_id}/full")
def get_full(
    workspace_id: str,
    db: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> dict:
    return workspace_service.get_full(db, workspace_id, user.id)


@router.get("/{workspace_id}/concepts")
def get_concepts(
    workspace_id: str,
    db: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> dict:
    return workspace_service.get_concepts(db, workspace_id, user.id)


@router.get("/{workspace_id}/concept/{concept_id}")
def get_concept(
    workspace_id: str,
    concept_id: str,
    db: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> dict:
    return workspace_service.get_concept(db, workspace_id, concept_id, user.id)


@router.get("/{workspace_id}/graph")
def get_graph(
    workspace_id: str,
    db: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> dict:
    return workspace_service.get_graph(db, workspace_id, user.id)


@router.get("/{workspace_id}/learning-path")
def get_learning_path(
    workspace_id: str,
    db: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> dict:
    return workspace_service.get_learning_path(db, workspace_id, user.id)


@router.get("/{workspace_id}")
def get_workspace(
    workspace_id: str,
    db: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> dict:
    return workspace_service.get_workspace(db, workspace_id, user.id)

from __future__ import annotations

import json
from pathlib import Path

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.repositories import concept_repo, progress_repo, workspace_repo
from app.utils.json_utils import read_json


def workspace_root(workspace_id: str) -> Path:
    return get_settings().data_root / workspace_id


def _fmt_workspace(ws, file_count: int | None = None) -> dict:
    return {
        "id": ws.id,
        "name": ws.name,
        "subject": ws.subject,
        "created_at": ws.created_at.isoformat(),
        "updated_at": ws.updated_at.isoformat(),
        "file_count": file_count if file_count is not None else getattr(ws, "file_count", 0),
        "status": getattr(ws, "status", "ready"),
    }


def _fmt_concept(c, progress_status: str = "not-started") -> dict:
    return {
        "id": c.id,
        "name": c.title,
        "chapter": c.chapter or "",
        "description": c.description,
        "summary": c.summary or "",
        "prerequisites": json.loads(c.prerequisites or "[]"),
        "keywords": json.loads(c.keywords or "[]"),
        "status": progress_status,
    }


def _get_ws_or_404(db: Session, workspace_id: str, user_id: int) -> object:
    ws = workspace_repo.get_by_id(db, workspace_id)
    if not ws or ws.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workspace not found")
    return ws


def create_workspace(db: Session, workspace_id: str, name: str, subject: str, user_id: int) -> dict:
    ws = workspace_repo.create(db, workspace_id, name, subject, user_id)
    return _fmt_workspace(ws)


def list_workspaces(db: Session, user_id: int) -> dict:
    workspaces = workspace_repo.list_by_user(db, user_id)
    return {"workspaces": [_fmt_workspace(ws) for ws in workspaces]}


def get_workspace(db: Session, workspace_id: str, user_id: int) -> dict:
    ws = _get_ws_or_404(db, workspace_id, user_id)
    return {"workspace": _fmt_workspace(ws)}


def get_workspace_status(db: Session, workspace_id: str, user_id: int) -> dict:
    ws = _get_ws_or_404(db, workspace_id, user_id)
    ws_status = getattr(ws, "status", "ready")
    progress = 1.0 if ws_status == "ready" else (0.5 if ws_status == "processing" else 0.0)
    return {"workspace_id": workspace_id, "status": ws_status, "progress": progress}


def get_concepts(db: Session, workspace_id: str, user_id: int) -> dict:
    _get_ws_or_404(db, workspace_id, user_id)
    concepts = concept_repo.list_by_workspace(db, workspace_id)
    records = progress_repo.list_by_workspace(db, workspace_id)
    status_map = {r.concept_id: r.status for r in records}
    return {
        "workspace_id": workspace_id,
        "concepts": [_fmt_concept(c, status_map.get(c.id, "not-started")) for c in concepts],
    }


def get_concept(db: Session, workspace_id: str, concept_id: str, user_id: int) -> dict:
    _get_ws_or_404(db, workspace_id, user_id)
    c = concept_repo.get_by_id(db, concept_id)
    if not c or c.workspace_id != workspace_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Concept not found")
    record = progress_repo.get(db, concept_id)
    prog_status = record.status if record else "not-started"
    return {"workspace_id": workspace_id, "concept": _fmt_concept(c, prog_status)}


def get_graph(db: Session, workspace_id: str, user_id: int) -> dict:
    from app.services.graph_service import get_graph as _get_graph
    _get_ws_or_404(db, workspace_id, user_id)
    records = progress_repo.list_by_workspace(db, workspace_id)
    progress_map = {r.concept_id: {"status": r.status} for r in records}
    graph = _get_graph(workspace_root(workspace_id), progress_map)
    return {"workspace_id": workspace_id, "graph": graph}


def get_full(db: Session, workspace_id: str, user_id: int) -> dict:
    ws_resp = get_workspace(db, workspace_id, user_id)
    concepts_resp = get_concepts(db, workspace_id, user_id)
    graph_resp = get_graph(db, workspace_id, user_id)
    progress_resp = get_progress_data(db, workspace_id)
    return {
        "workspace": ws_resp["workspace"],
        "concepts": concepts_resp["concepts"],
        "graph": graph_resp["graph"],
        "progress": progress_resp,
    }


def get_progress_data(db: Session, workspace_id: str) -> dict:
    from datetime import datetime, timezone
    ws = workspace_repo.get_by_id(db, workspace_id)
    if not ws:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workspace not found")
    records = progress_repo.list_by_workspace(db, workspace_id)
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


def get_learning_path(db: Session, workspace_id: str, user_id: int) -> dict:
    _get_ws_or_404(db, workspace_id, user_id)
    concepts = concept_repo.list_by_workspace(db, workspace_id)
    records = progress_repo.list_by_workspace(db, workspace_id)
    status_map = {r.concept_id: r.status for r in records}

    ordered = [c.id for c in concepts]
    focus = [c.id for c in concepts if status_map.get(c.id, "not-started") in ("not-started", "in-progress")]

    return {
        "workspace_id": workspace_id,
        "recommended_order": ordered,
        "focus_areas": focus[:3],
        "message": "Follow the recommended order to build understanding progressively.",
    }

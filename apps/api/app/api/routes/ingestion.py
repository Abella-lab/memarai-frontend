from __future__ import annotations

from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.dependencies import current_user, db_session
from app.core.orm_models import User
from app.db.chroma_client import upsert_concepts as chroma_upsert
from app.repositories import concept_repo, progress_repo, workspace_repo
from app.services.graph_service import build_and_save
from app.services.organizer_service import organize_content
from app.services.parser_service import parse_and_store
from app.services.workspace_service import _fmt_concept

router = APIRouter()

_ALLOWED = {".pdf", ".txt", ".md"}


@router.post("/{workspace_id}/upload", status_code=202)
async def upload_file(
    workspace_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> dict:
    ws = workspace_repo.get_by_id(db, workspace_id)
    if not ws or ws.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workspace not found")

    suffix = Path(file.filename or "file.pdf").suffix.lower()
    if suffix not in _ALLOWED:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Unsupported file type. Allowed: {', '.join(_ALLOWED)}")

    ws.status = "processing"
    db.flush()

    data = await file.read()
    root: Path = get_settings().data_root / workspace_id
    (root / "files").mkdir(parents=True, exist_ok=True)
    (root / "index").mkdir(parents=True, exist_ok=True)

    safe_name = Path(file.filename or "textbook.pdf").name
    (root / "files" / safe_name).write_bytes(data)

    try:
        chunks = parse_and_store(root, data, safe_name)
        _, concepts = organize_content(workspace_id, root, chunks)
        graph_data = build_and_save(root, concepts)
        concept_repo.bulk_upsert(db, workspace_id, concepts)

        try:
            chroma_upsert(workspace_id, concepts)
        except Exception:
            pass

        ws.status = "ready"
        ws.file_count = (ws.file_count or 0) + 1
        db.flush()

        records = progress_repo.list_by_workspace(db, workspace_id)
        status_map = {r.concept_id: r.status for r in records}
        concept_objs = concept_repo.list_by_workspace(db, workspace_id)

        return {
            "workspace_id": workspace_id,
            "status": "ready",
            "concepts": [_fmt_concept(c, status_map.get(c.id, "not-started")) for c in concept_objs],
            "graph": graph_data,
        }
    except Exception as exc:
        ws.status = "error"
        db.flush()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)) from exc

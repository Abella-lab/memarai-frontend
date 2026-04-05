from __future__ import annotations

from uuid import uuid4

from sqlalchemy.orm import Session

from app.core.orm_models import ProgressRecord

DEMO_USER = "demo_user"


def get(db: Session, concept_id: str, user_id: str = DEMO_USER) -> ProgressRecord | None:
    return (
        db.query(ProgressRecord)
        .filter(ProgressRecord.concept_id == concept_id, ProgressRecord.user_id == user_id)
        .first()
    )


def list_by_workspace(db: Session, workspace_id: str, user_id: str = DEMO_USER) -> list[ProgressRecord]:
    from app.core.orm_models import Concept
    return (
        db.query(ProgressRecord)
        .join(Concept, Concept.id == ProgressRecord.concept_id)
        .filter(Concept.workspace_id == workspace_id, ProgressRecord.user_id == user_id)
        .all()
    )


def upsert(
    db: Session,
    concept_id: str,
    status: str,
    last_mode: str | None = None,
    score: float | None = None,
    user_id: str = DEMO_USER,
) -> ProgressRecord:
    record = get(db, concept_id, user_id)
    if record:
        record.status = status
        if last_mode is not None:
            record.last_mode = last_mode
        if score is not None:
            record.score = score
    else:
        record = ProgressRecord(
            id=str(uuid4()),
            user_id=user_id,
            concept_id=concept_id,
            status=status,
            last_mode=last_mode,
            score=score,
        )
        db.add(record)
    db.flush()
    return record

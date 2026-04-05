from sqlalchemy.orm import Session

from app.core.orm_models import Concept


def get_by_id(db: Session, concept_id: str) -> Concept | None:
    return db.query(Concept).filter(Concept.id == concept_id).first()


def list_by_workspace(db: Session, workspace_id: str) -> list[Concept]:
    return (
        db.query(Concept)
        .filter(Concept.workspace_id == workspace_id)
        .order_by(Concept.order_index)
        .all()
    )


def bulk_upsert(db: Session, workspace_id: str, concepts: list[dict]) -> list[Concept]:
    """Insert or update concepts for a workspace. Clears existing ones first."""
    import json
    db.query(Concept).filter(Concept.workspace_id == workspace_id).delete()
    db.flush()
    records = []
    for idx, item in enumerate(concepts):
        c = Concept(
            id=item["id"],
            workspace_id=workspace_id,
            title=item["title"],
            description=item["description"],
            summary=item.get("summary", ""),
            keywords=json.dumps(item.get("keywords", [])),
            prerequisites=json.dumps(item.get("prerequisites", [])),
            chapter=item.get("chapter", ""),
            order_index=idx,
        )
        db.add(c)
        records.append(c)
    db.flush()
    return records

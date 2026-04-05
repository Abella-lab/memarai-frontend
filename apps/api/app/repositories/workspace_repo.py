from sqlalchemy.orm import Session
from app.core.orm_models import Workspace


def get_by_id(db: Session, workspace_id: str) -> Workspace | None:
    return db.query(Workspace).filter(Workspace.id == workspace_id).first()


def list_by_user(db: Session, user_id: int) -> list[Workspace]:
    return db.query(Workspace).filter(Workspace.user_id == user_id).order_by(Workspace.created_at.desc()).all()


def create(db: Session, workspace_id: str, name: str, subject: str, user_id: int) -> Workspace:
    ws = Workspace(id=workspace_id, name=name, subject=subject, status="empty", file_count=0, user_id=user_id)
    db.add(ws)
    db.flush()
    return ws

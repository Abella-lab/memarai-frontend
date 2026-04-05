from __future__ import annotations

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.dependencies import current_user, db_session
from app.core.orm_models import User
from app.repositories import concept_repo, workspace_repo
from app.services.workspace_service import workspace_root

router = APIRouter()


def _get_concept_or_404(db: Session, workspace_id: str, concept_id: str, user_id: int):
    from fastapi import HTTPException, status
    ws = workspace_repo.get_by_id(db, workspace_id)
    if not ws or ws.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workspace not found")
    c = concept_repo.get_by_id(db, concept_id)
    if not c or c.workspace_id != workspace_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Concept not found")
    return c


# ── Story ─────────────────────────────────────────────────────────────────────

class StoryRequest(BaseModel):
    concept_id: str


@router.post("/{workspace_id}/story")
def generate_story(workspace_id: str, payload: StoryRequest, db: Session = Depends(db_session), user: User = Depends(current_user)) -> dict:
    from app.services.story_service import generate_story as _gen
    c = _get_concept_or_404(db, workspace_id, payload.concept_id, user.id)
    return _gen(workspace_root(workspace_id), workspace_id, c.id, c.title)


# ── Quiz ──────────────────────────────────────────────────────────────────────

class QuizRequest(BaseModel):
    concept_id: str


@router.post("/{workspace_id}/quiz")
def generate_quiz(workspace_id: str, payload: QuizRequest, db: Session = Depends(db_session), user: User = Depends(current_user)) -> dict:
    from app.services.quiz_service import generate_quiz as _gen
    c = _get_concept_or_404(db, workspace_id, payload.concept_id, user.id)
    return _gen(workspace_root(workspace_id), workspace_id, c.id, c.title)


# ── Micro-lessons ─────────────────────────────────────────────────────────────

class MicroLessonsRequest(BaseModel):
    concept_id: str


@router.post("/{workspace_id}/micro-lessons")
def generate_micro_lessons(workspace_id: str, payload: MicroLessonsRequest, db: Session = Depends(db_session), user: User = Depends(current_user)) -> dict:
    from app.services.micro_lesson_service import generate_micro_lessons as _gen
    c = _get_concept_or_404(db, workspace_id, payload.concept_id, user.id)
    return _gen(workspace_root(workspace_id), workspace_id, c.id, c.title)


# ── Tutor ─────────────────────────────────────────────────────────────────────

class TutorRequest(BaseModel):
    concept_id: str
    message: str
    history: list[dict] = []


@router.post("/{workspace_id}/tutor")
def tutor_chat(workspace_id: str, payload: TutorRequest, db: Session = Depends(db_session), user: User = Depends(current_user)) -> dict:
    from app.services.tutor_service import generate_tutor_reply
    c = _get_concept_or_404(db, workspace_id, payload.concept_id, user.id)
    return generate_tutor_reply(
        workspace_root(workspace_id), workspace_id, c.id, c.title, payload.message, payload.history
    )


@router.post("/{workspace_id}/tutor/stream")
async def tutor_stream(workspace_id: str, payload: TutorRequest, db: Session = Depends(db_session), user: User = Depends(current_user)):
    from app.services.tutor_service import stream_tutor_reply
    c = _get_concept_or_404(db, workspace_id, payload.concept_id, user.id)
    return StreamingResponse(
        stream_tutor_reply(workspace_root(workspace_id), workspace_id, c.id, c.title, payload.message, payload.history),
        media_type="text/event-stream",
    )

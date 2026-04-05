from __future__ import annotations

from fastapi import APIRouter, Depends
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from app.core.dependencies import current_user, db_session
from app.core.orm_models import User
from app.services import auth_service

router = APIRouter()


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


@router.post("/register", status_code=201)
def register(payload: RegisterRequest, db: Session = Depends(db_session)) -> dict:
    return auth_service.register(db, payload.name, payload.email, payload.password)


@router.post("/login")
def login(payload: LoginRequest, db: Session = Depends(db_session)) -> dict:
    return auth_service.login(db, payload.email, payload.password)


@router.get("/me")
def me(user: User = Depends(current_user)) -> dict:
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "created_at": user.created_at.isoformat(),
    }

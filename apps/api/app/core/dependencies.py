from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.orm_models import User

_bearer = HTTPBearer()


def db_session(db: Session = Depends(get_db)) -> Session:
    return db


def current_user(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
    db: Session = Depends(get_db),
) -> User:
    from app.services.auth_service import decode_token, get_user_by_id
    user_id = decode_token(credentials.credentials)
    return get_user_by_id(db, user_id)

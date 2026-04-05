from fastapi import APIRouter

from app.api.routes import auth, ingestion, learning, progress, search, workspace

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(workspace.router, prefix="/workspace", tags=["workspace"])
api_router.include_router(ingestion.router, prefix="/workspace", tags=["ingestion"])
api_router.include_router(learning.router, prefix="/workspace", tags=["learning"])
api_router.include_router(progress.router, prefix="/workspace", tags=["progress"])
api_router.include_router(search.router, prefix="/search", tags=["search"])

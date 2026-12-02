from fastapi import APIRouter

from app.core.config import get_settings


router = APIRouter(tags=["System"])


@router.get("/")
def root():
    settings = get_settings()

    return {
        "application": "PRIORI",
        "service": "backend",
        "version": settings.app_version,
        "status": "online",
    }


@router.get("/health")
def health():
    settings = get_settings()

    return {
        "status": "healthy",
        "service": "priori-api",
        "environment": settings.app_env,
        "version": settings.app_version,
    }

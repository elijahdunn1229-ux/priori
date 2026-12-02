from app.security.logging import SecureLoggingMiddleware
from app.security.limits import RequestLimitsMiddleware
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

from app.core.config import get_settings
from app.api.health import router as health_router
from app.security.middleware import SecurityHeadersMiddleware


def create_app() -> FastAPI:
    settings = get_settings()

    production = settings.app_env == "production"

    application = FastAPI(
        title=settings.app_name,
        description="Intelligent email workspace backend",
        version=settings.app_version,
        debug=settings.app_debug and not production,
        docs_url=None if production else "/docs",
        redoc_url=None if production else "/redoc",
        openapi_url=None if production else "/openapi.json",
    )

    application.include_router(health_router)

    application.add_middleware(
        RequestLimitsMiddleware,
        max_requests=120,
        window_seconds=60,
        max_body_bytes=1048576,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_credentials=False,
        allow_methods=["GET"],
        allow_headers=["Accept"],
        expose_headers=["X-Request-ID"],
    )

    application.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=settings.allowed_hosts,
        www_redirect=False,
    )

    application.add_middleware(
        SecureLoggingMiddleware,
    )

    application.add_middleware(
        SecurityHeadersMiddleware,
    )

    return application


app = create_app()



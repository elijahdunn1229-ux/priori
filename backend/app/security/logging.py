import json
import logging

from time import perf_counter
from uuid import uuid4
from datetime import datetime, timezone

from starlette.responses import JSONResponse


logger = logging.getLogger("priori.api")
logger.setLevel(logging.INFO)
logger.propagate = False

if not logger.handlers:
    handler = logging.StreamHandler()
    handler.setFormatter(logging.Formatter("%(message)s"))
    logger.addHandler(handler)


class SecureLoggingMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        started = perf_counter()
        status = 500
        response_started = False

        state = scope.setdefault("state", {})
        request_id = state.setdefault(
            "request_id", str(uuid4())
        )

        async def tracked_send(message):
            nonlocal status, response_started

            if message["type"] == "http.response.start":
                status = message["status"]
                response_started = True

            await send(message)

        try:
            await self.app(scope, receive, tracked_send)

        except Exception:
            if response_started:
                raise

            response = JSONResponse(
                {
                    "detail": "Internal server error",
                    "request_id": request_id,
                },
                status_code=500,
            )

            await response(scope, receive, tracked_send)

        finally:
            event = {
                "timestamp": datetime.now(
                    timezone.utc
                ).isoformat(),
                "event": "http_request",
                "request_id": request_id,
                "status": status,
                "duration_ms": round(
                    (perf_counter() - started) * 1000,
                    2,
                ),
            }

            level = (
                logging.ERROR
                if status >= 500
                else logging.INFO
            )

            logger.log(level, json.dumps(event))

from collections import OrderedDict
from time import monotonic

from starlette.responses import JSONResponse


class RequestLimitsMiddleware:
    def __init__(
        self,
        app,
        max_requests=120,
        window_seconds=60,
        max_body_bytes=1048576,
        max_clients=10000,
    ):
        self.app = app
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.max_body_bytes = max_body_bytes
        self.max_clients = max_clients
        self.clients = OrderedDict()

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        now = monotonic()
        client = scope.get("client")
        ip = client[0] if client else "unknown"

        while self.clients:
            first = next(iter(self.clients))
            start, count = self.clients[first]

            if now - start < self.window_seconds:
                break

            self.clients.popitem(last=False)

        if ip not in self.clients:
            if len(self.clients) >= self.max_clients:
                response = JSONResponse(
                    {"detail": "Service temporarily busy"},
                    status_code=503,
                    headers={"Retry-After": "60"},
                )
                await response(scope, receive, send)
                return

            self.clients[ip] = (now, 0)

        start, count = self.clients[ip]

        if count >= self.max_requests:
            retry = max(
                1,
                int(self.window_seconds - (now - start)) + 1,
            )

            response = JSONResponse(
                {"detail": "Too many requests"},
                status_code=429,
                headers={"Retry-After": str(retry)},
            )
            await response(scope, receive, send)
            return

        self.clients[ip] = (start, count + 1)

        headers = dict(scope.get("headers", []))
        content_length = headers.get(b"content-length")

        if content_length is not None:
            try:
                length = int(content_length)
                if length < 0:
                    raise ValueError()
            except ValueError:
                response = JSONResponse(
                    {"detail": "Invalid content length"},
                    status_code=400,
                )
                await response(scope, receive, send)
                return

            if length > self.max_body_bytes:
                response = JSONResponse(
                    {"detail": "Request body too large"},
                    status_code=413,
                )
                await response(scope, receive, send)
                return

        body = bytearray()

        while True:
            message = await receive()

            if message["type"] == "http.disconnect":
                return

            body.extend(message.get("body", b""))

            if len(body) > self.max_body_bytes:
                response = JSONResponse(
                    {"detail": "Request body too large"},
                    status_code=413,
                )
                await response(scope, receive, send)
                return

            if not message.get("more_body", False):
                break

        delivered = False

        async def replay_receive():
            nonlocal delivered

            if not delivered:
                delivered = True
                return {
                    "type": "http.request",
                    "body": bytes(body),
                    "more_body": False,
                }

            return await receive()

        await self.app(scope, replay_receive, send)

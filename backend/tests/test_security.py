from fastapi.testclient import TestClient
from app.main import app


client = TestClient(app, base_url="http://localhost")


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_security_headers():
    response = client.get("/health")
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["X-Frame-Options"] == "DENY"
    assert response.headers["Cache-Control"] == "no-store"


def test_request_id():
    response = client.get("/health")
    assert response.headers.get("X-Request-ID")


def test_untrusted_host():
    response = client.get("/health", headers={"Host": "unexpected.invalid"})
    assert response.status_code == 400


def test_allowed_origin():
    response = client.get("/health", headers={"Origin": "http://localhost:8082"})
    assert response.headers["Access-Control-Allow-Origin"] == "http://localhost:8082"

import pytest

from uuid import UUID
from fastapi import FastAPI
from pydantic import ValidationError
from app.core.config import Settings
from app.security.middleware import SecurityHeadersMiddleware
from app.security.limits import RequestLimitsMiddleware
from app.security.logging import SecureLoggingMiddleware


def test_valid_request_id():
    response = client.get("/health")
    UUID(response.headers["X-Request-ID"])


def test_unique_request_ids():
    first = client.get("/health")
    second = client.get("/health")
    assert first.headers["X-Request-ID"] != second.headers["X-Request-ID"]


def test_alternative_origin():
    origin = "http://127.0.0.1:8082"
    response = client.get("/health", headers={"Origin": origin})
    assert response.headers["Access-Control-Allow-Origin"] == origin


def test_untrusted_origin():
    response = client.get(
        "/health",
        headers={"Origin": "https://untrusted.invalid"},
    )
    assert "Access-Control-Allow-Origin" not in response.headers


def test_allowed_preflight():
    response = client.options(
        "/health",
        headers={
            "Origin": "http://localhost:8082",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code == 200


def test_rejected_preflight():
    response = client.options(
        "/health",
        headers={
            "Origin": "https://untrusted.invalid",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code == 400


def test_wildcard_hosts_rejected():
    with pytest.raises(ValidationError):
        Settings(allowed_hosts=["*"])


def test_wildcard_origins_rejected():
    with pytest.raises(ValidationError):
        Settings(allowed_origins=["*"])


def production_settings(**overrides):
    values = {
        "app_env": "production",
        "app_debug": False,
        "allowed_hosts": ["api.example.com"],
        "allowed_origins": ["https://app.example.com"],
    }
    values.update(overrides)
    return Settings(**values)


def test_production_debug_rejected():
    with pytest.raises(ValidationError):
        production_settings(app_debug=True)


def test_production_http_rejected():
    with pytest.raises(ValidationError):
        production_settings(
            allowed_origins=["http://app.example.com"]
        )


def test_production_localhost_rejected():
    with pytest.raises(ValidationError):
        production_settings(allowed_hosts=["localhost"])


def test_valid_production_settings():
    assert production_settings().app_env == "production"


def test_middleware_registered():
    registered = {m.cls for m in app.user_middleware}

    assert SecurityHeadersMiddleware in registered
    assert RequestLimitsMiddleware in registered
    assert SecureLoggingMiddleware in registered


def create_test_app():
    application = FastAPI()

    @application.get("/health")
    def health():
        return {"status": "healthy"}

    @application.post("/body")
    def body():
        return {"status": "accepted"}

    @application.get("/error")
    def error():
        raise RuntimeError("PRIVATE_TEST_SECRET")

    application.add_middleware(
        RequestLimitsMiddleware,
        max_requests=3,
        window_seconds=60,
        max_body_bytes=100,
    )

    application.add_middleware(SecureLoggingMiddleware)
    application.add_middleware(SecurityHeadersMiddleware)

    return application


def test_rate_limit():
    with TestClient(create_test_app()) as test_client:
        for _ in range(3):
            assert test_client.get("/health").status_code == 200

        response = test_client.get("/health")
        assert response.status_code == 429
        assert "Retry-After" in response.headers


def test_oversized_body():
    with TestClient(create_test_app()) as test_client:
        response = test_client.post("/body", content=b"x" * 101)
        assert response.status_code == 413


def test_normal_body():
    with TestClient(create_test_app()) as test_client:
        response = test_client.post("/body", content=b"hello")
        assert response.status_code == 200


def test_safe_error_response():
    with TestClient(create_test_app()) as test_client:
        response = test_client.get("/error")

        assert response.status_code == 500
        assert response.json()["detail"] == "Internal server error"
        assert "PRIVATE_TEST_SECRET" not in response.text

        assert response.json()["request_id"] == response.headers["X-Request-ID"]
        assert response.headers["X-Content-Type-Options"] == "nosniff"
        assert response.headers["Cache-Control"] == "no-store"

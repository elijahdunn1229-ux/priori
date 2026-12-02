from pydantic import SecretStr
from functools import lru_cache
from pathlib import Path
from typing import Literal
from urllib.parse import urlsplit

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    database_url: SecretStr | None = None
    app_name: str = "PRIORI API"
    app_version: str = "0.1.0"

    app_env: Literal[
        "development",
        "testing",
        "production",
    ] = "development"

    app_debug: bool = False

    allowed_hosts: list[str] = Field(
        default_factory=lambda: [
            "localhost",
            "127.0.0.1",
        ]
    )

    allowed_origins: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:8082",
            "http://127.0.0.1:8082",
        ]
    )

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="forbid",
        case_sensitive=False,
    )

    @model_validator(mode="after")
    def validate_security(self):
        if not self.allowed_hosts:
            raise ValueError("Allowed hosts cannot be empty")

        for host in self.allowed_hosts:
            if (
                not host
                or "*" in host
                or "/" in host
                or ":" in host
                or any(c.isspace() for c in host)
            ):
                raise ValueError("Invalid allowed host")

        for origin in self.allowed_origins:
            parsed = urlsplit(origin)

            if (
                parsed.scheme not in ("http", "https")
                or not parsed.hostname
                or parsed.username
                or parsed.password
                or parsed.path
                or parsed.query
                or parsed.fragment
                or "*" in origin
                or any(c.isspace() for c in origin)
            ):
                raise ValueError("Invalid allowed origin")

            # Validate the port when explicitly provided.
            _ = parsed.port

        if self.app_env == "production":
            if self.app_debug:
                raise ValueError(
                    "Debug mode forbidden in production"
                )

            if any(
                not origin.startswith("https://")
                for origin in self.allowed_origins
            ):
                raise ValueError(
                    "Production origins must use HTTPS"
                )

            if any(
                host.lower() in (
                    "localhost",
                    "127.0.0.1",
                    "testserver",
                )
                for host in self.allowed_hosts
            ):
                raise ValueError(
                    "Development hosts forbidden in production"
                )

        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()

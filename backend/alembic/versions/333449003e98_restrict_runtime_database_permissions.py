"""Restrict runtime database permissions

Revision ID: 333449003e98
Revises: 18791a2975a9
Create Date: 2026-12-01 23:02:06.169536

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '333449003e98'
down_revision: Union[str, Sequence[str], None] = '18791a2975a9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


READ_WRITE_TABLES = (
    "connected_accounts",
    "user_preferences",
    "conversations",
    "messages",
    "sync_state",
    "ai_analyses",
    "action_items",
    "draft_responses",
)


def upgrade() -> None:
    op.execute(
        "REVOKE ALL PRIVILEGES ON ALL TABLES "
        "IN SCHEMA priori FROM PUBLIC, priori_app"
    )

    op.execute(
        "GRANT USAGE ON SCHEMA priori TO priori_app"
    )

    op.execute(
        "REVOKE CREATE ON SCHEMA priori FROM priori_app"
    )

    op.execute(
        "GRANT SELECT ON priori.users TO priori_app"
    )

    for table in READ_WRITE_TABLES:
        op.execute(
            f"GRANT SELECT, INSERT, UPDATE "
            f"ON priori.{table} TO priori_app"
        )

    op.execute(
        "GRANT INSERT ON priori.audit_events "
        "TO priori_app"
    )


def downgrade() -> None:
    raise RuntimeError(
        "Permissions migration cannot be automatically reversed."
    )

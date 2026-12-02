"""Enable row level security

Revision ID: 18791a2975a9
Revises: 6068170e0b48
Create Date: 2026-12-01 22:54:10.140918

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '18791a2975a9'
down_revision: Union[str, Sequence[str], None] = '6068170e0b48'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


TABLES = {
    "users": "id",
    "connected_accounts": "user_id",
    "user_preferences": "user_id",
    "conversations": "user_id",
    "messages": "user_id",
    "sync_state": "user_id",
    "ai_analyses": "user_id",
    "action_items": "user_id",
    "draft_responses": "user_id",
    "audit_events": "user_id",
}


def upgrade() -> None:
    for table, owner_column in TABLES.items():
        qualified = f"priori.{table}"

        predicate = (
            f"{owner_column} = "
            "NULLIF(current_setting("
            "'priori.user_id', true), '')::uuid"
        )

        op.execute(
            f"ALTER TABLE {qualified} "
            "ENABLE ROW LEVEL SECURITY"
        )

        op.execute(
            f"ALTER TABLE {qualified} "
            "FORCE ROW LEVEL SECURITY"
        )

        op.execute(
            f"CREATE POLICY tenant_isolation "
            f"ON {qualified} "
            "FOR ALL TO priori_app "
            f"USING ({predicate}) "
            f"WITH CHECK ({predicate})"
        )


def downgrade() -> None:
    raise RuntimeError(
        "Security migration cannot be automatically reversed."
    )

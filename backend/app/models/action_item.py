from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKeyConstraint,
    Index,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db_base import Base


class ActionItem(Base):
    __tablename__ = "action_items"

    __table_args__ = (
        ForeignKeyConstraint(
            ["conversation_id", "account_id", "user_id"],
            [
                "priori.conversations.id",
                "priori.conversations.account_id",
                "priori.conversations.user_id",
            ],
            ondelete="CASCADE",
        ),
        CheckConstraint(
            "status IN ('pending', 'completed', 'dismissed')",
            name="valid_status",
        ),
        CheckConstraint(
            "priority IN ('urgent', 'important', 'low')",
            name="valid_priority",
        ),
        CheckConstraint(
            "(status = 'completed' AND completed_at IS NOT NULL) OR "
            "(status <> 'completed' AND completed_at IS NULL)",
            name="valid_completion",
        ),
        Index(
            "ix_action_user_status",
            "user_id",
            "status",
        ),
    )

    id: Mapped[UUID] = mapped_column(
        primary_key=True, default=uuid4
    )

    user_id: Mapped[UUID] = mapped_column(nullable=False)
    account_id: Mapped[UUID] = mapped_column(nullable=False)
    conversation_id: Mapped[UUID] = mapped_column(
        nullable=False, index=True
    )

    title: Mapped[str] = mapped_column(
        String(300), nullable=False
    )

    description: Mapped[str | None] = mapped_column(Text)

    priority: Mapped[str] = mapped_column(
        String(20), default="important", nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(20), default="pending", nullable=False
    )

    due_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True)
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True)
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

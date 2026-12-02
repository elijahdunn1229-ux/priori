from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKeyConstraint,
    Index,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db_base import Base


class Conversation(Base):
    __tablename__ = "conversations"

    __table_args__ = (
        ForeignKeyConstraint(
            ["account_id", "user_id"],
            [
                "priori.connected_accounts.id",
                "priori.connected_accounts.user_id",
            ],
            ondelete="CASCADE",
        ),
        UniqueConstraint(
            "account_id",
            "provider_thread_id",
            name="uq_conversation_provider_thread",
        ),
        UniqueConstraint(
            "id",
            "account_id",
            "user_id",
            name="uq_conversation_owner",
        ),
        Index(
            "ix_conversation_user_activity",
            "user_id",
            "last_message_at",
        ),
    )

    id: Mapped[UUID] = mapped_column(
        primary_key=True,
        default=uuid4,
    )

    user_id: Mapped[UUID] = mapped_column(
        nullable=False,
        index=True,
    )

    account_id: Mapped[UUID] = mapped_column(
        nullable=False,
        index=True,
    )

    provider_thread_id: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    subject: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    is_archived: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    is_trashed: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    last_message_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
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

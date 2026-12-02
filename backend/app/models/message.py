from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKeyConstraint,
    Index,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db_base import Base


class Message(Base):
    __tablename__ = "messages"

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
        UniqueConstraint(
            "account_id",
            "provider_message_id",
            name="uq_message_provider_identity",
        ),
        UniqueConstraint(
            "id",
            "account_id",
            "user_id",
            name="uq_message_owner",
        ),
        CheckConstraint(
            "direction IN ('incoming', 'outgoing', 'unknown')",
            name="valid_direction",
        ),
        Index(
            "ix_message_conversation_date",
            "conversation_id",
            "message_at",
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

    conversation_id: Mapped[UUID] = mapped_column(
        nullable=False,
    )

    provider_message_id: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    sender_name: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    sender_email: Mapped[str | None] = mapped_column(
        String(320),
        nullable=True,
    )

    recipients: Mapped[list] = mapped_column(
        JSONB,
        default=list,
        nullable=False,
    )

    subject: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    preview: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    body_text: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    direction: Mapped[str] = mapped_column(
        String(20),
        default="unknown",
        nullable=False,
    )

    is_read: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    has_attachments: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    provider_labels: Mapped[list] = mapped_column(
        JSONB,
        default=list,
        nullable=False,
    )

    message_at: Mapped[datetime | None] = mapped_column(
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

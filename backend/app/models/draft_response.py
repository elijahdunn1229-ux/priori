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


class DraftResponse(Base):
    __tablename__ = "draft_responses"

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
            "status IN ('draft', 'discarded', 'sent')",
            name="valid_status",
        ),
        CheckConstraint(
            "status <> 'sent' OR "
            "(approved_at IS NOT NULL AND sent_at IS NOT NULL "
            "AND provider_sent_message_id IS NOT NULL)",
            name="valid_sent_confirmation",
        ),
        Index(
            "ix_draft_user_status",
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

    subject: Mapped[str | None] = mapped_column(Text)
    generated_body: Mapped[str | None] = mapped_column(Text)
    edited_body: Mapped[str] = mapped_column(Text, nullable=False)

    status: Mapped[str] = mapped_column(
        String(20), default="draft", nullable=False
    )

    approved_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True)
    )

    sent_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True)
    )

    provider_sent_message_id: Mapped[str | None] = mapped_column(
        String(255)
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

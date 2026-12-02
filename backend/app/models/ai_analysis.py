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
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db_base import Base


class AIAnalysis(Base):
    __tablename__ = "ai_analyses"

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
            "priority IN ('urgent', 'important', 'low')",
            name="valid_priority",
        ),
        Index(
            "ix_analysis_user_priority",
            "user_id",
            "priority",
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

    priority: Mapped[str] = mapped_column(
        String(20), nullable=False
    )

    received_summary: Mapped[str | None] = mapped_column(Text)
    sent_summary: Mapped[str | None] = mapped_column(Text)
    conversation_summary: Mapped[str | None] = mapped_column(Text)
    recommended_action: Mapped[str | None] = mapped_column(Text)
    priority_reason: Mapped[str | None] = mapped_column(Text)

    needs_reply: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )

    model_name: Mapped[str | None] = mapped_column(String(100))
    prompt_version: Mapped[str | None] = mapped_column(String(50))

    analyzed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

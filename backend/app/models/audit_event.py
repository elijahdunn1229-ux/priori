from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    String,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db_base import Base


class AuditEvent(Base):
    __tablename__ = "audit_events"

    __table_args__ = (
        CheckConstraint(
            "outcome IN ('success', 'failure', 'denied')",
            name="valid_outcome",
        ),
        Index(
            "ix_audit_user_date",
            "user_id",
            "created_at",
        ),
    )

    id: Mapped[UUID] = mapped_column(
        primary_key=True, default=uuid4
    )

    user_id: Mapped[UUID | None] = mapped_column(
        ForeignKey("priori.users.id", ondelete="SET NULL"),
        nullable=True,
    )

    event_type: Mapped[str] = mapped_column(
        String(100), nullable=False
    )

    resource_type: Mapped[str | None] = mapped_column(
        String(50)
    )

    resource_id: Mapped[UUID | None] = mapped_column()

    outcome: Mapped[str] = mapped_column(
        String(20), nullable=False
    )

    request_id: Mapped[UUID | None] = mapped_column()

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

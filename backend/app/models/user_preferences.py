from datetime import datetime
from uuid import UUID

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    String,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db_base import Base


class UserPreferences(Base):
    __tablename__ = "user_preferences"

    __table_args__ = (
        CheckConstraint(
            "desktop_density IN ('compact', 'comfortable', 'expanded')",
            name="valid_desktop_density",
        ),
        CheckConstraint(
            "mobile_density IN ('compact', 'comfortable', 'expanded')",
            name="valid_mobile_density",
        ),
        CheckConstraint(
            "briefing_period IN ('today', 'week', 'month', 'all')",
            name="valid_briefing_period",
        ),
    )

    user_id: Mapped[UUID] = mapped_column(
        ForeignKey("priori.users.id", ondelete="CASCADE"),
        primary_key=True,
    )

    desktop_density: Mapped[str] = mapped_column(
        String(20),
        default="compact",
        nullable=False,
    )

    mobile_density: Mapped[str] = mapped_column(
        String(20),
        default="comfortable",
        nullable=False,
    )

    briefing_period: Mapped[str] = mapped_column(
        String(20),
        default="all",
        nullable=False,
    )

    notifications_enabled: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

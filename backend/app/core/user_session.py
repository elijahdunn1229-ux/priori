from contextlib import contextmanager
from uuid import UUID

from sqlalchemy import text

from app.core.database import get_session_factory


@contextmanager
def user_session(user_id: UUID):
    if not isinstance(user_id, UUID):
        raise TypeError("A validated UUID is required.")

    session = get_session_factory()()

    try:
        with session.begin():
            session.execute(
                text(
                    "SELECT set_config("
                    "'priori.user_id', :user_id, true)"
                ),
                {"user_id": str(user_id)},
            )

            yield session

    finally:
        session.close()

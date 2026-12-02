from uuid import uuid4

import pytest
from sqlalchemy import text

from app.core.database import get_engine
from app.core.user_session import user_session


TABLES = {
    "users",
    "connected_accounts",
    "user_preferences",
    "conversations",
    "messages",
    "sync_state",
    "ai_analyses",
    "action_items",
    "draft_responses",
    "audit_events",
}

IDENTITY = text(
    "SELECT current_setting('priori.user_id', true)"
)


def test_database_connection():
    with get_engine().connect() as connection:
        assert connection.execute(
            text("SELECT 1")
        ).scalar_one() == 1


def test_restricted_database_role():
    with get_engine().connect() as connection:
        assert connection.execute(
            text("SELECT current_user")
        ).scalar_one() == "priori_app"


def test_database_role_restrictions():
    with get_engine().connect() as connection:
        result = connection.execute(text("""
            SELECT rolsuper, rolcreatedb,
                   rolcreaterole, rolreplication,
                   rolbypassrls
            FROM pg_roles
            WHERE rolname = current_user
        """)).one()

        assert not any(result)


def test_schema_creation_blocked():
    with get_engine().connect() as connection:
        assert not connection.execute(text("""
            SELECT has_schema_privilege(
                current_user, 'priori', 'CREATE'
            )
        """)).scalar_one()


def test_all_application_tables_exist():
    with get_engine().connect() as connection:
        tables = set(connection.execute(text("""
            SELECT relname
            FROM pg_class
            WHERE relnamespace = 'priori'::regnamespace
            AND relkind = 'r'
        """)).scalars())

        assert TABLES | {"alembic_version"} == tables


@pytest.mark.parametrize("table", sorted(TABLES))
def test_forced_row_level_security(table):
    with get_engine().connect() as connection:
        result = connection.execute(text("""
            SELECT relrowsecurity, relforcerowsecurity
            FROM pg_class
            WHERE relnamespace = 'priori'::regnamespace
            AND relname = :table
        """), {"table": table}).one()

        assert all(result)


@pytest.mark.parametrize("table", sorted(TABLES))
def test_isolation_policy_exists(table):
    with get_engine().connect() as connection:
        result = connection.execute(text("""
            SELECT count(*)
            FROM pg_policies
            WHERE schemaname = 'priori'
            AND tablename = :table
            AND policyname = 'tenant_isolation'
            AND roles = ARRAY['priori_app']::name[]
            AND cmd = 'ALL'
        """), {"table": table}).scalar_one()

        assert result == 1


@pytest.mark.parametrize(
    "table", sorted(TABLES | {"alembic_version"})
)
def test_deletion_blocked(table):
    with get_engine().connect() as connection:
        assert not connection.execute(text("""
            SELECT has_table_privilege(
                current_user, :table, 'DELETE'
            )
        """), {"table": f"priori.{table}"}).scalar_one()


@pytest.mark.parametrize(
    "privilege", ["SELECT", "UPDATE", "DELETE", "TRUNCATE"]
)
def test_audit_protection(privilege):
    with get_engine().connect() as connection:
        assert not connection.execute(text("""
            SELECT has_table_privilege(
                current_user,
                'priori.audit_events',
                :privilege
            )
        """), {"privilege": privilege}).scalar_one()


def test_audit_insertion_allowed():
    with get_engine().connect() as connection:
        assert connection.execute(text("""
            SELECT has_table_privilege(
                current_user,
                'priori.audit_events',
                'INSERT'
            )
        """)).scalar_one()


def test_migration_table_protected():
    with get_engine().connect() as connection:
        for privilege in (
            "SELECT", "INSERT", "UPDATE",
            "DELETE", "TRUNCATE", "TRIGGER"
        ):
            assert not connection.execute(text("""
                SELECT has_table_privilege(
                    current_user,
                    'priori.alembic_version',
                    :privilege
                )
            """), {"privilege": privilege}).scalar_one()


def test_missing_identity_denies_access():
    with get_engine().connect() as connection:
        connection.execute(text("""
            SELECT set_config('priori.user_id', '', true)
        """))

        assert connection.execute(text("""
            SELECT count(*) FROM priori.users
        """)).scalar_one() == 0


def test_transaction_identity():
    user_id = uuid4()

    with user_session(user_id) as session:
        assert session.execute(
            IDENTITY
        ).scalar_one() == str(user_id)


def test_invalid_identity_rejected():
    with pytest.raises(TypeError):
        with user_session("invalid"):
            pass


def test_identity_cleared_after_commit():
    with user_session(uuid4()) as session:
        pid = session.execute(
            text("SELECT pg_backend_pid()")
        ).scalar_one()

    with get_engine().connect() as connection:
        assert connection.execute(
            text("SELECT pg_backend_pid()")
        ).scalar_one() == pid

        assert connection.execute(
            IDENTITY
        ).scalar_one() in (None, "")


def test_identity_cleared_after_rollback():
    class TestRollback(Exception):
        pass

    with pytest.raises(TestRollback):
        with user_session(uuid4()) as session:
            pid = session.execute(
                text("SELECT pg_backend_pid()")
            ).scalar_one()

            raise TestRollback()

    with get_engine().connect() as connection:
        assert connection.execute(
            text("SELECT pg_backend_pid()")
        ).scalar_one() == pid

        assert connection.execute(
            IDENTITY
        ).scalar_one() in (None, "")

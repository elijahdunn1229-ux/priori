from logging.config import fileConfig
from getpass import getpass

from sqlalchemy import create_engine, pool
from sqlalchemy.engine import URL
from alembic import context

from app.core.db_base import Base
import app.models


config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def include_name(name, type_, parent_names):
    if type_ == "schema":
        return name == "priori"

    if type_ == "table":
        return parent_names.get("schema_name") == "priori"

    return True


def run_migrations_offline():
    context.configure(
        url="postgresql+psycopg://",
        target_metadata=target_metadata,
        literal_binds=True,
        include_schemas=True,
        version_table_schema="priori",
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    password = getpass("Migration account password: ")

    if not password:
        raise RuntimeError("Migration password required")

    url = URL.create(
        drivername="postgresql+psycopg",
        username="priori_migrator",
        password=password,
        host="127.0.0.1",
        port=5432,
        database="priori",
    )

    engine = create_engine(
        url,
        poolclass=pool.NullPool,
        hide_parameters=True,
        echo=False,
        connect_args={
            "connect_timeout": 5,
            "options": "-c search_path=public",
        },
    )

    try:
        with engine.connect() as connection:
            context.configure(
                connection=connection,
                target_metadata=target_metadata,
                include_schemas=True,
                include_name=include_name,
                version_table_schema="priori",
                compare_type=True,
                compare_server_default=True,
            )

            with context.begin_transaction():
                context.run_migrations()

    finally:
        engine.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()

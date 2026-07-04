import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base

load_dotenv()

SQLITE_URL = "sqlite:///./learning_companion.db"
ENV_DATABASE_URL = os.getenv("DATABASE_URL", "").strip()


def _build_engine(db_url: str):
    connect_args = {"check_same_thread": False} if db_url.startswith("sqlite") else {}
    return create_engine(db_url, pool_pre_ping=True, connect_args=connect_args)


def _get_working_engine():
    if ENV_DATABASE_URL:
        try:
            test_engine = _build_engine(ENV_DATABASE_URL)
            with test_engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            print("[database] Connected using DATABASE_URL")
            return test_engine
        except Exception as exc:
            print(f"[database] Failed DATABASE_URL, using SQLite instead: {exc}")
    engine = _build_engine(SQLITE_URL)
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    print("[database] Connected using SQLite")
    return engine


engine = _get_working_engine()
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

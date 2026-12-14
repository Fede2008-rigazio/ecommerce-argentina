from collections.abc import Generator
from sqlalchemy.orm import Session

from core.database import SessionLocal


def get_db() -> Generator[Session, None, None]:
    """Provee una sesión de base de datos por request y garantiza su cierre."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

from collections.abc import Generator
from decimal import Decimal
import os

os.environ["TESTING"] = "1"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from core.database import Base
from core.security import crear_token_acceso, generar_password_hash
from dependencies import get_db
from main import app
import models  # noqa: F401
from models.producto import Producto
from models.usuario import Usuario

SQLALCHEMY_TEST_URL = "sqlite://"

test_engine = create_engine(
    SQLALCHEMY_TEST_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine,
)


@pytest.fixture()
def db_session() -> Generator[Session, None, None]:
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=test_engine)


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient, None, None]:
    def override_get_db() -> Generator[Session, None, None]:
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture()
def cliente(db_session: Session) -> dict:
    password = "ClienteTest123!"
    user = Usuario(
        nombre="Cliente Prueba",
        email="cliente.test@correo.com.ar",
        password_hash=generar_password_hash(password),
        rol="customer",
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    token = crear_token_acceso({"sub": str(user.id), "rol": user.rol})
    return {
        "usuario": user,
        "email": user.email,
        "password": password,
        "headers": {"Authorization": f"Bearer {token}"},
    }


@pytest.fixture()
def admin(db_session: Session) -> dict:
    password = "AdminTest123!"
    user = Usuario(
        nombre="Admin Prueba",
        email="admin.test@oudalsur.com.ar",
        password_hash=generar_password_hash(password),
        rol="admin",
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    token = crear_token_acceso({"sub": str(user.id), "rol": user.rol})
    return {
        "usuario": user,
        "email": user.email,
        "password": password,
        "headers": {"Authorization": f"Bearer {token}"},
    }


@pytest.fixture()
def producto(db_session: Session) -> Producto:
    prod = Producto(
        nombre="Lattafa Khamrah EDP 100ml",
        precio_final=Decimal("84900.00"),
        cuotas_cantidad=6,
        cuotas_valor=Decimal("14150.00"),
        garantia_meses=6,
        stock=5,
        imagen_url="/demo/lattafa-khamrah.png",
    )
    db_session.add(prod)
    db_session.commit()
    db_session.refresh(prod)
    return prod

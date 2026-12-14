from datetime import datetime, timezone
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from core.security import generar_password_hash, verificar_password
from models.usuario import Usuario
from schemas.usuario import UsuarioRegistro


def obtener_usuario_por_email(db: Session, email: str) -> Usuario | None:
    email_norm = email.strip().lower()
    return db.execute(select(Usuario).where(Usuario.email == email_norm)).scalar_one_or_none()


def registrar_usuario(db: Session, data: UsuarioRegistro) -> Usuario:
    email_norm = data.email.strip().lower()
    if obtener_usuario_por_email(db, email_norm) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe una cuenta registrada con ese correo electrónico.",
        )

    usuario = Usuario(
        nombre=data.nombre.strip(),
        email=email_norm,
        password_hash=generar_password_hash(data.password),
        rol="customer",
        ultimo_acceso=datetime.now(timezone.utc),
    )
    db.add(usuario)
    db.commit()
    db.refresh(usuario)
    return usuario


def autenticar_usuario(db: Session, email: str, password: str) -> Usuario:
    usuario = obtener_usuario_por_email(db, email)
    if usuario is None or not verificar_password(password, usuario.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Correo electrónico o contraseña incorrectos.",
        )

    usuario.ultimo_acceso = datetime.now(timezone.utc)
    db.commit()
    db.refresh(usuario)
    return usuario


def listar_usuarios(db: Session) -> list[Usuario]:
    stmt = select(Usuario).order_by(Usuario.id.asc())
    return list(db.execute(stmt).scalars().all())


def cambiar_rol_usuario(db: Session, usuario_id: int, nuevo_rol: str) -> Usuario:
    usuario = db.execute(select(Usuario).where(Usuario.id == usuario_id)).scalar_one_or_none()
    if usuario is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Usuario {usuario_id} no encontrado.",
        )
    usuario.rol = nuevo_rol
    db.commit()
    db.refresh(usuario)
    return usuario


def eliminar_usuario(db: Session, usuario_id: int, current_admin_id: int) -> None:
    if usuario_id == current_admin_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No podés eliminar tu propio usuario administrador en sesión.",
        )
    usuario = db.execute(select(Usuario).where(Usuario.id == usuario_id)).scalar_one_or_none()
    if usuario is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Usuario {usuario_id} no encontrado.",
        )
    try:
        db.delete(usuario)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No se puede eliminar este usuario porque tiene pedidos asociados en PostgreSQL.",
        )

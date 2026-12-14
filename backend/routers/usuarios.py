from fastapi import APIRouter, Depends, Response, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from core.security import crear_token_acceso
from dependencies import get_current_user, get_db, require_admin
from models.usuario import Usuario
from schemas.usuario import (
    AuthResponse,
    UsuarioLogin,
    UsuarioOut,
    UsuarioRegistro,
    UsuarioRolUpdate,
)
from services import usuarios as usuario_service

router = APIRouter(prefix="/usuarios", tags=["Usuarios"])
auth_router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/registro", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def registrar_usuario(
    payload: UsuarioRegistro,
    db: Session = Depends(get_db),
) -> AuthResponse:
    usuario = usuario_service.registrar_usuario(db=db, data=payload)
    token = crear_token_acceso({"sub": str(usuario.id), "rol": usuario.rol})
    return AuthResponse(access_token=token, usuario=usuario)


@router.post("/login", response_model=AuthResponse)
def login_usuario(
    payload: UsuarioLogin,
    db: Session = Depends(get_db),
) -> AuthResponse:
    usuario = usuario_service.autenticar_usuario(
        db=db,
        email=payload.email,
        password=payload.password,
    )
    token = crear_token_acceso({"sub": str(usuario.id), "rol": usuario.rol})
    return AuthResponse(access_token=token, usuario=usuario)


@auth_router.post("/login", response_model=AuthResponse)
def login_oauth2_form(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
) -> AuthResponse:
    usuario = usuario_service.autenticar_usuario(
        db=db,
        email=form_data.username,
        password=form_data.password,
    )
    token = crear_token_acceso({"sub": str(usuario.id), "rol": usuario.rol})
    return AuthResponse(access_token=token, usuario=usuario)


@router.get("/me", response_model=UsuarioOut)
def obtener_mi_perfil(
    current_user: Usuario = Depends(get_current_user),
) -> UsuarioOut:
    return current_user


@router.get("", response_model=list[UsuarioOut])
def listar_usuarios(
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_admin),
) -> list[UsuarioOut]:
    return usuario_service.listar_usuarios(db=db)


@router.patch("/{usuario_id}/rol", response_model=UsuarioOut)
def actualizar_rol_usuario(
    usuario_id: int,
    payload: UsuarioRolUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_admin),
) -> UsuarioOut:
    return usuario_service.cambiar_rol_usuario(
        db=db,
        usuario_id=usuario_id,
        nuevo_rol=payload.rol,
    )


@router.delete("/{usuario_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_usuario(
    usuario_id: int,
    db: Session = Depends(get_db),
    admin_actual: Usuario = Depends(require_admin),
) -> Response:
    usuario_service.eliminar_usuario(
        db=db,
        usuario_id=usuario_id,
        current_admin_id=admin_actual.id,
    )
    return Response(status_code=status.HTTP_204_NO_CONTENT)

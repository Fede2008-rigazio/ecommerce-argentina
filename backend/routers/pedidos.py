from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from dependencies import get_current_user, get_db, require_admin
from models.usuario import Usuario
from schemas.pedido import (
    ArrepentimientoOut,
    ArrepentimientoPublicoCreate,
    ArrepentimientoRequest,
    PedidoCreate,
    PedidoEstadoUpdate,
    PedidoOut,
)
from services import pedidos as pedido_service

router = APIRouter(prefix="/pedidos", tags=["Pedidos"])
arrepentimiento_router = APIRouter(tags=["Arrepentimiento"])


@router.post("", response_model=PedidoOut, status_code=status.HTTP_201_CREATED)
def crear_pedido(
    payload: PedidoCreate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
) -> PedidoOut:
    return pedido_service.crear_pedido(db=db, usuario=current_user, data=payload)


@router.get("/mios", response_model=list[PedidoOut])
def listar_mis_pedidos(
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
) -> list[PedidoOut]:
    return pedido_service.listar_pedidos_usuario(db=db, usuario_id=current_user.id)


@router.get("", response_model=list[PedidoOut])
def listar_todos_los_pedidos(
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_admin),
) -> list[PedidoOut]:
    return pedido_service.listar_todos_los_pedidos(db=db)


@router.patch("/{pedido_id}/estado", response_model=PedidoOut)
def cambiar_estado_pedido(
    pedido_id: int,
    payload: PedidoEstadoUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_admin),
) -> PedidoOut:
    return pedido_service.actualizar_estado_pedido(
        db=db,
        pedido_id=pedido_id,
        nuevo_estado=payload.estado,
    )


@arrepentimiento_router.post(
    "/arrepentimiento",
    response_model=ArrepentimientoOut,
    status_code=status.HTTP_201_CREATED,
)
def registrar_arrepentimiento_publico(
    payload: ArrepentimientoPublicoCreate,
    db: Session = Depends(get_db),
) -> ArrepentimientoOut:
    return pedido_service.registrar_arrepentimiento_publico(
        db=db,
        pedido_id=payload.pedido_id,
        email=payload.email,
    )


@router.post(
    "/{pedido_id}/arrepentimiento",
    response_model=ArrepentimientoOut,
    status_code=status.HTTP_201_CREATED,
)
def solicitar_arrepentimiento(
    pedido_id: int,
    payload: ArrepentimientoRequest,
    db: Session = Depends(get_db),
) -> ArrepentimientoOut:
    return pedido_service.registrar_arrepentimiento_publico(
        db=db,
        pedido_id=pedido_id,
        email=payload.email,
    )

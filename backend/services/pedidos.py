from decimal import Decimal
import secrets
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from models.item_pedido import ItemPedido
from models.pedido import Pedido
from models.producto import Producto
from models.usuario import Usuario
from schemas.pedido import (
    ArrepentimientoOut,
    ItemPedidoOut,
    PedidoCreate,
    PedidoOut,
    PedidoUsuarioResumen,
)


def serializar_pedido(pedido: Pedido) -> PedidoOut:
    items_out = []
    for item in pedido.items:
        precio = float(item.precio_unitario)
        items_out.append(
            ItemPedidoOut(
                id=item.id,
                producto_id=item.producto_id,
                nombre=item.producto.nombre if item.producto else f"Producto #{item.producto_id}",
                imagen_url=item.producto.imagen_url if item.producto else None,
                cantidad=item.cantidad,
                precio_unitario=precio,
                subtotal=round(precio * item.cantidad, 2),
            )
        )

    return PedidoOut(
        id=pedido.id,
        estado=pedido.estado,
        total=float(pedido.total),
        fecha=pedido.fecha,
        direccion_entrega=pedido.direccion_entrega,
        usuario=PedidoUsuarioResumen(
            id=pedido.usuario.id,
            nombre=pedido.usuario.nombre,
            email=pedido.usuario.email,
            rol=pedido.usuario.rol,
        ),
        items=items_out,
    )


def _cargar_pedido_completo(db: Session, pedido_id: int) -> Pedido | None:
    stmt = (
        select(Pedido)
        .where(Pedido.id == pedido_id)
        .options(
            selectinload(Pedido.usuario),
            selectinload(Pedido.items).selectinload(ItemPedido.producto),
        )
    )
    return db.execute(stmt).scalar_one_or_none()


def crear_pedido(db: Session, usuario: Usuario, data: PedidoCreate) -> PedidoOut:
    """Crea un pedido, inserta sus ítems y descuenta stock de forma atómica."""
    total_acumulado = Decimal("0.00")
    items_a_insertar: list[dict] = []

    try:
        for item_in in data.items:
            producto = db.execute(
                select(Producto).where(Producto.id == item_in.producto_id)
            ).scalar_one_or_none()

            if producto is None:
                db.rollback()
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"El producto #{item_in.producto_id} no existe.",
                )

            if producto.stock < item_in.cantidad:
                db.rollback()
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Stock insuficiente para '{producto.nombre}' (disponible: {producto.stock}).",
                )

            producto.stock -= item_in.cantidad
            subtotal = Decimal(producto.precio_final) * item_in.cantidad
            total_acumulado += subtotal
            items_a_insertar.append(
                {
                    "producto_id": producto.id,
                    "cantidad": item_in.cantidad,
                    "precio_unitario": Decimal(producto.precio_final),
                }
            )

        pedido = Pedido(
            usuario_id=usuario.id,
            estado="Pendiente",
            total=total_acumulado,
            direccion_entrega=data.direccion_entrega.strip() if data.direccion_entrega else None,
        )
        db.add(pedido)
        db.flush()

        for detalle in items_a_insertar:
            db.add(
                ItemPedido(
                    pedido_id=pedido.id,
                    producto_id=detalle["producto_id"],
                    cantidad=detalle["cantidad"],
                    precio_unitario=detalle["precio_unitario"],
                )
            )

        db.commit()
    except HTTPException:
        raise
    except Exception:
        db.rollback()
        raise

    recargado = _cargar_pedido_completo(db, pedido.id)
    assert recargado is not None
    return serializar_pedido(recargado)


def listar_pedidos_usuario(db: Session, usuario_id: int) -> list[PedidoOut]:
    stmt = (
        select(Pedido)
        .where(Pedido.usuario_id == usuario_id)
        .options(
            selectinload(Pedido.usuario),
            selectinload(Pedido.items).selectinload(ItemPedido.producto),
        )
        .order_by(Pedido.id.desc())
    )
    pedidos = db.execute(stmt).scalars().all()
    return [serializar_pedido(p) for p in pedidos]


def listar_todos_los_pedidos(db: Session) -> list[PedidoOut]:
    stmt = (
        select(Pedido)
        .options(
            selectinload(Pedido.usuario),
            selectinload(Pedido.items).selectinload(ItemPedido.producto),
        )
        .order_by(Pedido.id.desc())
    )
    pedidos = db.execute(stmt).scalars().all()
    return [serializar_pedido(p) for p in pedidos]


def actualizar_estado_pedido(db: Session, pedido_id: int, nuevo_estado: str) -> PedidoOut:
    pedido = _cargar_pedido_completo(db, pedido_id)
    if pedido is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Pedido #{pedido_id} no encontrado.",
        )

    pedido.estado = nuevo_estado.strip()
    db.commit()
    recargado = _cargar_pedido_completo(db, pedido_id)
    assert recargado is not None
    return serializar_pedido(recargado)


def registrar_arrepentimiento_publico(
    db: Session,
    pedido_id: int,
    email: str,
) -> ArrepentimientoOut:
    """Registra arrepentimiento (Res. 424/2020) sin revelar si el pedido existe."""
    codigo = f"ARR-{secrets.token_hex(4).upper()}"
    pedido = _cargar_pedido_completo(db, pedido_id)

    if (
        pedido is not None
        and pedido.usuario.email.lower() == email.strip().lower()
    ):
        if pedido.estado.strip().lower() == "entregado":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No se puede cancelar un pedido que ya fue entregado.",
            )
        for item in pedido.items:
            if item.producto is not None:
                item.producto.stock += item.cantidad
        db.delete(pedido)
        db.commit()

    return ArrepentimientoOut(
        codigo=codigo,
        mensaje=(
            f"Solicitud registrada con código {codigo}. "
            "Si los datos corresponden a una compra vigente, se procesará la revocación dentro de las 24 horas hábiles."
        ),
    )

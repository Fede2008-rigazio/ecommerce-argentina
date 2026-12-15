from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from models.item_pedido import ItemPedido
from models.producto import Producto
from schemas.producto import ProductoCreate, ProductoUpdate


def listar_productos(
    db: Session,
    skip: int = 0,
    limit: int = 10,
    nombre: str | None = None,
    precio_max: float | None = None,
) -> tuple[list[Producto], int]:
    """Obtiene productos desde PostgreSQL aplicando filtros y paginación."""
    filtros = []

    if nombre and nombre.strip():
        filtros.append(Producto.nombre.ilike(f"%{nombre.strip()}%"))

    if precio_max is not None:
        filtros.append(Producto.precio_final <= precio_max)

    count_stmt = select(func.count()).select_from(Producto)
    items_stmt = select(Producto).order_by(Producto.id.asc())

    for filtro in filtros:
        count_stmt = count_stmt.where(filtro)
        items_stmt = items_stmt.where(filtro)

    total = db.execute(count_stmt).scalar_one()
    items = list(db.execute(items_stmt.offset(skip).limit(limit)).scalars().all())
    return items, total


def obtener_producto(db: Session, producto_id: int) -> Producto | None:
    """Busca un producto por su ID en PostgreSQL."""
    stmt = select(Producto).where(Producto.id == producto_id)
    return db.execute(stmt).scalar_one_or_none()


def crear_producto(db: Session, data: ProductoCreate) -> Producto:
    """Inserta un nuevo producto en PostgreSQL."""
    producto = Producto(**data.model_dump())
    db.add(producto)
    db.commit()
    db.refresh(producto)
    return producto


def actualizar_producto(
    db: Session,
    producto_id: int,
    data: ProductoUpdate,
) -> Producto | None:
    """Actualiza los campos enviados de un producto existente."""
    producto = obtener_producto(db, producto_id)
    if producto is None:
        return None

    cambios = data.model_dump(exclude_unset=True)
    for campo, valor in cambios.items():
        setattr(producto, campo, valor)

    db.commit()
    db.refresh(producto)
    return producto


def eliminar_producto(db: Session, producto_id: int) -> bool:
    """Elimina un producto de PostgreSQL junto con sus referencias en items_pedido."""
    producto = obtener_producto(db, producto_id)
    if producto is None:
        return False

    db.execute(delete(ItemPedido).where(ItemPedido.producto_id == producto_id))
    db.delete(producto)
    db.commit()
    return True

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from dependencies import get_db
from schemas.producto import (
    ProductoCreate,
    ProductoOut,
    ProductoPaginadoOut,
    ProductoUpdate,
)
from services import productos as producto_service

router = APIRouter(prefix="/productos", tags=["Productos"])


@router.get("", response_model=ProductoPaginadoOut)
def listar_productos(
    skip: int = Query(0, ge=0, description="Cantidad de registros a omitir"),
    limit: int = Query(10, ge=1, le=100, description="Cantidad máxima de productos a devolver"),
    nombre: str | None = Query(None, description="Filtro parcial por nombre de perfume"),
    precio_max: float | None = Query(None, gt=0, description="Precio final máximo en ARS"),
    db: Session = Depends(get_db),
) -> ProductoPaginadoOut:
    items, total = producto_service.listar_productos(
        db=db,
        skip=skip,
        limit=limit,
        nombre=nombre,
        precio_max=precio_max,
    )
    return ProductoPaginadoOut(items=items, total=total, skip=skip, limit=limit)


@router.get("/{producto_id}", response_model=ProductoOut)
def obtener_producto(
    producto_id: int,
    db: Session = Depends(get_db),
) -> ProductoOut:
    producto = producto_service.obtener_producto(db=db, producto_id=producto_id)
    if producto is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Producto con id {producto_id} no encontrado.",
        )
    return producto


@router.post("", response_model=ProductoOut, status_code=status.HTTP_201_CREATED)
def crear_producto(
    payload: ProductoCreate,
    db: Session = Depends(get_db),
) -> ProductoOut:
    return producto_service.crear_producto(db=db, data=payload)


@router.put("/{producto_id}", response_model=ProductoOut)
def actualizar_producto(
    producto_id: int,
    payload: ProductoUpdate,
    db: Session = Depends(get_db),
) -> ProductoOut:
    producto = producto_service.actualizar_producto(
        db=db,
        producto_id=producto_id,
        data=payload,
    )
    if producto is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Producto con id {producto_id} no encontrado.",
        )
    return producto


@router.delete("/{producto_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_producto(
    producto_id: int,
    db: Session = Depends(get_db),
) -> Response:
    eliminado = producto_service.eliminar_producto(db=db, producto_id=producto_id)
    if not eliminado:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Producto con id {producto_id} no encontrado.",
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)

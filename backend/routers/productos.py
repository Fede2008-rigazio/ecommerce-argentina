from pathlib import Path
import secrets
from fastapi import APIRouter, Depends, File, HTTPException, Query, Response, UploadFile, status
from sqlalchemy.orm import Session

from dependencies import get_db, require_admin
from models.usuario import Usuario
from schemas.producto import (
    ProductoCreate,
    ProductoOut,
    ProductoPaginadoOut,
    ProductoUpdate,
)
from services import productos as producto_service

router = APIRouter(prefix="/productos", tags=["Productos"])

UPLOADS_PRODUCTOS_DIR = Path(__file__).resolve().parents[1] / "uploads" / "productos"


def _detectar_extension_imagen(contenido: bytes) -> str | None:
    """Valida firma binaria (magic bytes) real para PNG, JPEG o WebP."""
    if contenido.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if contenido.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if len(contenido) >= 12 and contenido[:4] == b"RIFF" and contenido[8:12] == b"WEBP":
        return ".webp"
    return None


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
    _: Usuario = Depends(require_admin),
) -> ProductoOut:
    return producto_service.crear_producto(db=db, data=payload)


@router.put("/{producto_id}", response_model=ProductoOut)
def actualizar_producto(
    producto_id: int,
    payload: ProductoUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_admin),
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


@router.post("/{producto_id}/imagen", response_model=ProductoOut)
async def subir_imagen_producto(
    producto_id: int,
    archivo: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_admin),
) -> ProductoOut:
    producto = producto_service.obtener_producto(db=db, producto_id=producto_id)
    if producto is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Producto con id {producto_id} no encontrado.",
        )

    contenido = await archivo.read()
    extension = _detectar_extension_imagen(contenido)
    if extension is None:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Formato no soportado. El archivo debe ser una imagen PNG, JPEG o WebP real.",
        )

    UPLOADS_PRODUCTOS_DIR.mkdir(parents=True, exist_ok=True)
    nombre_archivo = f"producto_{producto_id}_{secrets.token_hex(6)}{extension}"
    destino = UPLOADS_PRODUCTOS_DIR / nombre_archivo
    destino.write_bytes(contenido)

    producto.imagen_url = f"/static/productos/{nombre_archivo}"
    db.commit()
    db.refresh(producto)
    return producto


@router.delete("/{producto_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_producto(
    producto_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_admin),
) -> Response:
    eliminado = producto_service.eliminar_producto(db=db, producto_id=producto_id)
    if not eliminado:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Producto con id {producto_id} no encontrado.",
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)

from pydantic import BaseModel, ConfigDict, Field


class ProductoBase(BaseModel):
    """Atributos comunes de un perfume árabe (Ley 24.240)."""

    nombre: str = Field(..., min_length=2, max_length=200)
    precio_final: float = Field(..., gt=0)
    cuotas_cantidad: int = Field(..., ge=1, le=24)
    cuotas_valor: float = Field(..., gt=0)
    garantia_meses: int = Field(..., ge=0, le=60)
    stock: int = Field(..., ge=0)
    imagen_url: str | None = Field(None, max_length=500)


class ProductoCreate(ProductoBase):
    """Esquema de entrada para crear un producto en PostgreSQL."""
    pass


class ProductoUpdate(BaseModel):
    """Esquema de entrada para actualizar parcialmente o por completo un producto."""

    nombre: str | None = Field(None, min_length=2, max_length=200)
    precio_final: float | None = Field(None, gt=0)
    cuotas_cantidad: int | None = Field(None, ge=1, le=24)
    cuotas_valor: float | None = Field(None, gt=0)
    garantia_meses: int | None = Field(None, ge=0, le=60)
    stock: int | None = Field(None, ge=0)
    imagen_url: str | None = Field(None, max_length=500)


class ProductoOut(ProductoBase):
    """Esquema de salida serializado desde el ORM."""

    id: int

    model_config = ConfigDict(from_attributes=True)


class ProductoPaginadoOut(BaseModel):
    """Respuesta paginada para el catálogo de productos."""

    items: list[ProductoOut]
    total: int
    skip: int
    limit: int

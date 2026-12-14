from datetime import datetime
from pydantic import BaseModel, EmailStr, Field


class ItemPedidoCreate(BaseModel):
    producto_id: int = Field(..., gt=0)
    cantidad: int = Field(..., ge=1, le=100)


class PedidoCreate(BaseModel):
    items: list[ItemPedidoCreate] = Field(..., min_length=1)
    direccion_entrega: str | None = Field(None, max_length=300)


class PedidoEstadoUpdate(BaseModel):
    estado: str = Field(..., min_length=2, max_length=40)


class ArrepentimientoRequest(BaseModel):
    email: EmailStr
    motivo: str | None = Field(None, max_length=500)


class ArrepentimientoPublicoCreate(BaseModel):
    pedido_id: int = Field(..., gt=0)
    email: EmailStr
    motivo: str | None = Field(None, max_length=500)


class ArrepentimientoOut(BaseModel):
    codigo: str
    mensaje: str


class ItemPedidoOut(BaseModel):
    id: int
    producto_id: int
    nombre: str
    imagen_url: str | None = None
    cantidad: int
    precio_unitario: float
    subtotal: float


class PedidoUsuarioResumen(BaseModel):
    id: int
    nombre: str
    email: str
    rol: str


class PedidoOut(BaseModel):
    id: int
    estado: str
    total: float
    fecha: datetime
    direccion_entrega: str | None = None
    usuario: PedidoUsuarioResumen
    items: list[ItemPedidoOut]

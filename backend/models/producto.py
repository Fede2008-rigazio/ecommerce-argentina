from decimal import Decimal
from sqlalchemy import Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from core.database import Base


class Producto(Base):
    """Modelo de perfume árabe con información comercial exigida por Ley 24.240."""

    __tablename__ = "productos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    nombre: Mapped[str] = mapped_column(String(200), index=True, nullable=False)
    precio_final: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    cuotas_cantidad: Mapped[int] = mapped_column(Integer, nullable=False, default=6, server_default="6")
    cuotas_valor: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    garantia_meses: Mapped[int] = mapped_column(Integer, nullable=False, default=6, server_default="6")
    stock: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    imagen_url: Mapped[str | None] = mapped_column(String(500), nullable=True)

    items_pedido: Mapped[list["ItemPedido"]] = relationship("ItemPedido", back_populates="producto")

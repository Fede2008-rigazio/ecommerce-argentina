from datetime import datetime
from decimal import Decimal
from sqlalchemy import DateTime, ForeignKey, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from core.database import Base


class Pedido(Base):
    """Modelo de pedido/compra persistido en PostgreSQL."""

    __tablename__ = "pedidos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey("usuarios.id", ondelete="RESTRICT"), index=True, nullable=False)
    estado: Mapped[str] = mapped_column(String(40), nullable=False, default="Pendiente", server_default="Pendiente")
    total: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    fecha: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now())
    direccion_entrega: Mapped[str | None] = mapped_column(String(300), nullable=True)

    usuario: Mapped["Usuario"] = relationship("Usuario", back_populates="pedidos")
    items: Mapped[list["ItemPedido"]] = relationship("ItemPedido", back_populates="pedido", cascade="all, delete-orphan")

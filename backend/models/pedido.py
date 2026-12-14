from decimal import Decimal
from sqlalchemy import ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from core.database import Base


class Pedido(Base):
    """Modelo de pedido realizado por un usuario."""

    __tablename__ = "pedidos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey("usuarios.id", ondelete="RESTRICT"), index=True, nullable=False)
    estado: Mapped[str] = mapped_column(String(40), nullable=False, default="pendiente", server_default="pendiente")
    total: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)

    usuario: Mapped["Usuario"] = relationship("Usuario", back_populates="pedidos")
    items: Mapped[list["ItemPedido"]] = relationship("ItemPedido", back_populates="pedido", cascade="all, delete-orphan")

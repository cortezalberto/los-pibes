"""Pedido models — order, line items, and state history."""

from datetime import datetime
from typing import Optional

import sqlalchemy as sa
from sqlmodel import Field, Relationship, SQLModel


class Pedido(SQLModel, table=True):
    """Customer order with address snapshot and payment method."""

    __tablename__ = "pedido"

    id: Optional[int] = Field(default=None, primary_key=True)
    usuario_id: int = Field(foreign_key="usuario.id", nullable=False, index=True)
    estado_codigo: str = Field(
        default="PENDIENTE",
        foreign_key="estado_pedido.codigo",
        max_length=20,
        nullable=False,
    )
    forma_pago_codigo: str = Field(
        foreign_key="forma_pago.codigo", max_length=20, nullable=False
    )
    direccion_id: Optional[int] = Field(
        default=None, foreign_key="direccion_entrega.id"
    )
    costo_envio: float = Field(
        default=0, sa_column=sa.Column(sa.Numeric(10, 2), nullable=False, default=0)
    )
    total: float = Field(sa_column=sa.Column(sa.Numeric(10, 2), nullable=False))
    direccion_snapshot: Optional[dict] = Field(
        default=None, sa_column=sa.Column(sa.JSON, nullable=True)
    )
    notas: Optional[str] = Field(
        default=None, sa_column=sa.Column(sa.Text, nullable=True)
    )
    creado_en: datetime = Field(default_factory=datetime.utcnow)
    actualizado_en: datetime = Field(default_factory=datetime.utcnow)

    # Relationships for eager loading
    detalles: list["DetallePedido"] = Relationship(back_populates="pedido")
    historial: list["HistorialEstadoPedido"] = Relationship(back_populates="pedido")


class DetallePedido(SQLModel, table=True):
    """Order line item with price/name snapshot at time of purchase."""

    __tablename__ = "detalle_pedido"

    id: Optional[int] = Field(default=None, primary_key=True)
    pedido_id: int = Field(foreign_key="pedido.id", nullable=False, index=True)
    producto_id: int = Field(foreign_key="producto.id", nullable=False)
    nombre_snapshot: str = Field(max_length=200, nullable=False)
    precio_snapshot: float = Field(
        sa_column=sa.Column(sa.Numeric(10, 2), nullable=False)
    )
    cantidad: int = Field(nullable=False)
    subtotal: float = Field(sa_column=sa.Column(sa.Numeric(10, 2), nullable=False))
    personalizacion: Optional[dict] = Field(
        default=None, sa_column=sa.Column(sa.JSON, nullable=True)
    )
    creado_en: datetime = Field(default_factory=datetime.utcnow)

    # Relationship
    pedido: Optional["Pedido"] = Relationship(back_populates="detalles")


class HistorialEstadoPedido(SQLModel, table=True):
    """Audit log for order state transitions."""

    __tablename__ = "historial_estado_pedido"

    id: Optional[int] = Field(default=None, primary_key=True)
    pedido_id: int = Field(foreign_key="pedido.id", nullable=False, index=True)
    estado_codigo: str = Field(
        foreign_key="estado_pedido.codigo", max_length=20, nullable=False
    )
    usuario_id: int = Field(foreign_key="usuario.id", nullable=False)
    comentario: Optional[str] = Field(
        default=None, sa_column=sa.Column(sa.Text, nullable=True)
    )
    creado_en: datetime = Field(default_factory=datetime.utcnow)

    # Relationship
    pedido: Optional["Pedido"] = Relationship(back_populates="historial")

"""Pago model — payment records linked to orders."""

from datetime import datetime
from typing import Optional

import sqlalchemy as sa
from sqlmodel import Field, SQLModel


class Pago(SQLModel, table=True):
    """Payment record tied to a Pedido, tracking MercadoPago status."""

    __tablename__ = "pago"

    id: Optional[int] = Field(default=None, primary_key=True)
    pedido_id: int = Field(foreign_key="pedido.id", nullable=False, index=True)
    monto: float = Field(sa_column=sa.Column(sa.Numeric(10, 2), nullable=False))
    mp_payment_id: Optional[int] = Field(
        default=None, sa_column=sa.Column(sa.BigInteger, nullable=True)
    )
    mp_status: str = Field(default="pending", max_length=30)
    external_reference: str = Field(max_length=100, index=True)
    idempotency_key: str = Field(max_length=36, sa_column=sa.Column(sa.String(36), unique=True, nullable=False))
    creado_en: datetime = Field(default_factory=datetime.utcnow)
    actualizado_en: datetime = Field(default_factory=datetime.utcnow)

"""Models for the admin module — system configuration."""

from datetime import datetime
from typing import Optional

import sqlalchemy as sa
from sqlmodel import Field, SQLModel


class Configuracion(SQLModel, table=True):
    """System configuration key-value store."""

    __tablename__ = "configuracion"

    id: Optional[int] = Field(default=None, primary_key=True)
    clave: str = Field(max_length=100, unique=True)
    valor: str = Field(sa_column=sa.Column(sa.Text, nullable=False))
    descripcion: Optional[str] = Field(
        default=None, sa_column=sa.Column(sa.Text, nullable=True)
    )
    actualizado_en: datetime = Field(default_factory=datetime.utcnow)

"""DireccionEntrega model — delivery addresses with ownership and soft delete."""

from datetime import datetime
from typing import Optional

import sqlalchemy as sa
from sqlmodel import Field, SQLModel


class DireccionEntrega(SQLModel, table=True):
    """User delivery address with default flag and soft delete."""

    __tablename__ = "direccion_entrega"

    id: Optional[int] = Field(default=None, primary_key=True)
    usuario_id: int = Field(foreign_key="usuario.id", index=True)
    alias: Optional[str] = Field(default=None, max_length=50)
    calle: str = Field(max_length=200)
    numero: Optional[str] = Field(default=None, max_length=20)
    piso: Optional[str] = Field(default=None, max_length=10)
    departamento: Optional[str] = Field(default=None, max_length=10)
    ciudad: str = Field(max_length=100)
    codigo_postal: str = Field(max_length=10)
    referencia: Optional[str] = Field(
        default=None, sa_column=sa.Column(sa.Text, nullable=True)
    )
    es_predeterminada: bool = Field(default=False)
    creado_en: datetime = Field(default_factory=datetime.utcnow)
    actualizado_en: datetime = Field(default_factory=datetime.utcnow)
    eliminado_en: Optional[datetime] = Field(default=None)

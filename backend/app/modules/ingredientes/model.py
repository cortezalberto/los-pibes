"""Ingrediente model — allergen-aware ingredient catalog with soft delete."""

from datetime import datetime
from typing import Optional

import sqlalchemy as sa
from sqlmodel import Field, SQLModel


class Ingrediente(SQLModel, table=True):
    """Ingredient with allergen flag and soft delete."""

    __tablename__ = "ingrediente"

    id: Optional[int] = Field(default=None, primary_key=True)
    nombre: str = Field(max_length=100, unique=True)
    descripcion: Optional[str] = Field(default=None, sa_column=sa.Column(sa.Text, nullable=True))
    es_alergeno: bool = Field(default=False)
    creado_en: datetime = Field(default_factory=datetime.utcnow)
    actualizado_en: datetime = Field(default_factory=datetime.utcnow)
    eliminado_en: Optional[datetime] = Field(default=None)

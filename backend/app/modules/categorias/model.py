"""Categoria model — self-referential tree with soft delete."""

from datetime import datetime
from typing import Optional

import sqlalchemy as sa
from sqlmodel import Field, Relationship, SQLModel


class Categoria(SQLModel, table=True):
    """Product category with optional parent for tree structure."""

    __tablename__ = "categoria"

    id: Optional[int] = Field(default=None, primary_key=True)
    nombre: str = Field(max_length=100)
    descripcion: Optional[str] = Field(default=None, sa_column=sa.Column(sa.Text, nullable=True))
    imagen: Optional[str] = Field(default=None, max_length=500)
    padre_id: Optional[int] = Field(default=None, foreign_key="categoria.id")
    creado_en: datetime = Field(default_factory=datetime.utcnow)
    actualizado_en: datetime = Field(default_factory=datetime.utcnow)
    eliminado_en: Optional[datetime] = Field(default=None)

    # Self-referential relationship
    children: list["Categoria"] = Relationship(
        sa_relationship_kwargs={
            "foreign_keys": "Categoria.padre_id",
            "lazy": "noload",
        },
    )

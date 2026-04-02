"""Producto models — product with M2M pivots for categories and ingredients."""

from datetime import datetime
from typing import Optional

import sqlalchemy as sa
from sqlmodel import Field, SQLModel


class Producto(SQLModel, table=True):
    """Product with stock, pricing, and soft delete."""

    __tablename__ = "producto"

    id: Optional[int] = Field(default=None, primary_key=True)
    nombre: str = Field(max_length=200)
    descripcion: Optional[str] = Field(default=None, sa_column=sa.Column(sa.Text, nullable=True))
    imagen: Optional[str] = Field(default=None, max_length=500)
    precio_base: float = Field(sa_column=sa.Column(sa.Numeric(10, 2), nullable=False))
    stock_cantidad: int = Field(default=0)
    disponible: bool = Field(default=True)
    creado_en: datetime = Field(default_factory=datetime.utcnow)
    actualizado_en: datetime = Field(default_factory=datetime.utcnow)
    eliminado_en: Optional[datetime] = Field(default=None)


class ProductoCategoria(SQLModel, table=True):
    """M2M pivot: producto <-> categoria."""

    __tablename__ = "producto_categoria"

    producto_id: int = Field(foreign_key="producto.id", primary_key=True)
    categoria_id: int = Field(foreign_key="categoria.id", primary_key=True)


class ProductoIngrediente(SQLModel, table=True):
    """M2M pivot: producto <-> ingrediente with removability flag."""

    __tablename__ = "producto_ingrediente"

    producto_id: int = Field(foreign_key="producto.id", primary_key=True)
    ingrediente_id: int = Field(foreign_key="ingrediente.id", primary_key=True)
    es_removible: bool = Field(default=True)

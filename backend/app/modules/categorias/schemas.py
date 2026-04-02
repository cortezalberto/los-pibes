"""Pydantic schemas for categorias endpoints."""

from __future__ import annotations

from pydantic import BaseModel, field_validator


class CategoriaCreate(BaseModel):
    """Request body to create a category."""

    nombre: str
    descripcion: str | None = None
    imagen: str | None = None
    padre_id: int | None = None

    @field_validator("nombre")
    @classmethod
    def validate_nombre(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Must be at least 2 characters")
        if len(v) > 100:
            raise ValueError("Must be at most 100 characters")
        return v


class CategoriaUpdate(BaseModel):
    """Request body to update a category (partial)."""

    nombre: str | None = None
    descripcion: str | None = None
    imagen: str | None = None
    padre_id: int | None = None

    @field_validator("nombre")
    @classmethod
    def validate_nombre(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Must be at least 2 characters")
        if len(v) > 100:
            raise ValueError("Must be at most 100 characters")
        return v


class CategoriaResponse(BaseModel):
    """Category response with nested children."""

    id: int
    nombre: str
    descripcion: str | None = None
    imagen: str | None = None
    padre_id: int | None = None
    children: list[CategoriaResponse] = []

    model_config = {"from_attributes": True}

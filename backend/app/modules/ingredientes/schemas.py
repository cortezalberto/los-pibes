"""Pydantic schemas for ingredientes endpoints."""

from pydantic import BaseModel, field_validator


class IngredienteCreate(BaseModel):
    """Request body to create an ingredient."""

    nombre: str
    descripcion: str | None = None
    es_alergeno: bool = False

    @field_validator("nombre")
    @classmethod
    def validate_nombre(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Must be at least 2 characters")
        if len(v) > 100:
            raise ValueError("Must be at most 100 characters")
        return v


class IngredienteUpdate(BaseModel):
    """Request body to update an ingredient (partial)."""

    nombre: str | None = None
    descripcion: str | None = None
    es_alergeno: bool | None = None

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


class IngredienteResponse(BaseModel):
    """Ingredient response."""

    id: int
    nombre: str
    descripcion: str | None = None
    es_alergeno: bool

    model_config = {"from_attributes": True}

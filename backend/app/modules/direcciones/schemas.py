"""Pydantic schemas for direcciones endpoints."""

from datetime import datetime

from pydantic import BaseModel, field_validator


class DireccionCreate(BaseModel):
    """Request body to create a delivery address."""

    alias: str | None = None
    calle: str
    numero: str | None = None
    piso: str | None = None
    departamento: str | None = None
    ciudad: str
    codigo_postal: str
    referencia: str | None = None
    es_predeterminada: bool = False

    @field_validator("calle")
    @classmethod
    def validate_calle(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 3:
            raise ValueError("Must be at least 3 characters")
        if len(v) > 200:
            raise ValueError("Must be at most 200 characters")
        return v

    @field_validator("ciudad")
    @classmethod
    def validate_ciudad(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Must be at least 2 characters")
        if len(v) > 100:
            raise ValueError("Must be at most 100 characters")
        return v

    @field_validator("codigo_postal")
    @classmethod
    def validate_codigo_postal(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 1:
            raise ValueError("Must not be empty")
        if len(v) > 10:
            raise ValueError("Must be at most 10 characters")
        return v


class DireccionUpdate(BaseModel):
    """Request body to update a delivery address (partial)."""

    alias: str | None = None
    calle: str | None = None
    numero: str | None = None
    piso: str | None = None
    departamento: str | None = None
    ciudad: str | None = None
    codigo_postal: str | None = None
    referencia: str | None = None
    es_predeterminada: bool | None = None

    @field_validator("calle")
    @classmethod
    def validate_calle(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) < 3:
            raise ValueError("Must be at least 3 characters")
        if len(v) > 200:
            raise ValueError("Must be at most 200 characters")
        return v

    @field_validator("ciudad")
    @classmethod
    def validate_ciudad(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Must be at least 2 characters")
        if len(v) > 100:
            raise ValueError("Must be at most 100 characters")
        return v

    @field_validator("codigo_postal")
    @classmethod
    def validate_codigo_postal(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) < 1:
            raise ValueError("Must not be empty")
        if len(v) > 10:
            raise ValueError("Must be at most 10 characters")
        return v


class DireccionResponse(BaseModel):
    """Delivery address response."""

    id: int
    usuario_id: int
    alias: str | None = None
    calle: str
    numero: str | None = None
    piso: str | None = None
    departamento: str | None = None
    ciudad: str
    codigo_postal: str
    referencia: str | None = None
    es_predeterminada: bool
    creado_en: datetime
    actualizado_en: datetime

    model_config = {"from_attributes": True}

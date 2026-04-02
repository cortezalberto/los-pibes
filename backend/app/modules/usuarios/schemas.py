"""Pydantic schemas for user profile endpoints."""

from pydantic import BaseModel, field_validator


class PerfilResponse(BaseModel):
    """User profile response."""

    id: int
    nombre: str
    apellido: str
    email: str
    telefono: str | None = None
    roles: list[str]

    model_config = {"from_attributes": True}


class PerfilUpdate(BaseModel):
    """Request body to update user profile (partial)."""

    nombre: str | None = None
    apellido: str | None = None
    telefono: str | None = None

    @field_validator("nombre", "apellido")
    @classmethod
    def validate_name_length(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Must be at least 2 characters")
        if len(v) > 80:
            raise ValueError("Must be at most 80 characters")
        return v

    @field_validator("telefono")
    @classmethod
    def validate_telefono(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) > 30:
            raise ValueError("Must be at most 30 characters")
        return v


class CambioPasswordRequest(BaseModel):
    """Request body to change password."""

    current_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v

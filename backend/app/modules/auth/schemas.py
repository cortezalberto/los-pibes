"""Pydantic schemas for auth endpoints."""

from pydantic import BaseModel, EmailStr, field_validator


class RegisterRequest(BaseModel):
    """Registration request body."""

    nombre: str
    apellido: str
    email: EmailStr
    password: str

    @field_validator("nombre", "apellido")
    @classmethod
    def validate_name_length(cls, v: str) -> str:
        if len(v.strip()) < 2:
            raise ValueError("Must be at least 2 characters")
        if len(v) > 80:
            raise ValueError("Must be at most 80 characters")
        return v.strip()

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v


class LoginRequest(BaseModel):
    """Login request body."""

    email: EmailStr
    password: str


class RefreshRequest(BaseModel):
    """Token refresh request body."""

    refresh_token: str


class TokenResponse(BaseModel):
    """Response with token pair."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class UsuarioResponse(BaseModel):
    """Public user representation."""

    id: int
    nombre: str
    apellido: str
    email: str
    roles: list[str]

    model_config = {"from_attributes": True}


class LoginResponse(BaseModel):
    """Login response with tokens and user."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    usuario: UsuarioResponse

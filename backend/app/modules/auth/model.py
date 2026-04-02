"""Models for the auth module — catalog tables, Usuario, and RefreshToken."""

from datetime import datetime, timezone
from typing import Optional

from sqlmodel import Field, Relationship, SQLModel


# ---------------------------------------------------------------------------
# Catalog: Rol
# ---------------------------------------------------------------------------
class Rol(SQLModel, table=True):
    """Role catalog with semantic PK (ADMIN, STOCK, PEDIDOS, CLIENT)."""

    __tablename__ = "rol"

    codigo: str = Field(max_length=20, primary_key=True)
    nombre: str = Field(max_length=100)
    descripcion: Optional[str] = Field(default=None)


# ---------------------------------------------------------------------------
# Catalog: EstadoPedido
# ---------------------------------------------------------------------------
class EstadoPedido(SQLModel, table=True):
    """Order state catalog (PENDIENTE, CONFIRMADO, EN_PREP, etc.)."""

    __tablename__ = "estado_pedido"

    codigo: str = Field(max_length=20, primary_key=True)
    nombre: str = Field(max_length=100)
    descripcion: Optional[str] = Field(default=None)
    orden: int = Field(default=0)
    es_terminal: bool = Field(default=False)


# ---------------------------------------------------------------------------
# Catalog: FormaPago
# ---------------------------------------------------------------------------
class FormaPago(SQLModel, table=True):
    """Payment method catalog (MERCADOPAGO, EFECTIVO, TRANSFERENCIA)."""

    __tablename__ = "forma_pago"

    codigo: str = Field(max_length=20, primary_key=True)
    nombre: str = Field(max_length=100)
    habilitado: bool = Field(default=True)


# ---------------------------------------------------------------------------
# Usuario
# ---------------------------------------------------------------------------
class Usuario(SQLModel, table=True):
    """System user with soft-delete and audit timestamps."""

    __tablename__ = "usuario"

    id: Optional[int] = Field(default=None, primary_key=True)
    nombre: str = Field(max_length=80)
    apellido: str = Field(max_length=80)
    email: str = Field(max_length=254, unique=True, index=True)
    password_hash: str = Field(max_length=60)
    telefono: Optional[str] = Field(default=None, max_length=30)
    activo: bool = Field(default=True)
    creado_en: datetime = Field(default_factory=datetime.utcnow)
    actualizado_en: datetime = Field(default_factory=datetime.utcnow)
    eliminado_en: Optional[datetime] = Field(default=None)

    # Relationships
    roles: list["UsuarioRol"] = Relationship(
        back_populates="usuario",
        sa_relationship_kwargs={"foreign_keys": "UsuarioRol.usuario_id"},
    )


# ---------------------------------------------------------------------------
# UsuarioRol (M2M pivot)
# ---------------------------------------------------------------------------
class UsuarioRol(SQLModel, table=True):
    """Many-to-many relationship between Usuario and Rol."""

    __tablename__ = "usuario_rol"

    usuario_id: int = Field(foreign_key="usuario.id", primary_key=True)
    rol_codigo: str = Field(foreign_key="rol.codigo", max_length=20, primary_key=True)
    asignado_por_id: Optional[int] = Field(default=None, foreign_key="usuario.id")

    # Relationships
    usuario: Optional[Usuario] = Relationship(
        back_populates="roles",
        sa_relationship_kwargs={"foreign_keys": "UsuarioRol.usuario_id"},
    )


# ---------------------------------------------------------------------------
# RefreshToken
# ---------------------------------------------------------------------------
class RefreshToken(SQLModel, table=True):
    """Refresh token stored as SHA-256 hash. Supports rotation and replay detection."""

    __tablename__ = "refresh_token"

    id: Optional[int] = Field(default=None, primary_key=True)
    token_hash: str = Field(max_length=64, unique=True, index=True)
    usuario_id: int = Field(foreign_key="usuario.id")
    expires_at: datetime
    revoked_at: Optional[datetime] = Field(default=None)
    creado_en: datetime = Field(default_factory=datetime.utcnow)

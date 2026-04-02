"""Pydantic schemas for admin endpoints."""

from datetime import datetime

from pydantic import BaseModel


# ---------------------------------------------------------------------------
# Admin Users
# ---------------------------------------------------------------------------


class AdminUsuarioResponse(BaseModel):
    """Admin view of a user with full details."""

    id: int
    nombre: str
    apellido: str
    email: str
    telefono: str | None = None
    activo: bool
    creado_en: datetime
    roles: list[str]

    model_config = {"from_attributes": True}


class PaginatedAdminUsuarioResponse(BaseModel):
    """Paginated list of admin users."""

    items: list[AdminUsuarioResponse]
    total: int
    page: int
    size: int
    pages: int


class UpdateRolesRequest(BaseModel):
    """Request body for updating user roles."""

    roles: list[str]


# ---------------------------------------------------------------------------
# Dashboard Metrics
# ---------------------------------------------------------------------------


class MetricsResponse(BaseModel):
    """Dashboard KPI metrics."""

    total_ventas: float
    total_pedidos: int
    pedidos_por_estado: dict[str, int]
    total_usuarios: int
    top_productos: list[dict]


# ---------------------------------------------------------------------------
# Config Sistema
# ---------------------------------------------------------------------------


class ConfigResponse(BaseModel):
    """System configuration entry."""

    id: int
    clave: str
    valor: str
    descripcion: str | None = None
    actualizado_en: datetime

    model_config = {"from_attributes": True}


class ConfigUpdate(BaseModel):
    """Request body for updating a config value."""

    valor: str

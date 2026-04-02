"""Admin router — users management, metrics, system configuration."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.dependencies import require_role
from app.modules.admin import service
from app.modules.admin.schemas import (
    AdminUsuarioResponse,
    ConfigResponse,
    ConfigUpdate,
    MetricsResponse,
    PaginatedAdminUsuarioResponse,
    UpdateRolesRequest,
)

router = APIRouter()


# ---------------------------------------------------------------------------
# Users Management
# ---------------------------------------------------------------------------


@router.get("/usuarios", response_model=PaginatedAdminUsuarioResponse)
async def list_users(
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN"])),
) -> PaginatedAdminUsuarioResponse:
    """List all users with their roles (ADMIN only)."""
    return await service.list_users(session, page, size)


@router.patch("/usuarios/{user_id}/toggle-active", response_model=AdminUsuarioResponse)
async def toggle_active(
    user_id: int,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN"])),
) -> AdminUsuarioResponse:
    """Toggle user active status (ADMIN only)."""
    result = await service.toggle_active(session, user_id)
    await session.commit()
    return result


@router.patch("/usuarios/{user_id}/roles", response_model=AdminUsuarioResponse)
async def update_roles(
    user_id: int,
    body: UpdateRolesRequest,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN"])),
) -> AdminUsuarioResponse:
    """Update user roles (ADMIN only)."""
    result = await service.update_roles(session, user_id, body.roles)
    await session.commit()
    return result


# ---------------------------------------------------------------------------
# Dashboard Metrics
# ---------------------------------------------------------------------------


@router.get("/metrics", response_model=MetricsResponse)
async def get_metrics(
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN"])),
) -> MetricsResponse:
    """Get dashboard KPI metrics (ADMIN only)."""
    return await service.get_metrics(session)


# ---------------------------------------------------------------------------
# System Configuration
# ---------------------------------------------------------------------------


@router.get("/config", response_model=list[ConfigResponse])
async def list_config(
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN"])),
) -> list[ConfigResponse]:
    """List all system configuration entries (ADMIN only)."""
    return await service.list_config(session)


@router.patch("/config/{config_id}", response_model=ConfigResponse)
async def update_config(
    config_id: int,
    body: ConfigUpdate,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN"])),
) -> ConfigResponse:
    """Update a system configuration value (ADMIN only)."""
    result = await service.update_config(session, config_id, body.valor)
    await session.commit()
    return result

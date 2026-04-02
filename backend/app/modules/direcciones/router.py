"""Direcciones router — CRUD endpoints for delivery addresses."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.dependencies import get_current_user
from app.modules.direcciones import service
from app.modules.direcciones.schemas import (
    DireccionCreate,
    DireccionResponse,
    DireccionUpdate,
)

router = APIRouter()


@router.get("/", response_model=list[DireccionResponse])
async def list_direcciones(
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> list[DireccionResponse]:
    """List all addresses for the authenticated user."""
    return await service.list_by_user(session, current_user["id"])


@router.get("/{direccion_id}", response_model=DireccionResponse)
async def get_direccion(
    direccion_id: int,
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> DireccionResponse:
    """Get a single address by ID (ownership enforced)."""
    return await service.get_by_id(session, direccion_id, current_user["id"])


@router.post("/", response_model=DireccionResponse, status_code=201)
async def create_direccion(
    body: DireccionCreate,
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> DireccionResponse:
    """Create a new delivery address."""
    result = await service.create(session, body, current_user["id"])
    await session.commit()
    return result


@router.patch("/{direccion_id}", response_model=DireccionResponse)
async def update_direccion(
    direccion_id: int,
    body: DireccionUpdate,
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> DireccionResponse:
    """Update a delivery address (ownership enforced)."""
    result = await service.update(session, direccion_id, body, current_user["id"])
    await session.commit()
    return result


@router.delete("/{direccion_id}", status_code=204)
async def delete_direccion(
    direccion_id: int,
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> None:
    """Soft delete a delivery address (ownership enforced)."""
    await service.delete(session, direccion_id, current_user["id"])
    await session.commit()


@router.patch("/{direccion_id}/predeterminada", response_model=DireccionResponse)
async def set_default(
    direccion_id: int,
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> DireccionResponse:
    """Set an address as the default (ownership enforced)."""
    result = await service.set_default(session, direccion_id, current_user["id"])
    await session.commit()
    return result

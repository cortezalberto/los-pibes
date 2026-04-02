"""Ingredientes router — CRUD endpoints for ingredients."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.dependencies import require_role
from app.modules.ingredientes import service
from app.modules.ingredientes.schemas import (
    IngredienteCreate,
    IngredienteResponse,
    IngredienteUpdate,
)

router = APIRouter()


@router.get("/", response_model=list[IngredienteResponse])
async def list_ingredientes(
    es_alergeno: bool | None = Query(default=None),
    session: AsyncSession = Depends(get_session),
) -> list[IngredienteResponse]:
    """List all ingredients (public). Optional ?es_alergeno=true filter."""
    return await service.list_all(session, es_alergeno=es_alergeno)


@router.get("/{ingrediente_id}", response_model=IngredienteResponse)
async def get_ingrediente(
    ingrediente_id: int,
    session: AsyncSession = Depends(get_session),
) -> IngredienteResponse:
    """Get a single ingredient by ID (public)."""
    return await service.get_by_id(session, ingrediente_id)


@router.post("/", response_model=IngredienteResponse, status_code=201)
async def create_ingrediente(
    body: IngredienteCreate,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN", "STOCK"])),
) -> IngredienteResponse:
    """Create a new ingredient (ADMIN/STOCK only)."""
    result = await service.create(session, body)
    await session.commit()
    return result


@router.patch("/{ingrediente_id}", response_model=IngredienteResponse)
async def update_ingrediente(
    ingrediente_id: int,
    body: IngredienteUpdate,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN", "STOCK"])),
) -> IngredienteResponse:
    """Update an ingredient (ADMIN/STOCK only)."""
    result = await service.update(session, ingrediente_id, body)
    await session.commit()
    return result


@router.delete("/{ingrediente_id}", status_code=204)
async def delete_ingrediente(
    ingrediente_id: int,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN", "STOCK"])),
) -> None:
    """Soft delete an ingredient (ADMIN/STOCK only)."""
    await service.delete(session, ingrediente_id)
    await session.commit()

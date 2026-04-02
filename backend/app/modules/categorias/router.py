"""Categorias router — CRUD endpoints for product categories."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.dependencies import require_role
from app.modules.categorias import service
from app.modules.categorias.schemas import (
    CategoriaCreate,
    CategoriaResponse,
    CategoriaUpdate,
)

router = APIRouter()


@router.get("/", response_model=list[CategoriaResponse])
async def get_tree(
    session: AsyncSession = Depends(get_session),
) -> list[CategoriaResponse]:
    """Get category tree (public)."""
    return await service.get_tree(session)


@router.get("/{categoria_id}", response_model=CategoriaResponse)
async def get_categoria(
    categoria_id: int,
    session: AsyncSession = Depends(get_session),
) -> CategoriaResponse:
    """Get a single category by ID (public)."""
    return await service.get_by_id(session, categoria_id)


@router.post("/", response_model=CategoriaResponse, status_code=201)
async def create_categoria(
    body: CategoriaCreate,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN", "STOCK"])),
) -> CategoriaResponse:
    """Create a new category (ADMIN/STOCK only)."""
    result = await service.create(session, body)
    await session.commit()
    return result


@router.patch("/{categoria_id}", response_model=CategoriaResponse)
async def update_categoria(
    categoria_id: int,
    body: CategoriaUpdate,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN", "STOCK"])),
) -> CategoriaResponse:
    """Update a category (ADMIN/STOCK only)."""
    result = await service.update(session, categoria_id, body)
    await session.commit()
    return result


@router.delete("/{categoria_id}", status_code=204)
async def delete_categoria(
    categoria_id: int,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN", "STOCK"])),
) -> None:
    """Soft delete a category (ADMIN/STOCK only)."""
    await service.delete(session, categoria_id)
    await session.commit()

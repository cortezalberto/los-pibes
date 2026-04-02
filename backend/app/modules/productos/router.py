"""Productos router — CRUD + catalog + stock endpoints."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.dependencies import require_role
from app.modules.productos import service
from app.modules.productos.schemas import (
    PaginatedProductoResponse,
    ProductoCreate,
    ProductoResponse,
    ProductoUpdate,
    StockUpdateRequest,
)

router = APIRouter()


# ------------------------------------------------------------------
# Public catalog endpoints
# ------------------------------------------------------------------


@router.get("/", response_model=PaginatedProductoResponse)
async def list_productos(
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    categoria_id: int | None = Query(default=None),
    nombre: str | None = Query(default=None),
    excluir_alergenos: bool = Query(default=False),
    session: AsyncSession = Depends(get_session),
) -> PaginatedProductoResponse:
    """List products (public). Paginated with optional filters."""
    return await service.get_catalog(
        session,
        page=page,
        size=size,
        categoria_id=categoria_id,
        nombre=nombre,
        excluir_alergenos=excluir_alergenos,
    )


@router.get("/{producto_id}", response_model=ProductoResponse)
async def get_producto(
    producto_id: int,
    session: AsyncSession = Depends(get_session),
) -> ProductoResponse:
    """Get product detail (public)."""
    return await service.get_detail(session, producto_id)


# ------------------------------------------------------------------
# Admin/Stock endpoints
# ------------------------------------------------------------------


@router.post("/", response_model=ProductoResponse, status_code=201)
async def create_producto(
    body: ProductoCreate,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN", "STOCK"])),
) -> ProductoResponse:
    """Create a new product (ADMIN/STOCK only)."""
    result = await service.create_product(session, body)
    await session.commit()
    return result


@router.patch("/{producto_id}", response_model=ProductoResponse)
async def update_producto(
    producto_id: int,
    body: ProductoUpdate,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN", "STOCK"])),
) -> ProductoResponse:
    """Update a product (ADMIN/STOCK only)."""
    result = await service.update_product(session, producto_id, body)
    await session.commit()
    return result


@router.delete("/{producto_id}", status_code=204)
async def delete_producto(
    producto_id: int,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN", "STOCK"])),
) -> None:
    """Soft delete a product (ADMIN/STOCK only)."""
    await service.delete_product(session, producto_id)
    await session.commit()


@router.patch("/{producto_id}/stock", response_model=ProductoResponse)
async def update_stock(
    producto_id: int,
    body: StockUpdateRequest,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN", "STOCK"])),
) -> ProductoResponse:
    """Atomic stock adjustment (ADMIN/STOCK only).

    cantidad is a DELTA: positive adds, negative subtracts.
    """
    result = await service.adjust_stock(session, producto_id, body)
    await session.commit()
    return result

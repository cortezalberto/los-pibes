"""Productos service — CRUD, M2M sync, atomic stock, catalog queries."""

from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundError, ValidationError
from app.modules.categorias.model import Categoria
from app.modules.ingredientes.model import Ingrediente
from app.modules.productos.model import Producto
from app.modules.productos.repository import ProductoRepository
from app.modules.productos.schemas import (
    CategoriaSimple,
    IngredienteDetail,
    PaginatedProductoResponse,
    ProductoCreate,
    ProductoResponse,
    ProductoUpdate,
    StockUpdateRequest,
)


# ------------------------------------------------------------------
# Response builders
# ------------------------------------------------------------------


async def _build_response(
    repo: ProductoRepository, producto: Producto
) -> ProductoResponse:
    """Build a full ProductoResponse with nested M2M data."""
    categorias = await repo.get_categorias(producto.id)  # type: ignore[arg-type]
    ingredientes = await repo.get_ingredientes(producto.id)  # type: ignore[arg-type]

    return ProductoResponse(
        id=producto.id,  # type: ignore[arg-type]
        nombre=producto.nombre,
        descripcion=producto.descripcion,
        imagen=producto.imagen,
        precio_base=float(producto.precio_base),
        stock_cantidad=producto.stock_cantidad,
        disponible=producto.disponible,
        categorias=[CategoriaSimple.model_validate(c) for c in categorias],
        ingredientes=[IngredienteDetail(**i) for i in ingredientes],
        creado_en=producto.creado_en,
        actualizado_en=producto.actualizado_en,
    )


# ------------------------------------------------------------------
# Validation helpers
# ------------------------------------------------------------------


async def _validate_categoria_ids(
    session: AsyncSession, categoria_ids: list[int]
) -> None:
    """Verify all category IDs exist and are active."""
    from sqlalchemy import select

    for cat_id in categoria_ids:
        query = select(Categoria).where(
            Categoria.id == cat_id,
            Categoria.eliminado_en.is_(None),
        )
        result = await session.execute(query)
        if result.scalar_one_or_none() is None:
            raise NotFoundError("Categoria", cat_id)


async def _validate_ingrediente_ids(
    session: AsyncSession, ingrediente_ids: list[int]
) -> None:
    """Verify all ingredient IDs exist and are active."""
    from sqlalchemy import select

    for ing_id in ingrediente_ids:
        query = select(Ingrediente).where(
            Ingrediente.id == ing_id,
            Ingrediente.eliminado_en.is_(None),
        )
        result = await session.execute(query)
        if result.scalar_one_or_none() is None:
            raise NotFoundError("Ingrediente", ing_id)


# ------------------------------------------------------------------
# CRUD
# ------------------------------------------------------------------


async def create_product(
    session: AsyncSession, data: ProductoCreate
) -> ProductoResponse:
    """Create a product with M2M pivots."""
    repo = ProductoRepository(session)

    # Validate FK references
    if data.categoria_ids:
        await _validate_categoria_ids(session, data.categoria_ids)
    if data.ingredientes:
        ing_ids = [i.ingrediente_id for i in data.ingredientes]
        await _validate_ingrediente_ids(session, ing_ids)

    # Create product
    producto = Producto(
        nombre=data.nombre,
        descripcion=data.descripcion,
        imagen=data.imagen,
        precio_base=data.precio_base,
        stock_cantidad=data.stock_cantidad,
        disponible=data.disponible,
    )
    producto = await repo.create(producto)

    # Sync M2M pivots
    if data.categoria_ids:
        await repo.sync_categorias(producto.id, data.categoria_ids)  # type: ignore[arg-type]
    if data.ingredientes:
        await repo.sync_ingredientes(
            producto.id,  # type: ignore[arg-type]
            [i.model_dump() for i in data.ingredientes],
        )

    return await _build_response(repo, producto)


async def update_product(
    session: AsyncSession, producto_id: int, data: ProductoUpdate
) -> ProductoResponse:
    """Update a product. Re-sync M2M pivots if provided."""
    repo = ProductoRepository(session)
    producto = await repo.get_by_id(producto_id)
    if producto is None:
        raise NotFoundError("Producto", producto_id)

    update_data = data.model_dump(exclude_unset=True)

    # Validate FK references if changing
    if "categoria_ids" in update_data and update_data["categoria_ids"] is not None:
        await _validate_categoria_ids(session, update_data["categoria_ids"])
    if "ingredientes" in update_data and update_data["ingredientes"] is not None:
        ing_ids = [i["ingrediente_id"] for i in update_data["ingredientes"]]
        await _validate_ingrediente_ids(session, ing_ids)

    # Apply scalar field updates
    scalar_fields = {
        k: v
        for k, v in update_data.items()
        if k not in ("categoria_ids", "ingredientes")
    }
    for key, value in scalar_fields.items():
        setattr(producto, key, value)

    producto = await repo.update(producto)

    # Re-sync M2M pivots if provided
    if "categoria_ids" in update_data and update_data["categoria_ids"] is not None:
        await repo.sync_categorias(producto.id, update_data["categoria_ids"])  # type: ignore[arg-type]
    if "ingredientes" in update_data and update_data["ingredientes"] is not None:
        await repo.sync_ingredientes(
            producto.id, update_data["ingredientes"]  # type: ignore[arg-type]
        )

    return await _build_response(repo, producto)


async def delete_product(session: AsyncSession, producto_id: int) -> None:
    """Soft delete a product."""
    repo = ProductoRepository(session)
    producto = await repo.get_by_id(producto_id)
    if producto is None:
        raise NotFoundError("Producto", producto_id)
    await repo.soft_delete(producto)


# ------------------------------------------------------------------
# Catalog (public)
# ------------------------------------------------------------------


async def get_catalog(
    session: AsyncSession,
    page: int = 1,
    size: int = 20,
    categoria_id: int | None = None,
    nombre: str | None = None,
    excluir_alergenos: bool = False,
) -> PaginatedProductoResponse:
    """Get paginated product catalog with optional filters."""
    repo = ProductoRepository(session)
    result = await repo.list_paginated(
        page=page,
        size=size,
        categoria_id=categoria_id,
        nombre=nombre,
        excluir_alergenos=excluir_alergenos,
    )

    items_response = []
    for producto in result["items"]:
        resp = await _build_response(repo, producto)
        items_response.append(resp)

    return PaginatedProductoResponse(
        items=items_response,
        total=result["total"],
        page=result["page"],
        size=result["size"],
        pages=result["pages"],
    )


async def get_detail(
    session: AsyncSession, producto_id: int
) -> ProductoResponse:
    """Get full product detail with M2M data."""
    repo = ProductoRepository(session)
    producto = await repo.get_by_id(producto_id)
    if producto is None:
        raise NotFoundError("Producto", producto_id)
    return await _build_response(repo, producto)


# ------------------------------------------------------------------
# Stock
# ------------------------------------------------------------------


async def adjust_stock(
    session: AsyncSession, producto_id: int, data: StockUpdateRequest
) -> ProductoResponse:
    """Atomic stock adjustment with row-level locking.

    data.cantidad is a DELTA: positive to add, negative to subtract.
    """
    repo = ProductoRepository(session)
    producto = await repo.get_for_update(producto_id)
    if producto is None:
        raise NotFoundError("Producto", producto_id)

    new_stock = producto.stock_cantidad + data.cantidad
    if new_stock < 0:
        raise ValidationError(
            f"Insufficient stock: current={producto.stock_cantidad}, "
            f"requested={data.cantidad}",
            field="cantidad",
        )

    producto.stock_cantidad = new_stock
    producto = await repo.update(producto)
    return await _build_response(repo, producto)

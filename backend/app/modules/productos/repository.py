"""Repository layer for productos — queries with M2M pivot joins."""

import math
from datetime import datetime
from typing import Any

from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.categorias.model import Categoria
from app.modules.ingredientes.model import Ingrediente
from app.modules.productos.model import (
    Producto,
    ProductoCategoria,
    ProductoIngrediente,
)


class ProductoRepository:
    """Repository for Producto queries with M2M support."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    # ------------------------------------------------------------------
    # Single record
    # ------------------------------------------------------------------

    async def get_by_id(self, producto_id: int) -> Producto | None:
        """Find active product by ID."""
        query = select(Producto).where(
            Producto.id == producto_id,
            Producto.eliminado_en.is_(None),
        )
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def get_for_update(self, producto_id: int) -> Producto | None:
        """Find active product by ID with SELECT FOR UPDATE (row lock)."""
        query = (
            select(Producto)
            .where(
                Producto.id == producto_id,
                Producto.eliminado_en.is_(None),
            )
            .with_for_update()
        )
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    # ------------------------------------------------------------------
    # M2M helpers
    # ------------------------------------------------------------------

    async def get_categorias(self, producto_id: int) -> list[Categoria]:
        """Get categories for a product via pivot table."""
        query = (
            select(Categoria)
            .join(
                ProductoCategoria,
                ProductoCategoria.categoria_id == Categoria.id,
            )
            .where(
                ProductoCategoria.producto_id == producto_id,
                Categoria.eliminado_en.is_(None),
            )
            .order_by(Categoria.nombre)
        )
        result = await self.session.execute(query)
        return list(result.scalars().all())

    async def get_ingredientes(
        self, producto_id: int
    ) -> list[dict[str, Any]]:
        """Get ingredients with es_removible for a product via pivot table.

        Returns list of dicts: {id, nombre, es_alergeno, es_removible}.
        """
        query = (
            select(
                Ingrediente.id,
                Ingrediente.nombre,
                Ingrediente.es_alergeno,
                ProductoIngrediente.es_removible,
            )
            .join(
                ProductoIngrediente,
                ProductoIngrediente.ingrediente_id == Ingrediente.id,
            )
            .where(
                ProductoIngrediente.producto_id == producto_id,
                Ingrediente.eliminado_en.is_(None),
            )
            .order_by(Ingrediente.nombre)
        )
        result = await self.session.execute(query)
        rows = result.all()
        return [
            {
                "id": row.id,
                "nombre": row.nombre,
                "es_alergeno": row.es_alergeno,
                "es_removible": row.es_removible,
            }
            for row in rows
        ]

    async def sync_categorias(
        self, producto_id: int, categoria_ids: list[int]
    ) -> None:
        """Replace all category pivots for a product."""
        await self.session.execute(
            delete(ProductoCategoria).where(
                ProductoCategoria.producto_id == producto_id
            )
        )
        for cat_id in categoria_ids:
            pivot = ProductoCategoria(
                producto_id=producto_id, categoria_id=cat_id
            )
            self.session.add(pivot)
        await self.session.flush()

    async def sync_ingredientes(
        self, producto_id: int, ingredientes: list[dict[str, Any]]
    ) -> None:
        """Replace all ingredient pivots for a product.

        ingredientes: list of {ingrediente_id: int, es_removible: bool}
        """
        await self.session.execute(
            delete(ProductoIngrediente).where(
                ProductoIngrediente.producto_id == producto_id
            )
        )
        for ing in ingredientes:
            pivot = ProductoIngrediente(
                producto_id=producto_id,
                ingrediente_id=ing["ingrediente_id"],
                es_removible=ing["es_removible"],
            )
            self.session.add(pivot)
        await self.session.flush()

    # ------------------------------------------------------------------
    # Paginated list
    # ------------------------------------------------------------------

    async def list_paginated(
        self,
        page: int = 1,
        size: int = 20,
        categoria_id: int | None = None,
        nombre: str | None = None,
        excluir_alergenos: bool = False,
    ) -> dict[str, Any]:
        """List active products with optional filters; returns {items, total, page, size, pages}."""
        base = select(Producto).where(Producto.eliminado_en.is_(None))

        # Filter by category via pivot
        if categoria_id is not None:
            base = base.join(
                ProductoCategoria,
                ProductoCategoria.producto_id == Producto.id,
            ).where(ProductoCategoria.categoria_id == categoria_id)

        # Filter by name (ILIKE)
        if nombre is not None:
            base = base.where(Producto.nombre.ilike(f"%{nombre}%"))

        # Exclude products that have any allergen ingredient
        if excluir_alergenos:
            allergen_subq = (
                select(ProductoIngrediente.producto_id)
                .join(
                    Ingrediente,
                    Ingrediente.id == ProductoIngrediente.ingrediente_id,
                )
                .where(
                    Ingrediente.es_alergeno.is_(True),
                    Ingrediente.eliminado_en.is_(None),
                )
            )
            base = base.where(Producto.id.notin_(allergen_subq))

        # Count total
        count_query = select(func.count()).select_from(base.subquery())
        total_result = await self.session.execute(count_query)
        total = total_result.scalar_one()

        # Paginate
        pages = max(1, math.ceil(total / size))
        offset = (page - 1) * size

        items_query = base.order_by(Producto.nombre).offset(offset).limit(size)
        result = await self.session.execute(items_query)
        items = list(result.scalars().all())

        return {
            "items": items,
            "total": total,
            "page": page,
            "size": size,
            "pages": pages,
        }

    # ------------------------------------------------------------------
    # CRUD
    # ------------------------------------------------------------------

    async def create(self, producto: Producto) -> Producto:
        """Persist a new product."""
        self.session.add(producto)
        await self.session.flush()
        await self.session.refresh(producto)
        return producto

    async def update(self, producto: Producto) -> Producto:
        """Update an existing product."""
        producto.actualizado_en = datetime.utcnow()
        self.session.add(producto)
        await self.session.flush()
        await self.session.refresh(producto)
        return producto

    async def soft_delete(self, producto: Producto) -> None:
        """Soft delete a product."""
        producto.eliminado_en = datetime.utcnow()
        producto.actualizado_en = datetime.utcnow()
        self.session.add(producto)
        await self.session.flush()

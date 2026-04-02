"""Repository layer for pedidos — queries with eager loading and row locks."""

import math
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.modules.pedidos.model import (
    DetallePedido,
    HistorialEstadoPedido,
    Pedido,
)
from app.modules.productos.model import Producto


class PedidoRepository:
    """Repository for Pedido, DetallePedido, and HistorialEstadoPedido queries."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    # ------------------------------------------------------------------
    # Create helpers
    # ------------------------------------------------------------------

    async def create_pedido(self, pedido: Pedido) -> Pedido:
        """Persist a new order."""
        self.session.add(pedido)
        await self.session.flush()
        await self.session.refresh(pedido)
        return pedido

    async def create_detalle(self, detalle: DetallePedido) -> DetallePedido:
        """Persist a new order line item."""
        self.session.add(detalle)
        await self.session.flush()
        return detalle

    async def create_historial(
        self, historial: HistorialEstadoPedido
    ) -> HistorialEstadoPedido:
        """Persist a new state history entry."""
        self.session.add(historial)
        await self.session.flush()
        return historial

    # ------------------------------------------------------------------
    # Read helpers
    # ------------------------------------------------------------------

    async def get_by_id(self, pedido_id: int) -> Pedido | None:
        """Get order by ID with eager-loaded detalles and historial."""
        query = (
            select(Pedido)
            .where(Pedido.id == pedido_id)
            .options(
                selectinload(Pedido.detalles),  # type: ignore[attr-defined]
                selectinload(Pedido.historial),  # type: ignore[attr-defined]
            )
        )
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def list_by_user(
        self, usuario_id: int, page: int = 1, size: int = 20
    ) -> dict[str, Any]:
        """List orders for a user, paginated, newest first."""
        base = select(Pedido).where(Pedido.usuario_id == usuario_id)

        # Count total
        count_query = select(func.count()).select_from(base.subquery())
        total_result = await self.session.execute(count_query)
        total = total_result.scalar_one()

        # Paginate
        pages = max(1, math.ceil(total / size))
        offset = (page - 1) * size

        items_query = (
            base.options(
                selectinload(Pedido.detalles),  # type: ignore[attr-defined]
            )
            .order_by(Pedido.creado_en.desc())
            .offset(offset)
            .limit(size)
        )
        result = await self.session.execute(items_query)
        items = list(result.scalars().all())

        return {
            "items": items,
            "total": total,
            "page": page,
            "size": size,
            "pages": pages,
        }

    async def list_all(
        self,
        page: int = 1,
        size: int = 20,
        estado_filter: str | None = None,
    ) -> dict[str, Any]:
        """List ALL orders (admin), paginated, newest first, optional estado filter."""
        base = select(Pedido)
        if estado_filter:
            base = base.where(Pedido.estado_codigo == estado_filter)

        # Count total
        count_query = select(func.count()).select_from(base.subquery())
        total_result = await self.session.execute(count_query)
        total = total_result.scalar_one()

        # Paginate
        pages = max(1, math.ceil(total / size))
        offset = (page - 1) * size

        items_query = (
            base.options(
                selectinload(Pedido.detalles),  # type: ignore[attr-defined]
            )
            .order_by(Pedido.creado_en.desc())
            .offset(offset)
            .limit(size)
        )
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
    # Row-level locking
    # ------------------------------------------------------------------

    async def get_productos_for_update(
        self, producto_ids: list[int]
    ) -> list[Producto]:
        """SELECT ... FROM producto WHERE id IN (...) FOR UPDATE.

        Locks rows to prevent concurrent stock modification during order creation.
        Orders by ID to prevent deadlocks.
        """
        query = (
            select(Producto)
            .where(
                Producto.id.in_(producto_ids),
                Producto.eliminado_en.is_(None),
            )
            .order_by(Producto.id)
            .with_for_update()
        )
        result = await self.session.execute(query)
        return list(result.scalars().all())

"""Repository layer for categorias."""

from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.categorias.model import Categoria


class CategoriaRepository:
    """Repository for Categoria queries."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_by_id(self, categoria_id: int) -> Categoria | None:
        """Find active category by ID."""
        query = select(Categoria).where(
            Categoria.id == categoria_id,
            Categoria.eliminado_en.is_(None),
        )
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def list_all(self) -> list[Categoria]:
        """List all active categories (flat)."""
        query = (
            select(Categoria)
            .where(Categoria.eliminado_en.is_(None))
            .order_by(Categoria.nombre)
        )
        result = await self.session.execute(query)
        return list(result.scalars().all())

    async def find_by_name_and_parent(
        self, nombre: str, padre_id: int | None, exclude_id: int | None = None
    ) -> Categoria | None:
        """Find active category by name within the same parent (uniqueness check)."""
        query = select(Categoria).where(
            Categoria.nombre == nombre,
            Categoria.eliminado_en.is_(None),
        )
        if padre_id is None:
            query = query.where(Categoria.padre_id.is_(None))
        else:
            query = query.where(Categoria.padre_id == padre_id)
        if exclude_id is not None:
            query = query.where(Categoria.id != exclude_id)
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def get_tree(self) -> list[Categoria]:
        """Get all active categories (flat list — tree building in service)."""
        return await self.list_all()

    async def create(self, categoria: Categoria) -> Categoria:
        """Persist a new category."""
        self.session.add(categoria)
        await self.session.flush()
        await self.session.refresh(categoria)
        return categoria

    async def update(self, categoria: Categoria) -> Categoria:
        """Update an existing category."""
        categoria.actualizado_en = datetime.utcnow()
        self.session.add(categoria)
        await self.session.flush()
        await self.session.refresh(categoria)
        return categoria

    async def soft_delete(self, categoria: Categoria) -> None:
        """Soft delete a category."""
        categoria.eliminado_en = datetime.utcnow()
        categoria.actualizado_en = datetime.utcnow()
        self.session.add(categoria)
        await self.session.flush()

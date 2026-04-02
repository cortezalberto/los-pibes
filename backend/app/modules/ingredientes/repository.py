"""Repository layer for ingredientes."""

from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.ingredientes.model import Ingrediente


class IngredienteRepository:
    """Repository for Ingrediente queries."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_by_id(self, ingrediente_id: int) -> Ingrediente | None:
        """Find active ingredient by ID."""
        query = select(Ingrediente).where(
            Ingrediente.id == ingrediente_id,
            Ingrediente.eliminado_en.is_(None),
        )
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def list_all(
        self, es_alergeno: bool | None = None
    ) -> list[Ingrediente]:
        """List all active ingredients with optional allergen filter."""
        query = select(Ingrediente).where(
            Ingrediente.eliminado_en.is_(None),
        )
        if es_alergeno is not None:
            query = query.where(Ingrediente.es_alergeno == es_alergeno)
        query = query.order_by(Ingrediente.nombre)
        result = await self.session.execute(query)
        return list(result.scalars().all())

    async def find_by_name(
        self, nombre: str, exclude_id: int | None = None
    ) -> Ingrediente | None:
        """Find active ingredient by exact name (uniqueness check)."""
        query = select(Ingrediente).where(
            Ingrediente.nombre == nombre,
            Ingrediente.eliminado_en.is_(None),
        )
        if exclude_id is not None:
            query = query.where(Ingrediente.id != exclude_id)
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def create(self, ingrediente: Ingrediente) -> Ingrediente:
        """Persist a new ingredient."""
        self.session.add(ingrediente)
        await self.session.flush()
        await self.session.refresh(ingrediente)
        return ingrediente

    async def update(self, ingrediente: Ingrediente) -> Ingrediente:
        """Update an existing ingredient."""
        ingrediente.actualizado_en = datetime.utcnow()
        self.session.add(ingrediente)
        await self.session.flush()
        await self.session.refresh(ingrediente)
        return ingrediente

    async def soft_delete(self, ingrediente: Ingrediente) -> None:
        """Soft delete an ingredient."""
        ingrediente.eliminado_en = datetime.utcnow()
        ingrediente.actualizado_en = datetime.utcnow()
        self.session.add(ingrediente)
        await self.session.flush()

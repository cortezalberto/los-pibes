"""Generic BaseRepository[T] with CRUD operations and soft-delete support."""

from datetime import datetime, timezone
from typing import Generic, Sequence, Type, TypeVar

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

T = TypeVar("T")


class BaseRepository(Generic[T]):
    """Generic repository with CRUD operations.

    All read methods exclude soft-deleted records by default.
    """

    def __init__(self, session: AsyncSession, model: Type[T]) -> None:
        self.session = session
        self.model = model

    def _base_query(self):
        """Base query excluding soft-deleted records."""
        query = select(self.model)
        if hasattr(self.model, "eliminado_en"):
            query = query.where(self.model.eliminado_en.is_(None))  # type: ignore[union-attr]
        return query

    async def get_by_id(self, id: int) -> T | None:
        """Get a record by ID, excluding soft-deleted."""
        query = self._base_query().where(self.model.id == id)  # type: ignore[union-attr]
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def list_all(self, skip: int = 0, limit: int = 100) -> Sequence[T]:
        """List records with pagination, excluding soft-deleted."""
        query = self._base_query().offset(skip).limit(limit)
        result = await self.session.execute(query)
        return result.scalars().all()

    async def count(self) -> int:
        """Count non-deleted records."""
        query = select(func.count()).select_from(self.model)  # type: ignore[arg-type]
        if hasattr(self.model, "eliminado_en"):
            query = query.where(self.model.eliminado_en.is_(None))  # type: ignore[union-attr]
        result = await self.session.execute(query)
        return result.scalar_one()

    async def create(self, entity: T) -> T:
        """Add entity to session, flush to get ID, refresh."""
        self.session.add(entity)
        await self.session.flush()
        await self.session.refresh(entity)
        return entity

    async def update(self, entity: T) -> T:
        """Update entity in session, flush and refresh."""
        self.session.add(entity)
        await self.session.flush()
        await self.session.refresh(entity)
        return entity

    async def soft_delete(self, entity: T) -> None:
        """Mark entity as soft-deleted by setting eliminado_en."""
        entity.eliminado_en = datetime.utcnow()  # type: ignore[union-attr]
        await self.session.flush()

    async def hard_delete(self, entity: T) -> None:
        """Physically delete entity from database."""
        await self.session.delete(entity)
        await self.session.flush()

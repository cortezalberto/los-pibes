"""Repository layer for direcciones."""

from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.direcciones.model import DireccionEntrega


class DireccionRepository:
    """Repository for DireccionEntrega queries."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list_by_user(self, usuario_id: int) -> list[DireccionEntrega]:
        """List active addresses for a user, default first, then newest."""
        query = (
            select(DireccionEntrega)
            .where(
                DireccionEntrega.usuario_id == usuario_id,
                DireccionEntrega.eliminado_en.is_(None),
            )
            .order_by(
                DireccionEntrega.es_predeterminada.desc(),
                DireccionEntrega.creado_en.desc(),
            )
        )
        result = await self.session.execute(query)
        return list(result.scalars().all())

    async def get_by_id_and_user(
        self, direccion_id: int, usuario_id: int
    ) -> DireccionEntrega | None:
        """Find active address by ID with ownership check."""
        query = select(DireccionEntrega).where(
            DireccionEntrega.id == direccion_id,
            DireccionEntrega.usuario_id == usuario_id,
            DireccionEntrega.eliminado_en.is_(None),
        )
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def create(self, direccion: DireccionEntrega) -> DireccionEntrega:
        """Persist a new address."""
        self.session.add(direccion)
        await self.session.flush()
        await self.session.refresh(direccion)
        return direccion

    async def update(self, direccion: DireccionEntrega) -> DireccionEntrega:
        """Update an existing address."""
        direccion.actualizado_en = datetime.utcnow()
        self.session.add(direccion)
        await self.session.flush()
        await self.session.refresh(direccion)
        return direccion

    async def soft_delete(self, direccion: DireccionEntrega) -> None:
        """Soft delete an address."""
        direccion.eliminado_en = datetime.utcnow()
        direccion.actualizado_en = datetime.utcnow()
        self.session.add(direccion)
        await self.session.flush()

    async def unset_default(self, usuario_id: int) -> None:
        """Atomically unset all default flags for a user."""
        stmt = (
            update(DireccionEntrega)
            .where(
                DireccionEntrega.usuario_id == usuario_id,
                DireccionEntrega.es_predeterminada.is_(True),
                DireccionEntrega.eliminado_en.is_(None),
            )
            .values(
                es_predeterminada=False,
                actualizado_en=datetime.utcnow(),
            )
        )
        await self.session.execute(stmt)

    async def set_default(self, direccion_id: int, usuario_id: int) -> None:
        """Atomic default swap: unset all, then set the target."""
        await self.unset_default(usuario_id)
        stmt = (
            update(DireccionEntrega)
            .where(
                DireccionEntrega.id == direccion_id,
                DireccionEntrega.usuario_id == usuario_id,
                DireccionEntrega.eliminado_en.is_(None),
            )
            .values(
                es_predeterminada=True,
                actualizado_en=datetime.utcnow(),
            )
        )
        await self.session.execute(stmt)

"""Repository layer for pagos — payment CRUD operations."""

from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.pagos.model import Pago


class PagoRepository:
    """Repository for Pago queries and mutations."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def create(self, pago: Pago) -> Pago:
        """Persist a new payment record."""
        self.session.add(pago)
        await self.session.flush()
        await self.session.refresh(pago)
        return pago

    async def find_by_pedido(self, pedido_id: int) -> Pago | None:
        """Find the latest payment for a given order."""
        query = (
            select(Pago)
            .where(Pago.pedido_id == pedido_id)
            .order_by(Pago.creado_en.desc())
        )
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def find_by_external_ref(self, ref: str) -> Pago | None:
        """Find a payment by its external_reference (used in webhooks)."""
        query = select(Pago).where(Pago.external_reference == ref)
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def update_status(
        self, pago_id: int, mp_status: str, mp_payment_id: int | None = None
    ) -> Pago | None:
        """Update a payment's MP status and optional payment ID."""
        query = select(Pago).where(Pago.id == pago_id)
        result = await self.session.execute(query)
        pago = result.scalar_one_or_none()

        if pago is None:
            return None

        pago.mp_status = mp_status
        if mp_payment_id is not None:
            pago.mp_payment_id = mp_payment_id
        pago.actualizado_en = datetime.utcnow()

        await self.session.flush()
        return pago
